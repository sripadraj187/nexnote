// ============================================================
// NoteAI — Seed sample notebook pages (first visit)
// ============================================================

import { getDemoResponse } from "@/lib/ai/demo";
import { NotebookPage } from "@/types/notebook";

const SEED_QUESTIONS = [
  {
    question: "Solve the quadratic equation x² − 5x + 6 = 0 step by step.",
    subject: "mathematics" as const,
    mode: "detailed" as const,
  },
  {
    question: "Explain Kirchhoff's Current and Voltage Laws with a circuit example.",
    subject: "physics" as const,
    mode: "detailed" as const,
  },
  {
    question: "Explain the process of photosynthesis with a labelled diagram.",
    subject: "biology" as const,
    mode: "concept" as const,
  },
  {
    question: "Explain binary search with Python code and time complexity.",
    subject: "computer_science" as const,
    mode: "detailed" as const,
  },
];

export function createSeedPages(): NotebookPage[] {
  const now = Date.now();
  return SEED_QUESTIONS.map((seed, i) => {
    const response = getDemoResponse({
      question: seed.question,
      subject: seed.subject,
      answerMode: seed.mode,
    });
    return {
      id: `seed-${seed.subject}`,
      title: response.title,
      subject: response.subject,
      question: seed.question,
      blocks: response.blocks,
      answerMode: seed.mode,
      isDemo: true,
      createdAt: new Date(now - i * 86400000).toISOString(),
      updatedAt: new Date(now - i * 86400000).toISOString(),
    };
  });
}
