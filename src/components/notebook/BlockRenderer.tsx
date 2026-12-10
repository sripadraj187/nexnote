"use client";

import { useState } from "react";
import { NotebookBlock, PracticeQuestionBlock } from "@/types/notebook";
import { MathBlock } from "./MathBlock";
import { CodeBlock } from "./CodeBlock";
import { TableBlock } from "./TableBlock";
import { CalloutBlock } from "./CalloutBlock";
import { FinalAnswerBlock } from "./FinalAnswerBlock";
import { DiagramBlock } from "./DiagramBlock";
import { GraphBlock } from "./GraphBlock";
import { Key, BookOpen, AlertCircle, ChevronRight, Beaker, Eye, EyeOff } from "lucide-react";

interface BlockRendererProps {
  block: NotebookBlock;
  className?: string;
  onBlockChange?: (block: NotebookBlock) => void;
}

export function BlockRenderer({ block, className = "", onBlockChange }: BlockRendererProps) {
  const wrapClass = `block-appear ${className}`;

  switch (block.type) {
    // ── Text Blocks ────────────────────────────────────────
    case "heading":
      return (
        <EditableText
          as="h2"
          className={`nb-heading ${wrapClass}`}
          value={block.text}
          onChange={(text) => onBlockChange?.({ ...block, text })}
        />
      );

    case "subheading":
      return (
        <EditableText
          as="h3"
          className={`nb-subheading ${wrapClass}`}
          value={block.text}
          onChange={(text) => onBlockChange?.({ ...block, text })}
        />
      );

    case "paragraph":
      return (
        <EditableText
          as="p"
          className={`nb-paragraph ${wrapClass}`}
          value={block.text}
          onChange={(text) => onBlockChange?.({ ...block, text })}
        />
      );

    case "bullet_list":
      return (
        <ul className={`nb-list list-disc ${wrapClass}`}>
          {block.items.map((item, i) => (
            <li key={i} data-paper-line>{item}</li>
          ))}
        </ul>
      );

    case "numbered_list":
      return (
        <ol className={`nb-list list-decimal ${wrapClass}`}>
          {block.items.map((item, i) => (
            <li key={i} data-paper-line>{item}</li>
          ))}
        </ol>
      );

    // ── Math Blocks ────────────────────────────────────────
    case "math":
    case "equation":
      return <MathBlock block={block} className={wrapClass} />;

    // ── Definition ─────────────────────────────────────────
    case "definition":
      return (
        <div className={`my-3 flex gap-3 ${wrapClass}`}>
          <BookOpen className="w-4 h-4 text-indigo-400 flex-shrink-0 mt-1" />
          <div>
            <span className="font-semibold text-indigo-700 text-sm">{block.term}: </span>
            <span className="text-sm text-slate-600 leading-relaxed">{block.definition}</span>
          </div>
        </div>
      );

    // ── Formula ────────────────────────────────────────────
    case "formula":
      return (
        <div className={`my-3 bg-indigo-50 border border-indigo-200 rounded-lg p-3 ${wrapClass}`}>
          <p className="text-xs font-semibold text-indigo-500 uppercase tracking-wide mb-1">
            {block.name}
          </p>
          <MathBlock block={{ type: "math", latex: block.latex, display: true }} />
          {block.description && (
            <p className="text-xs text-slate-500 mt-1">{block.description}</p>
          )}
        </div>
      );

    // ── Step ───────────────────────────────────────────────
    case "step":
      return (
        <div className={`step-block ${wrapClass}`}>
          <div className="flex items-center gap-2 mb-2">
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-indigo-600 text-white text-xs font-bold flex-shrink-0">
              {block.number}
            </span>
            <span className="font-semibold text-sm text-indigo-800">{block.title}</span>
          </div>
          <div className="pl-7">
            {block.content.map((innerBlock, i) => (
              <BlockRenderer key={i} block={innerBlock} />
            ))}
          </div>
        </div>
      );

    // ── Example ────────────────────────────────────────────
    case "example":
      return (
        <div className={`my-3 bg-amber-50 border border-amber-200 rounded-lg p-4 ${wrapClass}`}>
          <p className="text-xs font-semibold text-amber-600 uppercase tracking-wide mb-2">
            {block.title || "Example"}
          </p>
          {block.content.map((innerBlock, i) => (
            <BlockRenderer key={i} block={innerBlock} />
          ))}
        </div>
      );

    // ── Solution ───────────────────────────────────────────
    case "solution":
      return (
        <div className={`my-2 ${wrapClass}`}>
          {block.content.map((innerBlock, i) => (
            <BlockRenderer key={i} block={innerBlock} />
          ))}
        </div>
      );

    // ── Given / To Find ────────────────────────────────────
    case "given":
      return (
        <div className={`my-3 ${wrapClass}`}>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Given</p>
          <div className="flex flex-wrap gap-x-6 gap-y-1">
            {block.variables.map((v, i) => (
              <span key={i} className="text-sm text-slate-700 font-mono">
                <span className="font-semibold text-indigo-700">{v.symbol}</span>
                {" = "}{v.value}
                {v.unit ? ` ${v.unit}` : ""}
              </span>
            ))}
          </div>
        </div>
      );

    case "to_find":
      return (
        <div className={`my-3 ${wrapClass}`}>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">To Find</p>
          <div className="flex flex-wrap gap-3">
            {block.variables.map((v, i) => (
              <span key={i} className="text-sm text-indigo-700 font-semibold">{v}</span>
            ))}
          </div>
        </div>
      );

    // ── Chemical Equation ──────────────────────────────────
    case "chemical_equation":
      return (
        <div className={`my-3 bg-green-50 border border-green-200 rounded-lg p-3 flex items-center gap-3 flex-wrap ${wrapClass}`}>
          <Beaker className="w-4 h-4 text-green-600 flex-shrink-0" />
          <span className="text-sm font-mono text-slate-700">{block.reactants}</span>
          <span className="text-green-600 font-bold">
            {block.conditions ? (
              <span className="flex flex-col items-center text-xs">
                <span className="text-green-700">{block.conditions}</span>
                <span className="text-lg">→</span>
              </span>
            ) : "→"}
          </span>
          <span className="text-sm font-mono text-slate-700">{block.products}</span>
          {block.isBalanced && (
            <span className="text-xs text-green-600 bg-green-100 px-2 py-0.5 rounded-full ml-auto">
              ✓ Balanced
            </span>
          )}
        </div>
      );

    // ── Table ──────────────────────────────────────────────
    case "table":
      return <TableBlock block={block} />;

    // ── Code ───────────────────────────────────────────────
    case "code":
      return <CodeBlock block={block} />;

    // ── Callout ────────────────────────────────────────────
    case "callout":
      return <CalloutBlock block={block} />;

    // ── Key Takeaway ───────────────────────────────────────
    case "key_takeaway":
      return (
        <div className={`my-4 bg-yellow-50 border border-yellow-200 rounded-lg p-4 ${wrapClass}`}>
          <div className="flex items-center gap-2 mb-2">
            <Key className="w-4 h-4 text-yellow-600" />
            <span className="text-xs font-semibold text-yellow-700 uppercase tracking-wide">Key Takeaways</span>
          </div>
          <ul className="space-y-1">
            {block.points.map((point, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                <ChevronRight className="w-3 h-3 text-yellow-500 flex-shrink-0 mt-1" />
                {point}
              </li>
            ))}
          </ul>
        </div>
      );

    // ── Final Answer ───────────────────────────────────────
    case "final_answer":
      return <FinalAnswerBlock block={block} />;

    // ── Warning ────────────────────────────────────────────
    case "warning":
      return (
        <div className={`my-2 flex gap-2 text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-3 ${wrapClass}`}>
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <p className="text-sm">{block.text}</p>
        </div>
      );

    // ── Comparison ─────────────────────────────────────────
    case "comparison":
      return (
        <div className={`my-4 ${wrapClass}`}>
          {block.title && (
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">{block.title}</p>
          )}
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr>
                  <th className="px-4 py-2 bg-slate-100 text-slate-600 text-left font-semibold text-xs uppercase tracking-wide border-b border-slate-200">Aspect</th>
                  <th className="px-4 py-2 bg-indigo-50 text-indigo-700 text-left font-semibold text-xs uppercase tracking-wide border-b border-slate-200">{block.leftLabel}</th>
                  <th className="px-4 py-2 bg-purple-50 text-purple-700 text-left font-semibold text-xs uppercase tracking-wide border-b border-slate-200">{block.rightLabel}</th>
                </tr>
              </thead>
              <tbody>
                {block.points.map((point, i) => (
                  <tr key={i} className={i % 2 === 0 ? "bg-white" : "bg-slate-50"}>
                    <td className="px-4 py-2.5 font-medium text-slate-700 border-b border-slate-100">{point.aspect}</td>
                    <td className="px-4 py-2.5 text-indigo-700 border-b border-slate-100">{point.left}</td>
                    <td className="px-4 py-2.5 text-purple-700 border-b border-slate-100">{point.right}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );

    // ── Timeline ───────────────────────────────────────────
    case "timeline":
      return (
        <div className={`my-4 ${wrapClass}`}>
          {block.title && (
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">{block.title}</p>
          )}
          <div className="space-y-4">
            {block.events.map((event, i) => (
              <div key={i} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
                    {i + 1}
                  </div>
                  {i < block.events.length - 1 && (
                    <div className="w-0.5 h-full bg-indigo-200 mt-1" />
                  )}
                </div>
                <div className="pb-4">
                  <span className="text-xs font-mono text-indigo-500">{event.date}</span>
                  <p className="font-semibold text-sm text-slate-800">{event.title}</p>
                  {event.description && (
                    <p className="text-sm text-slate-500 mt-0.5">{event.description}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      );

    // ── Diagram ────────────────────────────────────────────
    case "diagram":
      return <DiagramBlock block={block} />;

    case "graph":
      return <GraphBlock block={block} className={wrapClass} />;

    // ── Flowchart ──────────────────────────────────────────
    case "flowchart":
      return (
        <div className={`my-4 bg-slate-50 rounded-lg p-4 border border-slate-200 ${wrapClass}`}>
          {block.title && (
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3 text-center">{block.title}</p>
          )}
          <FlowchartRenderer mermaidCode={block.mermaidCode} />
        </div>
      );

    // ── Citation ───────────────────────────────────────────
    case "citation":
      return (
        <blockquote className={`my-2 pl-4 border-l-2 border-slate-300 italic text-sm text-slate-500 ${wrapClass}`}>
          {block.text}
          {block.source && (
            <footer className="text-xs text-slate-400 mt-0.5 not-italic">— {block.source}</footer>
          )}
        </blockquote>
      );

    // ── Practice Question ──────────────────────────────────
    case "practice_question":
      return <InteractivePracticeQuestion block={block} className={wrapClass} />;

    case "check_answer":
      return (
        <div className={`my-3 rounded-lg overflow-hidden border ${block.isCorrect ? "border-green-300" : "border-red-300"} ${wrapClass}`}>
          <div className={`px-4 py-2 text-sm font-semibold flex items-center justify-between ${block.isCorrect ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
            <span>{block.isCorrect ? "✓ Correct!" : "✗ Needs Correction"}</span>
            <span className="text-xs font-normal opacity-75">Check My Answer</span>
          </div>
          <div className="p-4 bg-white">
            {block.studentAnswer && (
              <div className="mb-3 p-2.5 bg-slate-50 rounded border border-slate-200 text-xs">
                <span className="text-slate-500 font-semibold">Your Answer: </span>
                <span className="font-mono text-slate-700 font-medium">{block.studentAnswer}</span>
              </div>
            )}
            <p className="text-sm text-slate-700 mb-2 leading-relaxed">{block.feedback}</p>
            {block.correctSolution && block.correctSolution.length > 0 && (
              <div className="mt-3 pt-3 border-t border-slate-200">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Correct Solution:</p>
                {block.correctSolution.map((innerBlock, i) => (
                  <BlockRenderer key={i} block={innerBlock} />
                ))}
              </div>
            )}
          </div>
        </div>
      );

    default:
      return null;
  }
}

// Simple text-based flowchart renderer (Mermaid would need SSR handling)
function EditableText({
  as: Tag,
  value,
  onChange,
  className,
}: {
  as: "h2" | "h3" | "p";
  value: string;
  onChange?: (value: string) => void;
  className?: string;
}) {
  if (!onChange) {
    return <Tag className={className} data-paper-line={Tag === "p" ? "" : undefined}>{value}</Tag>;
  }
  return (
    <Tag
      className={`${className} outline-none focus:ring-2 focus:ring-indigo-300/50 rounded px-0.5 -mx-0.5`}
      data-paper-line={Tag === "p" ? "" : undefined}
      contentEditable
      suppressContentEditableWarning
      onBlur={(e) => {
        const next = e.currentTarget.textContent ?? "";
        if (next !== value) onChange(next);
      }}
    >
      {value}
    </Tag>
  );
}

function FlowchartRenderer({ mermaidCode }: { mermaidCode: string }) {
  // Parse simple flowchart from mermaid-like syntax
  const lines = mermaidCode
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("graph"));

  return (
    <div className="flex flex-col items-center gap-1">
      {lines.map((line, i) => {
        // Arrow lines
        if (line === "-->" || line.trim() === "") return null;

        // Extract node label
        const labelMatch = line.match(/\[([^\]]+)\]/) || line.match(/\(([^)]+)\)/);
        const label = labelMatch ? labelMatch[1] : line.replace(/[A-Z]\s*-->\s*[A-Z]/g, "").trim();

        if (!label || label.length < 2) return null;

        const isArrow = line.includes("-->");
        if (isArrow && !labelMatch) {
          return (
            <div key={i} className="text-indigo-400 text-lg">↓</div>
          );
        }

        return (
          <div key={i} className="w-full max-w-xs">
            <div className="bg-white border border-indigo-200 rounded-lg px-4 py-2 text-center text-sm text-slate-700 shadow-sm">
              {label.replace(/\\n/g, " — ")}
            </div>
            {i < lines.length - 1 && (
              <div className="flex justify-center my-1 text-indigo-400">↓</div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function InteractivePracticeQuestion({
  block,
  className = "",
}: {
  block: PracticeQuestionBlock;
  className?: string;
}) {
  const [showAnswer, setShowAnswer] = useState(block.showAnswer ?? false);

  return (
    <div className={`my-3 border border-slate-200 rounded-lg overflow-hidden ${className}`}>
      <div className="flex items-center justify-between px-4 py-2 bg-slate-50 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
            Practice Question
          </span>
          <span
            className={`text-xs px-2 py-0.5 rounded-full font-medium ${
              block.difficulty === "easy"
                ? "bg-green-100 text-green-700"
                : block.difficulty === "medium"
                ? "bg-amber-100 text-amber-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {block.difficulty}
          </span>
        </div>
        {block.answer && (
          <button
            type="button"
            onClick={() => setShowAnswer((v) => !v)}
            className="flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors"
            aria-label={showAnswer ? "Hide practice question answer" : "Reveal practice question answer"}
          >
            {showAnswer ? (
              <>
                <EyeOff className="w-3.5 h-3.5" />
                Hide Answer
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5" />
                Reveal Answer
              </>
            )}
          </button>
        )}
      </div>
      <div className="p-4 bg-white">
        <p className="text-sm text-slate-800 leading-relaxed font-medium">{block.question}</p>
        {showAnswer && block.answer && (
          <div className="mt-3 pt-3 border-t border-slate-200 animate-fade-in">
            <p className="text-xs font-semibold text-green-600 mb-1">Answer &amp; Explanation:</p>
            <p className="text-sm text-slate-700 leading-relaxed">{block.answer}</p>
          </div>
        )}
      </div>
    </div>
  );
}

