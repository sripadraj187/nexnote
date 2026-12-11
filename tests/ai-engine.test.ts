import assert from "node:assert/strict";
import { test } from "node:test";
import { NextRequest } from "next/server";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { POST as generate } from "../src/app/api/generate/route";
import { DiagramBlock } from "../src/components/notebook/DiagramBlock";
import { GraphBlock } from "../src/components/notebook/GraphBlock";
import { generateNotebook } from "../src/lib/ai/engine";
import { buildFollowUpRequest } from "../src/lib/ai/followUp";
import { ProviderError, type AIModel, type ModelCompletion, type ModelRequest } from "../src/lib/ai/model";
import { checkNotebookRoots, expectedEquationRoots } from "../src/lib/math/validate";
import { AIResponseSchema, NotebookBlockSchema } from "../src/lib/validation/schemas";
import type { AIResponse, GenerateRequest } from "../src/types/ai";
import type { NotebookBlock } from "../src/types/notebook";

const eclipse: GenerateRequest = {
  question: "Explain why a total solar eclipse is not visible from every location on Earth.",
  subject: "auto",
  answerMode: "exam",
};

const eclipseAnswer: AIResponse = {
  subject: "physics",
  title: "Visibility of a total solar eclipse",
  answerMode: "exam",
  blocks: [
    {
      type: "paragraph",
      text: "A solar eclipse occurs when the Moon crosses between the Sun and Earth near new moon. The two shadow regions have different effects for observers on Earth.",
    },
    {
      type: "definition",
      term: "Umbra",
      definition: "The region where the Moon blocks the entire visible disc of the Sun. Totality is seen only in the narrow path traced by this shadow across Earth's surface.",
    },
    {
      type: "definition",
      term: "Penumbra",
      definition: "The region where the Moon covers only part of the Sun. Observers here see a partial eclipse, while observers outside the shadow see no eclipse.",
    },
    {
      type: "final_answer",
      text: "Only observers within the moving umbral shadow see a total eclipse because that shadow covers a small area of Earth at any one time.",
    },
  ],
};

function scriptedModel(...completions: ModelCompletion[]) {
  const calls: ModelRequest[] = [];
  const model: AIModel = {
    label: "Test model",
    isConfigured: () => true,
    async complete(request) {
      calls.push(request);
      const completion = completions.shift();
      if (!completion) throw new Error("Unexpected model call");
      return completion;
    },
  };
  return { model, calls };
}

test("reviews an exam draft and returns its corrected explanation", async () => {
  const incorrect = {
    ...eclipseAnswer,
    blocks: [
      ...eclipseAnswer.blocks.slice(0, -1),
      { type: "final_answer", text: "Everyone on the daylight side sees totality." },
    ],
  };
  const { model, calls } = scriptedModel(
    { text: JSON.stringify(incorrect) },
    { text: JSON.stringify(eclipseAnswer) },
  );

  const answer = await generateNotebook(model, eclipse);

  assert.equal(calls.length, 2);
  assert.match(calls[0].prompt, /total solar eclipse/);
  assert.match(calls[1].prompt, /Everyone on the daylight side sees totality/);
  assert.equal(answer.subject, "physics");
  assert.equal(answer.answerMode, "exam");
  assert.deepEqual(answer.blocks, eclipseAnswer.blocks);
  assert.notEqual(answer.isDemo, true);
});

test("preserves the answer when review would exceed the provider's remaining tokens", async () => {
  const { model, calls } = scriptedModel({ text: JSON.stringify(eclipseAnswer), remainingTokens: 600 });
  const answer = await generateNotebook(model, eclipse);
  assert.equal(calls.length, 1);
  assert.deepEqual(answer.blocks, eclipseAnswer.blocks);
});

