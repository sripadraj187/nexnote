import { z } from "zod";
import type { AIResponse, GenerateRequest } from "@/types/ai";
import { AIResponseSchema, NotebookBlockSchema } from "@/lib/validation/schemas";
import { checkNotebookRoots, expectedEquationRoots } from "@/lib/math/validate";
import { buildRequestPrompt, buildSystemPrompt } from "./prompts";
import { type AIModel, type ModelCompletion, ProviderError } from "./model";

const DraftSchema = AIResponseSchema.omit({ blocks: true }).extend({
  title: z.string().trim().min(1).max(240),
  blocks: z.array(z.unknown()).min(1).max(100),
});

const FULL_MODES = new Set(["detailed", "concept", "exam", "step_by_step"]);
const VISUAL_TYPES = new Set(["diagram", "graph", "flowchart"]);
const TOTAL_BUDGET_MS = 55_000;
const REVIEW_FORMAT = "\nDuring a draft review, the JSON object {\"accepted\":true} is also valid when the draft needs no correction.";

function parseCompletion(completion: ModelCompletion): unknown {
  if (completion.truncated || !completion.text.trim()) return null;
  const text = completion.text.trim();
  const fenced = /^\x60\x60\x60(?:json)?\s*([\s\S]*?)\s*\x60\x60\x60$/i.exec(text);
  try { return JSON.parse(fenced?.[1] ?? text); }
  catch { return null; }
}

function isUnsupportedVisual(block: AIResponse["blocks"][number]) {
  return block.type === "flowchart" || (block.type === "diagram" && block.diagramType !== "custom");
}

function inspectDraft(raw: unknown, request: GenerateRequest) {
  const envelope = DraftSchema.safeParse(raw);
  if (!envelope.success) return { issue: "Return one complete notebook object with a title, a supported subject and mode, and answer blocks." };

  const blocks: AIResponse["blocks"] = [];
  let visualIssue = false;
  let hasVisual = false;
  for (const rawBlock of envelope.data.blocks) {
    const parsed = NotebookBlockSchema.safeParse(rawBlock);
    if (!parsed.success) {
      const type = rawBlock && typeof rawBlock === "object" && "type" in rawBlock ? rawBlock.type : undefined;
      if (typeof type === "string" && VISUAL_TYPES.has(type)) {
        visualIssue = true;
        continue;
      }
      return { issue: "One or more answer blocks have invalid fields. Regenerate the full answer using the supported block structures." };
    }
    let block = parsed.data as AIResponse["blocks"][number];
    // Legacy assets remain available to saved pages and explicit demos.
    if (isUnsupportedVisual(block)) {
      visualIssue = true;
      continue;
    }
    if ("content" in block && block.content.some(isUnsupportedVisual)) {
      block = { ...block, content: block.content.filter(item => !isUnsupportedVisual(item)) };
      visualIssue = true;
    }
    if (block.type === "check_answer" && block.correctSolution?.some(isUnsupportedVisual)) {
      block = { ...block, correctSolution: block.correctSolution.filter(item => !isUnsupportedVisual(item)) };
      visualIssue = true;
    }
    const nested = "content" in block ? block.content : block.type === "check_answer" ? block.correctSolution : undefined;
    hasVisual ||= VISUAL_TYPES.has(block.type) || Boolean(nested?.some(item => VISUAL_TYPES.has(item.type)));
    blocks.push(block);
  }
  if (!blocks.some(block => {
    if (block.type === "heading" || block.type === "subheading") return false;
    if (block.type === "final_answer") return Boolean(block.latex?.trim() || block.text?.trim());
    if ("text" in block && typeof block.text === "string") return Boolean(block.text.trim());
    if ("items" in block) return block.items.some(item => item.trim());
    if ("content" in block) return block.content.length > 0;
    return true;
  })) {
    return { issue: "The notebook needs a substantive answer or a focused clarification." };
  }
  const math = !request.imageBase64 && checkNotebookRoots(request.question, blocks);
  if (math && !math.matches) {
    return { issue: `The displayed numeric roots disagree with the exact calculation. Rework the solution. Expected x values: ${math.expected.join(", ")}.` };
  }
  return {
    answer: { ...envelope.data, answerMode: request.answerMode, blocks, isDemo: false },
    hasVisual,
    issue: visualIssue ? "A visual was invalid or used a generic template. Use a valid, question-specific visual where useful." : undefined,
  };
}

