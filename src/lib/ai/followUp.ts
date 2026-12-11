import type { FollowUpAction, GenerateRequest } from "@/types/ai";
import type { AnswerMode, NotebookBlock, Subject } from "@/types/notebook";

const ACTION_PROMPTS: Record<FollowUpAction, string> = {
  simplify: "Rewrite the explanation in plain language while keeping essential steps and facts.",
  expand: "Fill in missing reasoning, intermediate working, and relevant evidence. Keep the answer tied to the original question.",
  another_method: "Show a genuinely different valid method for the same problem. Explain when it is useful and compare the results.",
  give_example: "Add a worked example that demonstrates the principle behind the original question. Identify any invented inputs as example values.",
  add_diagram: "Add a custom labelled diagram of the exact structure, setup, relationship, or process in the original question. If critical information is missing, explain what is needed.",
  add_graph: "Add a plot using values given in the problem or computed from its relationships. Clarify if there is no data or mathematical relationship to plot.",
  add_table: "Add a table comparing meaningful criteria or organizing the actual data in the answer.",
  add_summary: "Add a key_takeaway block with the findings or method from this answer.",
  create_flashcards: "Add short definition blocks with terms and answers grounded in the original material.",
  create_practice: "Add three practice_question blocks of increasing difficulty. Include correct answers and set showAnswer to false so students can reveal each answer after attempting it.",
  check_answer: "Evaluate the supplied student answer against the original question. Add a check_answer block with a correctness judgment, the first material error if any, and the reasoning needed to correct it.",
  "5_mark": "Convert this to a 5-mark model answer with independently creditworthy points or working.",
  "1_mark": "Convert this to the single fact, term, or result needed for a 1-mark answer.",
  exam_format: "Rewrite as a model exam answer appropriate for the question's command word and any stated marks.",
};

const MAX_CONTEXT_LENGTH = 12000;

function buildNotebookContext(blocks: NotebookBlock[]): string {
  const included: string[] = [];
  let length = 0;
  // Reserve room for the JSON envelope and omission count.
  for (const block of blocks) {
    const serialized = JSON.stringify(block);
    if (length + serialized.length + 1 > MAX_CONTEXT_LENGTH - 64) continue;
    included.push(serialized);
    length += serialized.length + 1;
  }
  return '{"blocks":[' + included.join(",") + '],"omittedBlocks":' + (blocks.length - included.length) + '}';
}

export function buildFollowUpRequest(
  action: FollowUpAction | string,
  question: string,
  subject: Subject,
  answerMode: AnswerMode,
  blocks: NotebookBlock[],
  studentAnswer?: string,
): GenerateRequest {
  const instruction = Object.hasOwn(ACTION_PROMPTS, action)
    ? ACTION_PROMPTS[action as FollowUpAction]
    : action.replace(/_/g, " ");
  let mode = answerMode;
  if (action === "5_mark" || action === "1_mark") mode = action;
  if (action === "exam_format") mode = "exam";
  if (action === "expand") mode = "detailed";

  return {
    question,
    subject,
    answerMode: mode,
    context: buildNotebookContext(blocks),
    followUp: { instruction, studentAnswer },
  };
}