test("uses the configured model recovery once after a rate limit", async () => {
  const calls: ModelRequest[] = [];
  const model: AIModel = {
    label: "Test model",
    canRecoverRateLimit: true,
    isConfigured: () => true,
    async complete(request) {
      calls.push(request);
      if (!request.recovery) throw new ProviderError("Rate limit", 429);
      return { text: JSON.stringify(eclipseAnswer) };
    },
  };
  const answer = await generateNotebook(model, eclipse);
  assert.equal(calls.length, 2);
  assert.equal(calls[1].recovery, true);
  assert.equal(calls[1].prompt, calls[0].prompt);
  assert.deepEqual(answer.blocks, eclipseAnswer.blocks);
});

test("drops an unrelated legacy drawing while preserving the rest of its step", async () => {
  const text = {
    ...eclipseAnswer,
    blocks: [{ type: "step", number: 1, title: "Find the shadow", content: [
      eclipseAnswer.blocks[0], { type: "diagram", diagramType: "plant_cell" },
    ] }],
  };
  const { model } = scriptedModel({ text: JSON.stringify(text), remainingTokens: 600 });
  const answer = await generateNotebook(model, eclipse);
  assert.deepEqual(answer.blocks[0], { ...text.blocks[0], content: [eclipseAnswer.blocks[0]] });
  assert.equal(answer.blocks.at(-1)?.type, "warning");
});

test("retains the photo and context when retrying a malformed answer", async () => {
  const request: GenerateRequest = {
    ...eclipse,
    imageBase64: "aW1hZ2U=",
    imageMediaType: "image/png",
    context: "The student marked point P in the shadow.",
  };
  const { model, calls } = scriptedModel(
    { text: '{"title":"Eclipse', truncated: true },
    { text: JSON.stringify(eclipseAnswer) },
    { text: '{"accepted":true}' },
  );

  const answer = await generateNotebook(model, request);

  assert.ok(calls.length >= 2 && calls.length <= 3);
  for (const call of calls.slice(0, 2)) {
    assert.equal(call.imageBase64, request.imageBase64);
    assert.equal(call.imageMediaType, request.imageMediaType);
    assert.match(call.prompt, /marked point P/);
    assert.match(call.prompt, /total solar eclipse/);
  }
  assert.deepEqual(answer.blocks, eclipseAnswer.blocks);
});

test("fails after one repair when the model keeps sending incomplete output", async () => {
  const { model, calls } = scriptedModel({ text: "{" }, { text: '{"blocks":[' });

  await assert.rejects(generateNotebook(model, eclipse), ProviderError);
  assert.equal(calls.length, 2);
});

test("allows a direct one-mark answer without another model call", async () => {
  const request: GenerateRequest = {
    question: "What is an independent variable in a controlled experiment?",
    subject: "general",
    answerMode: "1_mark",
  };
  const blocks = [{
    type: "final_answer",
    text: "The independent variable is the factor the experimenter deliberately changes.",
    estimatedMarks: 1,
  }];
  const { model, calls } = scriptedModel({
    text: JSON.stringify({ subject: "general", title: "Independent variable", answerMode: "1_mark", blocks }),
  });

  const answer = await generateNotebook(model, request);

  assert.equal(calls.length, 1);
  assert.equal(answer.answerMode, "1_mark");
  assert.deepEqual(answer.blocks, blocks);
});

test("parses decimal equations without truncating, and leaves inapplicable questions unverified", () => {
  assert.deepEqual(expectedEquationRoots("Solve 2x + 1 = 1.5"), [0.25]);
  assert.deepEqual(expectedEquationRoots("Solve x^2 - 5x + 6 = 0"), [2, 3]);
  assert.equal(expectedEquationRoots("Integrate 2x + 1 or solve 2x + 1 = 1.5 as an example"), null);
  const degenerate = expectedEquationRoots("Solve 0x^2 + 3x + 6 = 0");
  if (degenerate !== null) assert.deepEqual(degenerate, [-2]);
});

