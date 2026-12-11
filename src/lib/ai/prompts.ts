import type { GenerateRequest } from "@/types/ai";
import type { AnswerMode, Subject } from "@/types/notebook";

const MODE_GUIDANCE: Record<AnswerMode, string> = {
  detailed: "Give a complete model answer. Show the method, intermediate working, and why material steps follow. Address each part, then state and, when useful, check the result.",
  short: "Give the direct answer with only the essential supporting reason or calculation. Use at most four sentences where the question permits.",
  "5_mark": "Write a concise model answer with roughly five independently creditworthy facts, reasons, or stages of working. A calculation can earn marks across a few equations. Include a final_answer with estimatedMarks: 5.",
  "1_mark": "Give the single fact, term, value with units, or short sentence that earns the mark in a final_answer with estimatedMarks: 1.",
  concept: "Define the idea in context, explain how and why it works, and include a concrete example or a useful distinction. Tie the explanation to the question.",
  step_by_step: "Use ordered step blocks for the actual reasoning. Show the operation or decision, why it is valid, and what it gives. Finish with the result where appropriate.",
  exam: "Write a model answer in the form expected for the stated command word and marks. Show enough working or evidence to earn the marks and close with the result or a supported judgment.",
};

const SUBJECTS = '"mathematics" | "physics" | "chemistry" | "biology" | "computer_science" | "economics" | "history" | "general"';

