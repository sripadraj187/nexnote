"use client";

import { useEffect, useRef } from "react";
import { MathBlock as MathBlockType } from "@/types/notebook";

interface MathBlockProps {
  block: MathBlockType;
  className?: string;
}

export function MathBlock({ block, className = "" }: MathBlockProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;

    const renderKaTeX = async () => {
      try {
        const katex = await import("katex");
        await import("katex/dist/katex.min.css");

        if (ref.current) {
          katex.default.render(block.latex, ref.current, {
            throwOnError: false,
            displayMode: block.display !== false,
            output: "html",
            trust: false,
            strict: false,
          });
        }
      } catch (err) {
        console.error("KaTeX render error:", err);
        if (ref.current) {
          ref.current.textContent = block.latex;
        }
      }
    };

    renderKaTeX();
  }, [block.latex, block.display]);

  return (
    <div className={`my-3 ${className}`}>
      {block.label && (
        <div className="text-xs text-indigo-400 font-mono mb-1 text-right">
          ({block.label})
        </div>
      )}
      <div
        ref={ref}
        className={
          block.display !== false
            ? "overflow-x-auto py-1"
            : "inline"
        }
        aria-label={`Math equation: ${block.latex}`}
      />
    </div>
  );
}
