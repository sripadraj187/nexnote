// ============================================================
// NoteAI — Zod Validation Schemas for AI Responses
// ============================================================

import { z } from "zod";
import { DiagramDrawingSchema } from "./diagram";

// ── Base block schemas ───────────────────────────────────────

const baseBlock = z.object({ id: z.string().optional() });

const HeadingBlockSchema = baseBlock.extend({
  type: z.literal("heading"),
  text: z.string(),
});

const SubheadingBlockSchema = baseBlock.extend({
  type: z.literal("subheading"),
  text: z.string(),
});

const ParagraphBlockSchema = baseBlock.extend({
  type: z.literal("paragraph"),
  text: z.string(),
});

const BulletListBlockSchema = baseBlock.extend({
  type: z.literal("bullet_list"),
  items: z.array(z.string()),
});

const NumberedListBlockSchema = baseBlock.extend({
  type: z.literal("numbered_list"),
  items: z.array(z.string()),
});

const MathBlockSchema = baseBlock.extend({
  type: z.union([z.literal("math"), z.literal("equation")]),
  latex: z.string(),
  display: z.boolean().optional(),
  label: z.string().optional(),
});

const DefinitionBlockSchema = baseBlock.extend({
  type: z.literal("definition"),
  term: z.string(),
  definition: z.string(),
});

const FormulaBlockSchema = baseBlock.extend({
  type: z.literal("formula"),
  name: z.string(),
  latex: z.string(),
  description: z.string().optional(),
});

const TableBlockSchema = baseBlock.extend({
  type: z.literal("table"),
  headers: z.array(z.string()),
  rows: z.array(z.array(z.string())),
  caption: z.string().optional(),
});

const DiagramBlockSchema = baseBlock.extend({
  type: z.literal("diagram"),
  diagramType: z.string(),
  title: z.string().optional(),
  description: z.string().optional(),
  drawing: DiagramDrawingSchema.optional(),
}).refine(({ diagramType, drawing }) => diagramType !== "custom" || drawing !== undefined, {
  path: ["drawing"],
  message: "A custom diagram needs a drawing",
});

const GraphBlockSchema = baseBlock.extend({
  type: z.literal("graph"),
  graphType: z.enum(["line", "bar", "scatter", "pie"]),
  title: z.string().optional(),
  data: z.object({
    labels: z.array(z.string()).max(100).optional(),
    xLabel: z.string().max(80).optional(),
    yLabel: z.string().max(80).optional(),
    datasets: z.array(
      z.object({
        label: z.string(),
        data: z.array(z.number()).min(1).max(100),
        xValues: z.array(z.number()).max(100).optional(),
        color: z.string().optional(),
      }).refine(({ data, xValues }) => !xValues || xValues.length === data.length, {
        path: ["xValues"], message: "Each y value needs one corresponding x value",
      })
    ).min(1).max(8),
  }),
}).refine(({ graphType, data }) => graphType !== "pie" || (data.datasets.length === 1 &&
  data.datasets[0].data.every((value) => value >= 0) && data.datasets[0].data.some((value) => value > 0)), {
  path: ["data", "datasets"],
  message: "A pie chart needs one nonnegative series with a positive total",
});

const FlowchartBlockSchema = baseBlock.extend({
  type: z.literal("flowchart"),
  title: z.string().optional(),
  mermaidCode: z.string(),
});

const CodeBlockSchema = baseBlock.extend({
  type: z.literal("code"),
  language: z.string(),
  code: z.string(),
  title: z.string().optional(),
});

const CalloutBlockSchema = baseBlock.extend({
  type: z.literal("callout"),
  variant: z.enum(["info", "warning", "success", "tip", "important"]),
  title: z.string().optional(),
  text: z.string(),
});

const KeyTakeawayBlockSchema = baseBlock.extend({
  type: z.literal("key_takeaway"),
  points: z.array(z.string()),
});

const FinalAnswerBlockSchema = baseBlock.extend({
  type: z.literal("final_answer"),
  latex: z.string().optional(),
  text: z.string().optional(),
  estimatedMarks: z.number().optional(),
});

const WarningBlockSchema = baseBlock.extend({
  type: z.literal("warning"),
  text: z.string(),
});

const ComparisonBlockSchema = baseBlock.extend({
  type: z.literal("comparison"),
  title: z.string().optional(),
  leftLabel: z.string(),
  rightLabel: z.string(),
  points: z.array(
    z.object({
      aspect: z.string(),
      left: z.string(),
      right: z.string(),
    })
  ),
});

