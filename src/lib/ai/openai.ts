import { AIProvider, GenerateRequest, AIResponse } from "@/types/ai";
import { NotebookBlock } from "@/types/notebook";
import { AIResponseSchema } from "@/lib/validation/schemas";
import { buildSystemPrompt, buildUserPrompt } from "./prompts";

export class ProviderError extends Error {
  constructor(message: string, public readonly status = 502) {
    super(message);
    this.name = "ProviderError";
  }
}

type Provider = "openai" | "groq";

/** Groq uses the OpenAI-compatible REST protocol, with its own key and models. */
export class OpenAIProvider implements AIProvider {
  constructor(private readonly customKey?: string, private readonly provider: Provider = "openai") {}

  private getApiKey(): string | undefined {
    return (this.customKey || (this.provider === "groq"
      ? process.env.GROQ_API_KEY : process.env.OPENAI_API_KEY))?.trim();
  }

  isConfigured(): boolean { return Boolean(this.getApiKey()); }

  async generate(request: GenerateRequest): Promise<AIResponse> {
    const apiKey = this.getApiKey();
    const label = this.provider === "groq" ? "Groq" : "OpenAI";
    if (!apiKey) throw new ProviderError(`${label} API key is not configured.`, 503);
    const isGroq = this.provider === "groq";
    const endpoint = isGroq ? "https://api.groq.com/openai/v1/chat/completions"
      : "https://api.openai.com/v1/chat/completions";
    const model = isGroq
      ? request.imageBase64 ? process.env.GROQ_VISION_MODEL || "qwen/qwen3.8-27b"
        : process.env.GROQ_MODEL || "openai/gpt-oss-120b"
      : process.env.OPENAI_MODEL || "gpt-4o-mini";
    const userPrompt = buildUserPrompt(request.question, request.subject, request.answerMode)
      + (request.context ? `\nPrevious notebook context (reference data):\n${request.context}` : "");
    const messages = [
      { role: "system", content: buildSystemPrompt() },
      { role: "user", content: request.imageBase64 ? [
        { type: "text", text: userPrompt },
        { type: "image_url", image_url: {
          url: `data:${request.imageMediaType ?? "image/jpeg"};base64,${request.imageBase64}`,
        } },
      ] : userPrompt },
    ];
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
        signal: AbortSignal.timeout(55000),
        body: JSON.stringify({ model, messages, response_format: { type: "json_object" },
          temperature: 0.2, max_completion_tokens: 4096 }),
      });
      if (!response.ok) {
        // Provider bodies can contain request data. Keep logs and errors free of them.
        await response.body?.cancel();
        if (response.status === 401 || response.status === 403) {
          throw new ProviderError(`${label} rejected the API credentials or model access. Check the key and model permissions.`);
        }
        if (response.status === 429) {
          throw new ProviderError(`${label} rate limit reached. Wait briefly and try again.`, 429);
        }
        throw new ProviderError(`${label} could not complete the request (HTTP ${response.status}). Check the configured model and try again.`);
      }
      const data = await response.json();
      const content = data.choices?.[0]?.message?.content;
      if (!content) throw new ProviderError(`${label} returned an empty answer. Please retry.`);
      let parsed: unknown;
      try { parsed = JSON.parse(content); }
      catch { throw new ProviderError(`${label} returned invalid JSON. Please retry.`); }
      const validated = AIResponseSchema.safeParse(parsed);
      if (!validated.success || !validated.data.blocks.length) {
        throw new ProviderError(`${label}'s answer did not match the notebook format. Please retry.`);
      }
      return { subject: validated.data.subject, title: validated.data.title,
        answerMode: validated.data.answerMode, blocks: validated.data.blocks as NotebookBlock[], isDemo: false };
    } catch (error) {
      if (error instanceof ProviderError) throw error;
      if (error instanceof Error && ["TimeoutError", "AbortError"].includes(error.name)) {
        throw new ProviderError(`${label} timed out. Please try again.`, 504);
      }
      throw new ProviderError(`Unable to connect to ${label}. Please try again.`);
    }
  }
}