test("checks the roots stated in the answer instead of verifying from the question alone", () => {
  const question = "Solve x^2 - 5x + 6 = 0";
  assert.equal(checkNotebookRoots(question, [{ type: "paragraph", text: "Use the quadratic formula." }]), null);
  assert.deepEqual(checkNotebookRoots(question, [{ type: "final_answer", latex: "x_1 = 2, x_2 = 3" }]), {
    expected: [2, 3], claimed: [2, 3], matches: true,
  });
  assert.deepEqual(checkNotebookRoots(question, [{ type: "final_answer", latex: "x = 1" }]), {
    expected: [2, 3], claimed: [1], matches: false,
  });
});

test("asks the model to correct wrong numerical roots even for a one-mark answer", async () => {
  const request: GenerateRequest = {
    question: "Solve 3x - 7 = 11",
    subject: "mathematics",
    answerMode: "1_mark",
  };
  const base = { subject: "mathematics", title: "Solving for x", answerMode: "1_mark" };
  const draft = { ...base, blocks: [{ type: "final_answer", latex: "x = 3", estimatedMarks: 1 }] };
  const corrected = { ...base, blocks: [{ type: "final_answer", latex: "x = 6", estimatedMarks: 1 }] };
  const { model, calls } = scriptedModel(
    { text: JSON.stringify(draft) },
    { text: JSON.stringify(corrected) },
  );

  const answer = await generateNotebook(model, request);

  assert.equal(calls.length, 2);
  assert.equal(checkNotebookRoots(request.question, answer.blocks)?.matches, true);
  assert.deepEqual(answer.blocks, corrected.blocks);
});

test("keeps a specific clarification when the question is missing data", async () => {
  const request: GenerateRequest = {
    question: "Calculate the work done by the force in the diagram.",
    subject: "auto",
    answerMode: "detailed",
  };
  const blocks = [{
    type: "callout",
    variant: "warning",
    text: "Please attach the diagram or provide the magnitude of the force, the displacement, and the angle between them.",
  }];
  const { model } = scriptedModel(
    { text: JSON.stringify({ subject: "physics", title: "Information needed to calculate work", answerMode: "detailed", blocks }) },
    { text: '{"accepted":true}' },
  );

  const answer = await generateNotebook(model, request);

  assert.deepEqual(answer.blocks, blocks);
  assert.notEqual(answer.isDemo, true);
});

test("carries student work separately and includes only whole blocks in follow-up context", () => {
  const question = 'Explain the term "totality".';
  const studentAnswer = 'My answer is "the Moon hides the Sun".\nMy sketch shows the umbra.';
  const compactBlock: NotebookBlock = { type: "paragraph", text: 'The earlier note called it "totality".' };
  const blocks: NotebookBlock[] = [
    { type: "paragraph", text: "A".repeat(12001) },
    compactBlock,
  ];
  const request = buildFollowUpRequest("check_answer", question, "physics", "exam", blocks, studentAnswer);

  assert.equal(request.question, question);
  assert.equal(request.followUp?.studentAnswer, studentAnswer);
  assert.match(request.followUp?.instruction ?? "", /correctness judgment/i);
  assert.deepEqual(JSON.parse(request.context ?? ""), { blocks: [compactBlock], omittedBlocks: 1 });
});

test("reports Gemini provider errors without substituting canned content or exposing the upstream body", async (t) => {
  const upstreamMessage = "Synthetic upstream diagnostic";
  t.mock.method(globalThis, "fetch", async () => new Response(upstreamMessage, { status: 401 }));
  const request = new NextRequest("http://localhost/api/generate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-ai-provider": "gemini",
      "x-api-key": "synthetic-test-key",
    },
    body: JSON.stringify(eclipse),
  });

  const response = await generate(request);
  const body = await response.json();

  assert.ok(response.status >= 400);
  assert.equal(typeof body.error, "string");
  assert.equal(body.blocks, undefined);
  assert.doesNotMatch(JSON.stringify(body), /Synthetic upstream diagnostic|synthetic-test-key/);
});

