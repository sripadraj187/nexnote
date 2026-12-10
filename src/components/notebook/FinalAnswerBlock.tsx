"use client";

import { FinalAnswerBlock as FinalAnswerBlockType } from "@/types/notebook";
import { MathBlock } from "./MathBlock";
import { CheckCircle } from "lucide-react";

interface FinalAnswerBlockProps {
  block: FinalAnswerBlockType;
}

export function FinalAnswerBlock({ block }: FinalAnswerBlockProps) {
  return (
    <div className="final-answer-block my-5">
      <div className="flex items-center justify-center gap-2 mb-3">
        <CheckCircle className="w-4 h-4 text-indigo-500" />
        <span className="text-xs font-semibold text-indigo-500 uppercase tracking-widest">
          Final Answer
        </span>
        {block.estimatedMarks && (
          <span className="ml-2 text-xs text-indigo-400 bg-indigo-50 px-2 py-0.5 rounded-full font-semibold border border-indigo-200">
            {block.estimatedMarks} marks
          </span>
        )}
      </div>
      {block.latex ? (
        <MathBlock
          block={{ type: "math", latex: block.latex, display: true }}
          className="text-center"
        />
      ) : block.text ? (
        <p className="text-center text-base font-semibold text-slate-800 leading-relaxed">
          {block.text}
        </p>
      ) : null}
    </div>
  );
}
