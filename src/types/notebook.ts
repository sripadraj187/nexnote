// ============================================================
// NoteAI — Notebook Type Definitions
// ============================================================

export type Subject =
  | "mathematics"
  | "physics"
  | "chemistry"
  | "biology"
  | "computer_science"
  | "economics"
  | "history"
  | "general"
  | "auto";

export type AnswerMode =
  | "detailed"
  | "short"
  | "5_mark"
  | "1_mark"
  | "concept"
  | "step_by_step"
  | "exam";

export type BlockType =
  | "heading"
  | "subheading"
  | "paragraph"
  | "bullet_list"
  | "numbered_list"
  | "math"
  | "equation"
  | "step"
  | "definition"
  | "formula"
  | "example"
  | "table"
  | "diagram"
  | "graph"
  | "flowchart"
  | "code"
  | "callout"
  | "key_takeaway"
  | "final_answer"
  | "warning"
  | "comparison"
  | "timeline"
  | "citation"
  | "given"
  | "to_find"
  | "solution"
  | "chemical_equation"
  | "practice_question"
  | "check_answer";

// ── Individual Block Types ───────────────────────────────────

export interface HeadingBlock {
  type: "heading";
  text: string;
  id?: string;
}

export interface SubheadingBlock {
  type: "subheading";
  text: string;
  id?: string;
}

export interface ParagraphBlock {
  type: "paragraph";
  text: string;
  id?: string;
}

export interface BulletListBlock {
  type: "bullet_list";
  items: string[];
  id?: string;
}

export interface NumberedListBlock {
  type: "numbered_list";
  items: string[];
  id?: string;
}

export interface MathBlock {
  type: "math" | "equation";
  latex: string;
  display?: boolean; // true = display mode, false = inline
  label?: string;
  id?: string;
}

export interface StepBlock {
  type: "step";
  number: number;
  title: string;
  content: NotebookBlock[];
  id?: string;
}

export interface DefinitionBlock {
  type: "definition";
  term: string;
  definition: string;
  id?: string;
}

export interface FormulaBlock {
  type: "formula";
  name: string;
  latex: string;
  description?: string;
  id?: string;
}

export interface ExampleBlock {
  type: "example";
  title?: string;
  content: NotebookBlock[];
  id?: string;
}

export interface TableBlock {
  type: "table";
  headers: string[];
  rows: string[][];
  caption?: string;
  id?: string;
}

export interface DiagramBlock {
  type: "diagram";
  diagramType: string; // "chloroplast", "cell", "circuit", etc.
  title?: string;
  description?: string;
  drawing?: import("@/lib/validation/diagram").DiagramDrawing;
  id?: string;
}

export interface GraphBlock {
  type: "graph";
  graphType: "line" | "bar" | "scatter" | "pie";
  title?: string;
  data: {
    labels?: string[];
    xLabel?: string;
    yLabel?: string;
    datasets: {
      label: string;
      data: number[];
      xValues?: number[];
      color?: string;
    }[];
  };
  id?: string;
}

export interface FlowchartBlock {
  type: "flowchart";
  title?: string;
  mermaidCode: string;
  id?: string;
}

export interface CodeBlock {
  type: "code";
  language: string;
  code: string;
  title?: string;
  id?: string;
}

export interface CalloutBlock {
  type: "callout";
  variant: "info" | "warning" | "success" | "tip" | "important";
  title?: string;
  text: string;
  id?: string;
}

export interface KeyTakeawayBlock {
  type: "key_takeaway";
  points: string[];
  id?: string;
}

export interface FinalAnswerBlock {
  type: "final_answer";
  latex?: string;
  text?: string;
  estimatedMarks?: number;
  id?: string;
}

export interface WarningBlock {
  type: "warning";
  text: string;
  id?: string;
}

export interface ComparisonBlock {
  type: "comparison";
  title?: string;
  leftLabel: string;
  rightLabel: string;
  points: {
    left: string;
    right: string;
    aspect: string;
  }[];
  id?: string;
}

export interface TimelineBlock {
  type: "timeline";
  title?: string;
  events: {
    date: string;
    title: string;
    description?: string;
  }[];
  id?: string;
}

export interface CitationBlock {
  type: "citation";
  text: string;
  source?: string;
  id?: string;
}

export interface GivenBlock {
  type: "given";
  variables: {
    symbol: string;
    value: string;
    unit?: string;
  }[];
  id?: string;
}

export interface ToFindBlock {
  type: "to_find";
  variables: string[];
  id?: string;
}

export interface SolutionBlock {
  type: "solution";
  content: NotebookBlock[];
  id?: string;
}

export interface ChemicalEquationBlock {
  type: "chemical_equation";
  reactants: string;
  products: string;
  conditions?: string;
  isBalanced?: boolean;
  id?: string;
}

export interface PracticeQuestionBlock {
  type: "practice_question";
  difficulty: "easy" | "medium" | "hard";
  question: string;
  answer?: string;
  showAnswer?: boolean;
  id?: string;
}

export interface CheckAnswerBlock {
  type: "check_answer";
  question: string;
  studentAnswer: string;
  isCorrect?: boolean;
  feedback: string;
  correctSolution?: NotebookBlock[];
  id?: string;
}

// ── Union Type ───────────────────────────────────────────────

export type NotebookBlock =
  | HeadingBlock
  | SubheadingBlock
  | ParagraphBlock
  | BulletListBlock
  | NumberedListBlock
  | MathBlock
  | StepBlock
  | DefinitionBlock
  | FormulaBlock
  | ExampleBlock
  | TableBlock
  | DiagramBlock
  | GraphBlock
  | FlowchartBlock
  | CodeBlock
  | CalloutBlock
  | KeyTakeawayBlock
  | FinalAnswerBlock
  | WarningBlock
  | ComparisonBlock
  | TimelineBlock
  | CitationBlock
  | GivenBlock
  | ToFindBlock
  | SolutionBlock
  | ChemicalEquationBlock
  | PracticeQuestionBlock
  | CheckAnswerBlock;

// ── Notebook Page ────────────────────────────────────────────

export interface NotebookPage {
  id: string;
  title: string;
  subject: Subject;
  question: string;
  blocks: NotebookBlock[];
  answerMode: AnswerMode;
  imageUrl?: string;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
  isDemo?: boolean;
  tags?: string[];
  handwriting?: import("@/lib/handwriting/preferences").HandwritingPreferences;
  layout?: import("@/lib/notebook/paperLayout").PaperLayout;
}

// ── Flashcard ────────────────────────────────────────────────

export interface Flashcard {
  id: string;
  question: string;
  answer: string;
  subject: Subject;
  difficulty?: "easy" | "medium" | "hard";
  known?: boolean;
  pageId?: string;
}

// ── Study Planner ─────────────────────────────────────────────

export interface StudySession {
  id: string;
  subject: Subject;
  topic: string;
  deadline?: string;
  duration?: number; // minutes
  completed?: boolean;
  notes?: string;
}
