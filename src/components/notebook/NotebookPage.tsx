"use client";

import { NotebookPage as NotebookPageType, NotebookBlock } from "@/types/notebook";
import { BlockRenderer } from "./BlockRenderer";
import { getSubjectInfo } from "@/lib/subjects";
import { useCallback, useRef } from "react";
import { usePaperRules } from "./usePaperRules";
import { Trash2, ChevronUp, ChevronDown, Copy, Plus, RefreshCw, CheckCircle2 } from "lucide-react";
import { checkNotebookRoots } from "@/lib/math/validate";

interface NotebookPageProps {
  page: NotebookPageType;
  onPageUpdate?: (updated: NotebookPageType) => void;
  isDemo?: boolean;
}

export function NotebookPage({ page, onPageUpdate, isDemo }: NotebookPageProps) {
  const paper = useRef<HTMLDivElement>(null);
  usePaperRules(paper);
  const subjectInfo = getSubjectInfo(page.subject);
  const mathCheck = page.subject === "mathematics" ? checkNotebookRoots(page.question, page.blocks) : null;
  const contentBlocks = page.blocks
    .map((block, index) => ({ block, index }))
    .filter(({ block, index }) => index !== 0 || !repeatsPageTitle(block, page.title));

  const handleDeleteBlock = useCallback(
    (idx: number) => {
      if (!onPageUpdate) return;
      const newBlocks = [...page.blocks];
      newBlocks.splice(idx, 1);
      onPageUpdate({ ...page, blocks: newBlocks, updatedAt: new Date().toISOString() });
    },
    [page, onPageUpdate]
  );

  const handleDuplicateBlock = useCallback(
    (idx: number) => {
      if (!onPageUpdate) return;
      const newBlocks = [...page.blocks];
      const copy = JSON.parse(JSON.stringify(newBlocks[idx])) as NotebookBlock;
      (copy as { id?: string }).id = crypto.randomUUID();
      newBlocks.splice(idx + 1, 0, copy);
      onPageUpdate({ ...page, blocks: newBlocks, updatedAt: new Date().toISOString() });
    },
    [page, onPageUpdate]
  );

  const handleUpdateBlock = useCallback(
    (idx: number, updated: NotebookBlock) => {
      if (!onPageUpdate) return;
      const newBlocks = [...page.blocks];
      newBlocks[idx] = updated;
      onPageUpdate({ ...page, blocks: newBlocks, updatedAt: new Date().toISOString() });
    },
    [page, onPageUpdate]
  );

  const handleMoveBlock = useCallback(
    (idx: number, direction: "up" | "down") => {
      if (!onPageUpdate) return;
      const newBlocks = [...page.blocks];
      const target = direction === "up" ? idx - 1 : idx + 1;
      if (target < 0 || target >= newBlocks.length) return;
      [newBlocks[idx], newBlocks[target]] = [newBlocks[target], newBlocks[idx]];
      onPageUpdate({ ...page, blocks: newBlocks, updatedAt: new Date().toISOString() });
    },
    [page, onPageUpdate]
  );

  const handleAddNoteBlock = useCallback(() => {
    if (!onPageUpdate) return;
    const newBlock: NotebookBlock = {
      type: "paragraph",
      text: "Personal student note: click here to type notes, formulas, or reminders...",
      id: crypto.randomUUID(),
    };
    onPageUpdate({
      ...page,
      blocks: [...page.blocks, newBlock],
      updatedAt: new Date().toISOString(),
    });
  }, [page, onPageUpdate]);

  return (
    <div className="relative">
      {/* Demo badge */}
      {(isDemo || page.isDemo) && (
        <div className="absolute -top-3 right-4 z-10 flex items-center gap-1.5 bg-amber-500 text-white text-xs font-semibold px-3 py-1 rounded-full shadow-md no-print">
          <span className="animate-pulse">●</span>
          Demo Mode
        </div>
      )}

      {/* Paper */}
      <div ref={paper} className="notebook-paper relative" id="notebook-export-root" data-paper-alignment>
        {/* Spiral binding decoration */}
        <div className="notebook-spiral" aria-hidden="true" />

        <header className="studio-note-heading">
          <div className="studio-folio"><span>{subjectInfo.label}</span><span>{formatAnswerMode(page.answerMode)}</span></div>
          <h1>{page.title}</h1>
          <p className="studio-question" data-paper-line><span>Question</span> {page.question}</p>
        </header>

        {mathCheck?.matches && (
          <div className="mb-4 flex items-center gap-2 text-xs text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2 no-print">
            <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" />
            <span>Final numeric roots checked against the equation.</span>
          </div>
        )}

        {/* Blocks */}
        <div className="nx-note-content space-y-0.5">
          {contentBlocks.map(({ block, index: idx }) => (
            <div
              key={getBlockId(block, idx)}
              className="studio-note-block relative group block-appear"
            >
              {/* Block contextual controls */}
              {onPageUpdate && (
                <div className="studio-block-tools no-print">
                  <button
                    className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                    onClick={() => handleMoveBlock(idx, "up")}
                    title="Move up"
                    aria-label="Move block up"
                  >
                    <ChevronUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                    onClick={() => handleMoveBlock(idx, "down")}
                    title="Move down"
                    aria-label="Move block down"
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                    onClick={() => handleDuplicateBlock(idx)}
                    title="Duplicate block"
                    aria-label="Duplicate block"
                  >
                    <Copy className="w-3 h-3" />
                  </button>
                  <button
                    className="p-1 rounded text-rose-400 hover:text-rose-600 hover:bg-rose-50"
                    onClick={() => handleDeleteBlock(idx)}
                    title="Delete block"
                    aria-label="Delete block"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              )}

              <BlockRenderer
                block={block}
                onBlockChange={onPageUpdate ? (b) => handleUpdateBlock(idx, b) : undefined}
              />
            </div>
          ))}
        </div>

        {/* Add Note Button */}
        {onPageUpdate && contentBlocks.length > 0 && (
          <div className="pt-6 border-t border-dashed border-slate-200 mt-6 no-print flex justify-center">
            <button
              onClick={handleAddNoteBlock}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 hover:border-indigo-400 text-xs font-semibold text-slate-600 hover:text-indigo-600 transition-colors bg-white/70 shadow-sm"
              aria-label="Add note block to notebook"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Personal Note
            </button>
          </div>
        )}

        {/* Empty state */}
        {contentBlocks.length === 0 && (
          <div className="text-center py-16 text-slate-400">
            <RefreshCw className="w-8 h-8 mx-auto mb-3 opacity-30" />
            <p className="text-sm">This page has no content yet.</p>
          </div>
        )}
        <div className="paper-spare-space" aria-hidden="true" />
      </div>
    </div>
  );
}

function getBlockId(block: NotebookBlock, idx: number): string {
  return (block as { id?: string }).id ?? `block-${idx}`;
}

function repeatsPageTitle(block: NotebookBlock, title: string): boolean {
  if (block.type !== "heading") return false;
  const titleWords = new Set(title.toLowerCase().replace(/[^a-z0-9]+/g, " ").split(/\s+/));
  const headingWords = block.text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 1);

  return headingWords.length > 0 && headingWords.every((word) => titleWords.has(word));
}

function formatAnswerMode(mode: string): string {
  const map: Record<string, string> = {
    detailed: "Detailed Solution",
    short: "Short Answer",
    "5_mark": "5-Mark Answer",
    "1_mark": "1-Mark Answer",
    concept: "Concept Explanation",
    step_by_step: "Step-by-Step",
    exam: "Exam Format",
  };
  return map[mode] ?? mode;
}
