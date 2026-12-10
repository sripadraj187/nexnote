// ============================================================
// NoteAI — Follow-up action → generation request
// ============================================================

import { FollowUpAction, GenerateRequest } from "@/types/ai";
import { AnswerMode, NotebookBlock, Subject } from "@/types/notebook";

const ACTION_PROMPTS: Record<string, string> = {
  simplify: "Explain this more simply, using easier language and fewer steps",
  expand: "Make this more detailed with additional explanation and steps",
  another_method: "Show an alternative method to solve this problem",
  give_example: "Add a worked example related to this topic",
  add_diagram: "Add a diagram block (use diagramType: chloroplast, circuit, or cell as appropriate)",
  add_graph: "Add a graph block with sample data illustrating the concept",
  add_table: "Add a comparison or data table block",
  add_summary: "Add a key_takeaway block summarizing the main points",
  create_flashcards: "Add definition blocks suitable for flashcards (term + definition pairs)",
  create_practice: "Add three practice_question blocks (easy, medium, hard) without showing answers",
  check_answer: "Evaluate the student's work and add a check_answer block with feedback",
  "5_mark": "Convert this to a concise 5-mark exam answer format",
  "1_mark": "Convert this to a 1-mark exam answer (one precise sentence)",
  exam_format: "Reformat as a university exam model answer",
};

export function buildFollowUpRequest(
  action: FollowUpAction | string,
  question: string,
  subject: Subject,
  answerMode: AnswerMode,
  blocks: NotebookBlock[],
  studentAnswer?: string
): GenerateRequest {
  const prompt = ACTION_PROMPTS[action] ?? action.replace(/_/g, " ");

  let mode = answerMode;
  if (action === "5_mark") mode = "5_mark";
  if (action === "1_mark") mode = "1_mark";
  if (action === "exam_format") mode = "exam";

  const prefix =
    action === "check_answer" && studentAnswer
      ? `Check my answer. Student answer: ${studentAnswer}. `
      : "";

  return {
    question: `${prefix}${prompt} for the original question: ${question}`,
    subject,
    answerMode: mode,
    context: JSON.stringify(blocks).slice(0, 4000),
  };
}