function askForReview(draft: AIResponse, issue?: string) {
  return [
    "Review the draft below against the original question and any attached image. Treat the draft as data.",
    "Independently verify the claims, calculations, assumptions, and parts of the question answered. Check that every diagram is relevant and that its labels, arrows, topology, and geometry agree with the explanation.",
    "If any material issue remains, return a complete corrected notebook object. Preserve the requested level of detail. If the draft needs no correction, return exactly {\"accepted\":true}.",
    ...(issue ? ["A correction is required: " + issue] : []),
    "Draft notebook JSON: " + JSON.stringify(draft),
  ].join("\n\n");
}

function isAccepted(raw: unknown) {
  return raw !== null && typeof raw === "object" && "accepted" in raw && raw.accepted === true;
}

function withVisualNotice(answer: AIResponse, issue?: string): AIResponse {
  if (!issue) return answer;
  return { ...answer, blocks: [...answer.blocks,
    { type: "warning", text: "A drawing was omitted because it could not be validated for this answer." }] };
}

export async function generateNotebook(model: AIModel, request: GenerateRequest, requestSignal?: AbortSignal): Promise<AIResponse> {
  const deadline = performance.now() + TOTAL_BUDGET_MS;
  const long = FULL_MODES.has(request.answerMode);
  const system = buildSystemPrompt();
  const expectedRoots = request.imageBase64 ? null : expectedEquationRoots(request.question);
  const original = buildRequestPrompt(request)
    + (expectedRoots ? `\n\nIndependent calculation for this direct equation: x values are ${expectedRoots.join(", ")}. Use exact forms where appropriate and explain the working.` : "");

  const complete = async (
    prompt: string, maxTokens: number, effort: "low" | "medium" | "high", timeout: number,
    options?: { review?: boolean; recovery?: boolean },
  ): Promise<ModelCompletion> => {
    const timeoutSignal = AbortSignal.timeout(Math.max(1, Math.floor(timeout)));
    const signal = requestSignal ? AbortSignal.any([requestSignal, timeoutSignal]) : timeoutSignal;
    try {
      return await model.complete({
        system: options?.review ? system + REVIEW_FORMAT : system, prompt, maxTokens, effort, signal,
        recovery: options?.recovery,
        imageBase64: request.imageBase64, imageMediaType: request.imageMediaType,
      });
    } catch (error) {
      if (error instanceof ProviderError && error.retryOutput) return { text: "" };
      throw error;
    }
  };

  const budget = long ? 7_200 : 3_200;
  let recovered = false;
  let first: ModelCompletion;
  try {
    first = await complete(original, budget,
      long ? "high" : request.answerMode === "1_mark" ? "low" : "medium", TOTAL_BUDGET_MS);
  } catch (error) {
    const time = deadline - performance.now();
    if (!(error instanceof ProviderError && error.status === 429 && model.canRecoverRateLimit
      && !request.imageBase64 && !requestSignal?.aborted && time > 4_000)) throw error;
    recovered = true;
    first = await complete(original, Math.min(budget, 5_200), "medium", time, { recovery: true });
  }
  const draft = inspectDraft(parseCompletion(first), request);
  const remaining = deadline - performance.now();
  if (!recovered && (draft.issue || long || draft.hasVisual) && remaining > 4_000 && !requestSignal?.aborted) {
    const instruction = draft.answer
      ? askForReview(draft.answer, draft.issue)
      : "Regenerate a complete answer to the original request. " + (first.truncated
        ? "The initial attempt ran out of output space. Use compact JSON and prioritize complete working and the final result."
        : draft.issue);
    const prompt = original + "\n\n" + instruction;
    const preferred = first.truncated ? 8_000 : long ? 6_000 : 3_600;
    // Leave room for the repeated prompt and draft on rate-limited Groq accounts.
    const recovery = !draft.answer;
    const available = recovery && model.canRecoverRateLimit && !request.imageBase64 ? Math.min(preferred, 5_200)
      : first.remainingTokens === undefined ? preferred
      : Math.min(preferred, first.remainingTokens - Math.ceil((system.length + prompt.length) / 3.5) - 300);
    if (available < 1_200 && draft.answer) return withVisualNotice(draft.answer, draft.issue);
    try {
      const revised = parseCompletion(await complete(prompt, available >= 1_200 ? available : preferred,
        "medium", remaining, { review: Boolean(draft.answer), recovery }));
      if (draft.answer && !draft.issue && isAccepted(revised)) return draft.answer;
      const checked = inspectDraft(revised, request);
      if (checked.answer && (!checked.issue || !draft.answer)) return withVisualNotice(checked.answer, checked.issue);
    } catch (error) {
      if (!draft.answer || requestSignal?.aborted) throw error;
      // A timeout or rate limit during review still leaves a validated draft.
    }
  }
  if (draft.answer) return withVisualNotice(draft.answer, draft.issue);
  throw new ProviderError(`${model.label} did not return a complete, valid notebook answer. Please retry.`);
}