const TimelineBlockSchema = baseBlock.extend({
  type: z.literal("timeline"),
  title: z.string().optional(),
  events: z.array(
    z.object({
      date: z.string(),
      title: z.string(),
      description: z.string().optional(),
    })
  ),
});

const CitationBlockSchema = baseBlock.extend({
  type: z.literal("citation"),
  text: z.string(),
  source: z.string().optional(),
});

const GivenBlockSchema = baseBlock.extend({
  type: z.literal("given"),
  variables: z.array(
    z.object({
      symbol: z.string(),
      value: z.string(),
      unit: z.string().optional(),
    })
  ),
});

const ToFindBlockSchema = baseBlock.extend({
  type: z.literal("to_find"),
  variables: z.array(z.string()),
});

const ChemicalEquationBlockSchema = baseBlock.extend({
  type: z.literal("chemical_equation"),
  reactants: z.string(),
  products: z.string(),
  conditions: z.string().optional(),
  isBalanced: z.boolean().optional(),
});

// ── Recursive schemas (step, example, solution) ────────────

// We must define these with lazy evaluation because of recursion
// Using a simplified non-recursive version for top-level validation
// The inner content is validated as an array of non-recursive blocks

const InnerBlockSchema = z.union([
  HeadingBlockSchema,
  SubheadingBlockSchema,
  ParagraphBlockSchema,
  BulletListBlockSchema,
  NumberedListBlockSchema,
  MathBlockSchema,
  DefinitionBlockSchema,
  FormulaBlockSchema,
  TableBlockSchema,
  DiagramBlockSchema,
  GraphBlockSchema,
  CodeBlockSchema,
  CalloutBlockSchema,
  KeyTakeawayBlockSchema,
  FinalAnswerBlockSchema,
  WarningBlockSchema,
  CitationBlockSchema,
  GivenBlockSchema,
  ToFindBlockSchema,
  ChemicalEquationBlockSchema,
]);

const StepBlockSchema = baseBlock.extend({
  type: z.literal("step"),
  number: z.number(),
  title: z.string(),
  content: z.array(InnerBlockSchema),
});

const ExampleBlockSchema = baseBlock.extend({
  type: z.literal("example"),
  title: z.string().optional(),
  content: z.array(InnerBlockSchema),
});

const SolutionBlockSchema = baseBlock.extend({
  type: z.literal("solution"),
  content: z.array(InnerBlockSchema),
});

const PracticeQuestionBlockSchema = baseBlock.extend({
  type: z.literal("practice_question"),
  difficulty: z.enum(["easy", "medium", "hard"]),
  question: z.string(),
  answer: z.string().optional(),
  showAnswer: z.boolean().optional(),
});

const CheckAnswerBlockSchema = baseBlock.extend({
  type: z.literal("check_answer"),
  question: z.string(),
  studentAnswer: z.string(),
  isCorrect: z.boolean().optional(),
  feedback: z.string(),
  correctSolution: z.array(InnerBlockSchema).optional(),
});

// ── Full notebook block union ─────────────────────────────────

export const NotebookBlockSchema = z.union([
  HeadingBlockSchema,
  SubheadingBlockSchema,
  ParagraphBlockSchema,
  BulletListBlockSchema,
  NumberedListBlockSchema,
  MathBlockSchema,
  StepBlockSchema,
  DefinitionBlockSchema,
  FormulaBlockSchema,
  ExampleBlockSchema,
  TableBlockSchema,
  DiagramBlockSchema,
  GraphBlockSchema,
  FlowchartBlockSchema,
  CodeBlockSchema,
  CalloutBlockSchema,
  KeyTakeawayBlockSchema,
  FinalAnswerBlockSchema,
  WarningBlockSchema,
  ComparisonBlockSchema,
  TimelineBlockSchema,
  CitationBlockSchema,
  GivenBlockSchema,
  ToFindBlockSchema,
  SolutionBlockSchema,
  ChemicalEquationBlockSchema,
  PracticeQuestionBlockSchema,
  CheckAnswerBlockSchema,
]);

// ── AI Response Schema ───────────────────────────────────────

export const AIResponseSchema = z.object({
  subject: z.enum([
    "mathematics",
    "physics",
    "chemistry",
    "biology",
    "computer_science",
    "economics",
    "history",
    "general",
  ]),
  title: z.string(),
  answerMode: z.enum([
    "detailed",
    "short",
    "5_mark",
    "1_mark",
    "concept",
    "step_by_step",
    "exam",
  ]),
  blocks: z.array(NotebookBlockSchema),
});

export type ValidatedAIResponse = z.infer<typeof AIResponseSchema>;
