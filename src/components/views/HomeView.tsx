"use client";

import { NotebookPage } from "@/types/notebook";
import { getSubjectInfo } from "@/lib/subjects";
import { ArrowRight, Clock, Sparkles, BookOpen, Compass, Flame } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { TiltCard } from "@/components/effects/TiltCard";

interface HomeViewProps {
  onDemoClick: (question: string) => void;
  pages: NotebookPage[];
  onSelectPage: (page: NotebookPage) => void;
}

const DEMO_PROMPTS = [
  { emoji: "∑", subject: "Mathematics", color: "#6366f1", q: "Solve the quadratic equation x² − 5x + 6 = 0 step by step." },
  { emoji: "⚡", subject: "Physics", color: "#f59e0b", q: "Explain Kirchhoff's Current and Voltage Laws with a circuit example." },
  { emoji: "🧬", subject: "Biology", color: "#22c55e", q: "Explain the process of photosynthesis with a labelled diagram." },
  { emoji: "</>", subject: "CS", color: "#3b82f6", q: "Explain binary search with Python code and time complexity." },
  { emoji: "⚗", subject: "Chemistry", color: "#10b981", q: "Explain the reaction between H₂SO₄ and NaOH with a balanced equation." },
  { emoji: "📜", subject: "History", color: "#8b5cf6", q: "What were the main causes and effects of the French Revolution?" },
];

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function HomeView({ onDemoClick, pages, onSelectPage }: HomeViewProps) {
  const recentPages = pages.slice(0, 6);
  const greeting = getGreeting();

  return (
    <div className="flex-1 overflow-y-auto px-4 py-8">
      <div className="max-w-3xl mx-auto space-y-10">

        {/* Hero Banner */}
        <header className="studio-home-heading relative p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-slate-900/90 via-indigo-950/40 to-slate-900/90 border border-slate-700/60 shadow-xl overflow-hidden">
          <div
            className="absolute top-0 right-0 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"
            aria-hidden="true"
          />
          <div className="relative z-10 flex items-start justify-between">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold mb-3">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{greeting}, Student</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight leading-tight">
                Your study desk.
              </h1>
              <p className="text-slate-400 text-sm mt-2 max-w-lg leading-relaxed">
                Enter any question above to generate an intelligent, permanent notebook page with step-by-step working, diagrams, and revision notes.
              </p>
            </div>
            <div className="hidden sm:flex flex-col items-end gap-1 text-right text-xs text-slate-400">
              <span className="flex items-center gap-1 text-emerald-400 font-semibold">
                <Flame className="w-3.5 h-3.5" /> {pages.length} Notes saved
              </span>
              <span>All changes synced</span>
            </div>
          </div>
        </header>

        {/* Try a demo question */}
        <div>
          <div className="flex items-center justify-between mb-3.5">
            <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-indigo-400" />
              Try a demo question
            </h2>
            <span className="text-xs text-slate-500">Click to load instantly</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {DEMO_PROMPTS.map((d, i) => (
              <TiltCard key={i} maxTilt={6} scale={1.015}>
                <button
                  type="button"
                  onClick={() => onDemoClick(d.q)}
                  className="w-full text-left p-4 rounded-xl bg-slate-800/90 border border-slate-700 hover:border-indigo-500/50 hover:bg-slate-800 transition-all group flex flex-col justify-between h-full"
                  aria-label={`Try: ${d.subject}`}
                >
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-base">{d.emoji}</span>
                      <span
                        className="text-xs font-semibold uppercase tracking-wide"
                        style={{ color: d.color }}
                      >
                        {d.subject}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 ml-auto text-slate-600 group-hover:text-indigo-400 group-hover:translate-x-1 transition-all" />
                    </div>
                    <p className="text-sm text-slate-200 leading-relaxed font-medium line-clamp-2">
                      {d.q}
                    </p>
                  </div>
                  <span className="text-[11px] text-slate-500 mt-3 flex items-center gap-1">
                    <span>Worked derivation &amp; notes</span>
                  </span>
                </button>
              </TiltCard>
            ))}
          </div>
        </div>

        {/* Recent pages */}
        {recentPages.length > 0 && (
          <div>
            <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3.5 flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-indigo-400" />
              Recent Notebook Pages ({recentPages.length})
            </h2>
            <div className="space-y-2">
              {recentPages.map((page) => {
                const subjectInfo = getSubjectInfo(page.subject);
                return (
                  <button
                    key={page.id}
                    onClick={() => onSelectPage(page)}
                    className="w-full text-left p-3.5 rounded-xl bg-slate-800/90 border border-slate-700 hover:border-slate-500 hover:bg-slate-800 transition-all flex items-center gap-3.5 group"
                  >
                    <div
                      className="w-9 h-9 rounded-lg flex items-center justify-center text-sm flex-shrink-0 transition-transform group-hover:scale-105"
                      style={{ background: `${subjectInfo.color}25` }}
                    >
                      {subjectInfo.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-200 truncate group-hover:text-white transition-colors">
                        {page.title}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {subjectInfo.label} · {formatTimeAgo(page.updatedAt)}
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-indigo-400 group-hover:translate-x-1 transition-all flex-shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

function formatTimeAgo(dateStr: string): string {
  try { return formatDistanceToNow(new Date(dateStr), { addSuffix: true }); }
  catch { return "recently"; }
}
