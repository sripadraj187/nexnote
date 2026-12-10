"use client";

import { AnswerMode } from "@/types/notebook";
import {
  Layers, Award, Star, BookOpen, GitCommitVertical,
  GraduationCap, BarChart2, Table, FileText, FlaskConical,
  HelpCircle, Minimize2, Maximize2, Plus, RotateCcw,
  CheckSquare, Download, Share2, Printer,
} from "lucide-react";

interface RightPanelProps {
  selectedMode: AnswerMode;
  onModeChange: (mode: AnswerMode) => void;
  onFollowUp: (action: string) => void;
  onSave: () => void;
  onExportPDF: () => void;
  onExportImage?: () => void;
  onPrint: () => void;
  hasPage: boolean;
  canExport: boolean;
  isSaved: boolean;
}

const ANSWER_MODES: { value: AnswerMode; label: string; icon: typeof Layers; description: string }[] = [
  { value: "detailed", label: "Detailed", icon: Layers, description: "Full explanation with all steps" },
  { value: "short", label: "Short", icon: Minimize2, description: "Concise, core answer only" },
  { value: "5_mark", label: "5-Mark", icon: Award, description: "Structured exam answer" },
  { value: "1_mark", label: "1-Mark", icon: Star, description: "One precise sentence" },
  { value: "concept", label: "Concept", icon: BookOpen, description: "Deep conceptual explanation" },
  { value: "step_by_step", label: "Step-by-Step", icon: GitCommitVertical, description: "Numbered steps only" },
  { value: "exam", label: "Exam Format", icon: GraduationCap, description: "Model exam answer" },
];

const ADD_ACTIONS = [
  { id: "add_diagram", label: "Diagram", icon: FlaskConical },
  { id: "add_graph", label: "Graph", icon: BarChart2 },
  { id: "add_table", label: "Table", icon: Table },
  { id: "add_summary", label: "Summary", icon: FileText },
  { id: "create_flashcards", label: "Flashcards", icon: Star },
  { id: "create_practice", label: "Practice Qs", icon: HelpCircle },
];

const MODIFY_ACTIONS = [
  { id: "simplify", label: "Make Simpler", icon: Minimize2 },
  { id: "expand", label: "More Detail", icon: Maximize2 },
  { id: "another_method", label: "Another Method", icon: RotateCcw },
  { id: "give_example", label: "Add Example", icon: Plus },
  { id: "check_answer", label: "Check My Answer", icon: CheckSquare },
];

export function RightPanel({
  selectedMode, onModeChange, onFollowUp, onSave, onExportPDF, onExportImage, onPrint, hasPage, canExport, isSaved,
}: RightPanelProps) {
  return (
    <aside
      className="right-panel w-56 flex-shrink-0 bg-[#151e2d] border-l border-slate-800 flex flex-col overflow-y-auto no-print"
      aria-label="Tools panel"
    >
      {/* Answer Style */}
      <section className="p-3 border-b border-slate-800">
        <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-2 px-1">
          Answer Style
        </h2>
        <div className="space-y-0.5">
          {ANSWER_MODES.map(({ value, label, icon: Icon, description }) => (
            <button
              key={value}
              onClick={() => onModeChange(value)}
              className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-sm transition-all ${
                selectedMode === value
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-900/30"
                  : "text-slate-400 hover:text-white hover:bg-slate-800"
              }`}
              title={description}
              aria-pressed={selectedMode === value}
            >
              <Icon className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="font-medium text-xs">{label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Add */}
      <section className="p-3 border-b border-slate-800">
        <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-2 px-1">
          Add
        </h2>
        <div className="grid grid-cols-2 gap-1.5">
          {ADD_ACTIONS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => hasPage && onFollowUp(id)}
              disabled={!hasPage}
              className="flex flex-col items-center gap-1.5 p-2.5 rounded-lg bg-slate-800 hover:bg-slate-700/80 hover:translate-y-[-1px] active:translate-y-0 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:translate-y-0 text-slate-400 hover:text-white transition-all text-center border border-transparent hover:border-slate-600/50"
              aria-label={`Add ${label}`}
              id={`add-${id}`}
            >
              <Icon className="w-4 h-4 text-indigo-400" />
              <span className="text-[10px] font-medium leading-tight">{label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Modify */}
      <section className="p-3 border-b border-slate-800">
        <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-2 px-1">
          Modify
        </h2>
        <div className="space-y-0.5">
          {MODIFY_ACTIONS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => hasPage && onFollowUp(id)}
              disabled={!hasPage}
              className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              aria-label={label}
            >
              <Icon className="w-3.5 h-3.5 flex-shrink-0" />
              {label}
            </button>
          ))}
        </div>
      </section>

      {/* Actions */}
      <section className="p-3">
        <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-2 px-1">
          Actions
        </h2>
        <div className="space-y-1.5">
          <button
            onClick={onSave}
            disabled={!hasPage}
            className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
              isSaved
                ? "bg-green-800 text-green-200"
                : "bg-indigo-700 hover:bg-indigo-600 text-white"
            }`}
            id="save-btn"
            aria-label="Save notebook page"
          >
            {isSaved ? "✓ Saved" : "Save Page"}
          </button>
          <button
            onClick={onPrint}
            disabled={!canExport}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            aria-label="Print notebook page"
          >
            <Printer className="w-3.5 h-3.5" />
            Print page
          </button>
          <button
            onClick={onExportPDF}
            disabled={!canExport}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            aria-label="Export as PDF"
            title="Choose Save as PDF in your browser's print dialog"
          >
            <Download className="w-3.5 h-3.5" />
            Export PDF
          </button>
          {onExportImage && (
            <button
              onClick={onExportImage}
              disabled={!canExport}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              aria-label="Export as image"
            >
              <Download className="w-3.5 h-3.5" />
              Export Image
            </button>
          )}
          <button
            disabled
            title="Share links require cloud sync, which is not enabled for local notebooks."
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-slate-500 disabled:cursor-not-allowed"
            aria-label="Share unavailable in local-only mode"
          >
            <Share2 className="w-3.5 h-3.5" />
            Share unavailable
          </button>
        </div>
      </section>
    </aside>
  );
}