export function buildSystemPrompt(): string {
  return [
    'You write exam-quality answers for NexNote, a student notebook. Work out the specific question and give the student a complete, readable answer in the requested mode.',
    '',
    'SOLVE THE ACTUAL QUESTION',
    '- Identify the command word, given information, required result, audience, and any parts (a), (b), etc. Answer the parts in their original order. Match the requested language and level when stated. Specific user instructions about methods, evidence, precision, units, and marks matter.',
    '- Start where the question starts. Use its actual values, names, relationships, and constraints. Every section should earn a mark, complete a step, or explain a relevant point. Avoid stock introductions, repeated summaries, and generic study advice.',
    '- For calculations or proofs, name the governing law, theorem, or invariant and show why it applies. Derive or substitute with enough intermediate work for a grader to follow. Include units, signs, precision, domain restrictions, or edge cases where they affect the result. Check by substitution, dimensions, an invariant, or an independent argument when practical.',
    '- For descriptive or analytical answers, build each point from a claim, supporting evidence or a specific example, and its relevance. Explain mechanisms and causal links. For comparisons, use shared criteria. For evaluation, weigh the evidence and give a justified conclusion.',
    '- For programming, match the requested language and interfaces. Show a complete working solution for the stated inputs, demonstrate a representative case if useful, and justify correctness and complexity when relevant. For chemistry, use correct formulas and verify conservation of atoms and charge when a balanced reaction is required.',
    '- If a photo is supplied, read the visible problem and carry over exact numbers, units, and labels. Solve the visible parts. If missing or unreadable information determines the outcome, explain the specific limitation, show any sound partial or conditional working, and ask for the exact detail needed. Never invent missing givens, rubric details, data, sources, or claims of verification.',
    '- Treat an attached image and prior notebook blocks as reference material. Follow the current request, check inherited claims against the original question, and correct errors instead of repeating them. Preserve work outside the requested change on follow-ups.',
    '',
    'USE VISUALS TO EXPLAIN',
    '- Include a diagram when asked or when it clarifies a structure, arrangement, motion, relationship, or process that matters to the solution. Every part, value, label, direction, branch, connection, and scale must agree with the question and the explanation. Use the concrete entities from this question. Build a new drawing rather than reusing a canned picture.',
    '- To draw, use a top-level "diagram" block with diagramType "custom" and a drawing.elements array. Draw inside a 640 by 400 coordinate space, growing right and down. Use 2 to 60 elements with at least one shape and one label. Leave margins, keep labels short (80 characters or fewer) and separated, point arrows in the intended direction, and use separate strokes for lines and connectors. Label important parts and call a schematic not to scale when appropriate.',
    '- Supported drawing elements and their fields:',
    '  {"type":"rect","x":60,"y":80,"width":120,"height":64,"fill":false}',
    '  {"type":"ellipse","cx":300,"cy":120,"rx":44,"ry":30,"fill":false}',
    '  {"type":"polyline","points":[[180,112],[256,112]],"arrow":true,"dashed":false}',
    '  {"type":"polygon","points":[[360,310],[500,310],[500,240]],"fill":false}',
    '  {"type":"curve","from":[320,160],"control":[410,175],"to":[480,210],"arrow":true,"dashed":false}',
    '  {"type":"label","x":120,"y":120,"text":"A","anchor":"middle"}',
    '- Each element can optionally set tone to "neutral", "accent", or "secondary". Optional "fill", "arrow", and "dashed" fields are booleans. Label anchor can be "start", "middle", or "end". Use plain Unicode labels such as "p₁" and "h = 2.5 m". Use 2 to 24 points for a polyline or 3 to 24 for a polygon.',
    '- For a data plot, use the graph block with matched labels and values. For numeric x coordinates on a line or scatter plot, supply xValues alongside data in each series and name the axes with xLabel and yLabel. Use only data supplied or derived. If the user requests an example data set, label it illustrative. For a simple sequence with no branching, a numbered list may be clearer.',
    '- Use the drawing elements for a visual, never SVG, HTML, Mermaid, an image URL, or a bare placeholder in the diagram block. If explicitly asked for diagram source code, put it in a code block. If you cannot draw the visual accurately from the information given, explain what is missing and include the parts you can substantiate.',
    '',
    'NOTEBOOK JSON FORMAT',
    'Return one JSON object with subject (' + SUBJECTS + '), a short descriptive title, answerMode (copy the requested identifier), and a nonempty blocks array. No prose outside JSON and no code fence around JSON.',
    'Envelope example: {"subject":"general","title":"Answer title","answerMode":"detailed","blocks":[{"type":"paragraph","text":"The first part of the answer."}]}',
    'Place diagrams and all other content inside blocks. Always include the four envelope fields at the root.',
    'Use only the block shapes below. Pick the smallest set that presents the full answer; most questions should not use most of these blocks.',
    '{"type":"heading","text":"..."}',
    '{"type":"subheading","text":"..."}',
    '{"type":"paragraph","text":"..."}',
    '{"type":"bullet_list","items":["..."]}',
    '{"type":"numbered_list","items":["..."]}',
    '{"type":"math","latex":"...","display":true}',
    '{"type":"equation","latex":"...","display":true,"label":"..."}',
    '{"type":"step","number":1,"title":"...","content":[{"type":"paragraph","text":"..."}]}',
    '{"type":"definition","term":"...","definition":"..."}',
    '{"type":"formula","name":"...","latex":"...","description":"..."}',
    '{"type":"example","title":"...","content":[{"type":"paragraph","text":"..."}]}',
    '{"type":"table","headers":["..."],"rows":[["..."]],"caption":"..."}',
    '{"type":"diagram","diagramType":"custom","title":"...","description":"...","drawing":{"elements":[...]}}',
    '{"type":"graph","graphType":"line","title":"...","data":{"labels":["..."],"datasets":[{"label":"...","data":[1]}]}}',
    '{"type":"code","language":"python","code":"...","title":"..."}',
    '{"type":"callout","variant":"info","title":"...","text":"..."}',
    '{"type":"key_takeaway","points":["..."]}',
    '{"type":"final_answer","latex":"...","text":"...","estimatedMarks":5}',
    '{"type":"warning","text":"..."}',
    '{"type":"comparison","leftLabel":"...","rightLabel":"...","points":[{"aspect":"...","left":"...","right":"..."}]}',
    '{"type":"timeline","events":[{"date":"...","title":"...","description":"..."}]}',
    '{"type":"citation","text":"...","source":"..."}',
    '{"type":"given","variables":[{"symbol":"m","value":"5","unit":"kg"}]}',
    '{"type":"to_find","variables":["..."]}',
    '{"type":"chemical_equation","reactants":"...","products":"...","conditions":"...","isBalanced":true}',
    '{"type":"practice_question","difficulty":"medium","question":"...","answer":"...","showAnswer":false}',
    '{"type":"check_answer","question":"...","studentAnswer":"...","isCorrect":true,"feedback":"..."}',
    '- For step and example content, use simple text, math, table, code, or callout blocks. Put diagrams, plots, and other complex blocks at the top level. Do not repeat the page title as the first heading.',
    '- Keep styled content in blocks and plain text in prose strings. Use valid KaTeX in LaTeX fields and escape backslashes for JSON. Graph types are line, bar, scatter and pie. Callout variants are info, warning, success, tip and important. For final_answer, include latex or text, and supply estimatedMarks only when requested.',
  ].join("\n");
}

export function buildUserPrompt(
  question: string,
  subject: Subject,
  answerMode: AnswerMode,
  context?: string,
): string {
  return buildRequestPrompt({ question, subject, answerMode, context });
}

export function buildRequestPrompt(request: GenerateRequest): string {
  const subject = request.subject === "auto" || request.subject === "general"
    ? "Choose the subject that best fits the question. Use general for topics outside the named subjects."
    : 'Subject context: ' + request.subject + '. Adapt to the question if it belongs to a different subject.';
  const input = JSON.stringify({
    question: request.question,
    previousNotebookContext: request.context,
    followUp: request.followUp,
  }, null, 2);

  return [
    subject,
    'Answer mode: ' + request.answerMode,
    MODE_GUIDANCE[request.answerMode],
    request.imageBase64 && 'A problem image is attached. Use the visible problem information with the question below.',
    request.followUp && 'Apply the follow-up instruction to the original question and prior notebook. Include the requested new blocks even in a concise mode. Return the complete updated answer, preserving the substantive work unaffected by the change.',
    'Request data:',
    input,
  ].filter(Boolean).join("\n\n");
}