const circuitDrawing = {
  type: "diagram",
  diagramType: "custom",
  title: "Three branches at a junction",
  drawing: {
    elements: [
      { type: "polyline", points: [[40, 120], [120, 120]], arrow: true },
      { type: "polyline", points: [[120, 120], [200, 60]], arrow: true },
      { type: "polyline", points: [[120, 120], [200, 180]], arrow: true },
      { type: "label", x: 48, y: 112, text: "I = 3 A" },
      { type: "label", x: 170, y: 60, text: "I₁ = 1 A" },
      { type: "label", x: 170, y: 196, text: "I₂ = 2 A" },
    ],
  },
};

test("validates question-specific drawings inside an answer step", () => {
  const validated = AIResponseSchema.parse({
    subject: "physics",
    title: "Current conservation",
    answerMode: "exam",
    blocks: [{ type: "step", number: 1, title: "Label each branch", content: [circuitDrawing] }],
  });
  const step = validated.blocks[0];
  assert.equal(step.type, "step");
  assert.ok(step.type === "step" && step.content[0].type === "diagram");
  assert.deepEqual(step.content[0].drawing, circuitDrawing.drawing);
  const markup = renderToStaticMarkup(createElement(DiagramBlock, { block: step.content[0] }));
  assert.match(markup, /<polyline\b/);
  assert.match(markup, /I₁ = 1 A/);
  assert.match(markup, /I₂ = 2 A/);
});

test("rejects custom diagrams without geometry or with shape coordinates outside the page", () => {
  const labels = circuitDrawing.drawing.elements.slice(-3);
  for (const elements of [labels, [...labels, { type: "rect", x: 630, y: 30, width: 40, height: 30 }]]) {
    assert.equal(NotebookBlockSchema.safeParse({ ...circuitDrawing, drawing: { elements } }).success, false);
  }
});

test("renders legacy plant diagrams but does not substitute one for a saved animal cell", () => {
  const plant = renderToStaticMarkup(createElement(DiagramBlock, {
    block: { type: "diagram", diagramType: "plant_cell" },
  }));
  const animal = renderToStaticMarkup(createElement(DiagramBlock, {
    block: { type: "diagram", diagramType: "animal_cell", title: "Animal cell" },
  }));

  assert.match(plant, /<svg\b/);
  assert.match(animal, /Animal cell/);
  assert.doesNotMatch(animal, /<svg\b/);
});

test("renders scatter coordinates and negative observations as actual points in the chart", () => {
  const block = NotebookBlockSchema.parse({
    type: "graph",
    graphType: "scatter",
    title: "Measured position by time",
    data: {
      xLabel: "Time (s)",
      yLabel: "Position (m)",
      datasets: [{ label: "Measurement", xValues: [-2, 0, 3], data: [5, -4, 2] }],
    },
  });
  assert.equal(block.type, "graph");
  const markup = renderToStaticMarkup(createElement(GraphBlock, { block }));

  assert.equal([...markup.matchAll(/<circle\b/g)].length, 3);
  assert.match(markup, /Measurement \(-2\): 5/);
  assert.match(markup, /Measurement \(0\): -4/);
  assert.doesNotMatch(markup, /<polyline\b/);
});

test("draws pie sectors for nonnegative parts of a whole and rejects negative shares", () => {
  const input = {
    type: "graph",
    graphType: "pie",
    data: { labels: ["Red", "Blue"], datasets: [{ label: "Count", data: [3, 1] }] },
  };
  const block = NotebookBlockSchema.parse(input);
  assert.equal(block.type, "graph");
  const markup = renderToStaticMarkup(createElement(GraphBlock, { block }));

  assert.equal([...markup.matchAll(/<path\b/g)].length, 2);
  assert.doesNotMatch(markup, /<rect\b/);
  assert.equal(NotebookBlockSchema.safeParse({
    ...input,
    data: { datasets: [{ label: "Count", data: [3, -1] }] },
  }).success, false);
});
