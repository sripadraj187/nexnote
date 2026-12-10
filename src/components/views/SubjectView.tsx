"use client";

import { Subject } from "@/types/notebook";
import { getSubjectInfo } from "@/lib/subjects";
import { ArrowRight, Sparkles } from "lucide-react";

interface SubjectViewProps {
  subject: Subject;
  onAsk: (question: string) => void;
}

const SUBJECT_PROMPTS: Partial<Record<Subject, string[]>> = {
  mathematics: [
    "Solve x² − 5x + 6 = 0 step by step.",
    "Find the derivative of f(x) = 3x² + 2x.",
    "Explain the quadratic formula with an example.",
  ],
  physics: [
    "Explain Kirchhoff's Laws with a circuit diagram.",
    "A 5 kg block is pushed with 20 N. Find acceleration.",
    "State Newton's three laws of motion.",
  ],
  biology: [
    "Explain photosynthesis with a labelled diagram.",
    "Describe the structure and function of the mitochondria.",
    "Outline the stages of mitosis.",
  ],
  computer_science: [
    "Explain binary search with code and complexity.",
    "Compare arrays and linked lists.",
    "Explain Big-O notation with examples.",
  ],
  chemistry: [
    "Balance the reaction: H₂SO₄ + NaOH → Na₂SO₄ + H₂O",
    "Explain ionic vs covalent bonding.",
    "Describe the structure of benzene.",
  ],
  economics: [
    "Explain supply and demand with a graph.",
    "Define elasticity of demand.",
    "Compare fiscal and monetary policy.",
  ],
  history: [
    "Outline causes and effects of the French Revolution.",
    "Explain the causes of World War I.",
    "Describe the Industrial Revolution's impact.",
  ],
  general: ["Explain this topic in notebook format with key takeaways."],
};

export function SubjectView({ subject, onAsk }: SubjectViewProps) {
  const info = getSubjectInfo(subject);
  const prompts = SUBJECT_PROMPTS[subject] ?? SUBJECT_PROMPTS.general ?? [];

  return (
    <div className="flex-1 overflow-y-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
            style={{ background: `${info.color}22` }}
          >
            {info.icon}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-100">{info.label}</h1>
            <p className="text-sm text-slate-500">Pick a starter question or ask in the prompt bar</p>
          </div>
        </div>

        <div className="space-y-3">
          {prompts.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => onAsk(q)}
              className="w-full text-left p-4 rounded-xl bg-slate-800 border border-slate-700 hover:border-indigo-500/50 transition-all group"
            >
              <div className="flex items-start gap-3">
                <Sparkles className="w-4 h-4 text-indigo-400 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-slate-300 flex-1 leading-relaxed">{q}</p>
                <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-indigo-400 flex-shrink-0" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
