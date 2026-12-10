// ============================================================
// NoteAI — AI Type Definitions
// ============================================================

import { Subject, AnswerMode, NotebookBlock } from "./notebook";

export type ImageMediaType = "image/jpeg" | "image/png" | "image/gif" | "image/webp";

export interface GenerateRequest {
  question: string;
  subject: Subject;
  answerMode: AnswerMode;
  imageBase64?: string;
  imageMediaType?: ImageMediaType;
  context?: string;
  checkAnswer?: {
    studentAnswer: string;
  };
}

export interface AIResponse {
  subject: Subject;
  detectedSubject?: string;
  title: string;
  answerMode: AnswerMode;
  blocks: NotebookBlock[];
  isDemo?: boolean;
  error?: string;
}

export interface FollowUpRequest {
  pageId: string;
  action: FollowUpAction;
  currentBlocks: NotebookBlock[];
  subject: Subject;
  question: string;
}

export type FollowUpAction =
  | "simplify"
  | "expand"
  | "add_diagram"
  | "add_graph"
  | "add_table"
  | "add_summary"
  | "5_mark"
  | "1_mark"
  | "exam_format"
  | "create_flashcards"
  | "create_practice"
  | "give_example"
  | "another_method"
  | "check_answer";

export interface AIProvider {
  generate(request: GenerateRequest): Promise<AIResponse>;
  isConfigured(): boolean;
}
