"use client";

import { NotebookPage } from "@/types/notebook";
import { getSubjectInfo, SUBJECTS } from "@/lib/subjects";
import {
  Home, BookOpen, Camera, FileText, Star, Calendar,
  Plus, ChevronDown, ChevronRight, Clock, Trash2,
} from "lucide-react";
import { useState } from "react";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { formatDistanceToNow } from "date-fns";

interface SidebarProps {
  pages: NotebookPage[];
  currentPageId?: string | null;
  activeView: string;
  onViewChange: (view: string) => void;
  onNewPage: () => void;
  onSelectPage: (page: NotebookPage) => void;
  onDeletePage?: (pageId: string) => void;
  onSubjectSelect?: (subjectId: string) => void;
}

const NAV_ITEMS = [
  { id: "home", label: "Home", icon: Home },
  { id: "notebook", label: "My Notebook", icon: BookOpen },
  { id: "ask-image", label: "Ask with Image", icon: Camera },
  { id: "notes", label: "Syllabus & Notes", icon: FileText },
  { id: "flashcards", label: "Flashcards", icon: Star },
  { id: "planner", label: "Study Planner", icon: Calendar },
];

export function Sidebar({
  pages, currentPageId, activeView, onViewChange,
  onNewPage, onSelectPage, onDeletePage, onSubjectSelect,
}: SidebarProps) {
  const [subjectsExpanded, setSubjectsExpanded] = useState(true);
  const [recentExpanded, setRecentExpanded] = useState(true);

  const recentPages = pages.slice(0, 8);

  return (
    <aside
      className="sidebar"
      aria-label="Navigation sidebar"
    >
      {/* New Page Button */}
      <div className="px-3 py-3">
        <button
          onClick={onNewPage}
          className="w-full flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors font-medium text-sm px-3 py-2.5"
          aria-label="Create new page"
          id="new-page-btn"
        >
          <Plus className="w-4 h-4 flex-shrink-0" />
          New page
        </button>
      </div>

      {/* Main Nav */}
      <nav className="px-2 space-y-0.5" aria-label="Main navigation">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onViewChange(id)}
            className={`sidebar-item w-full ${activeView === id ? "active" : ""}`}
            aria-current={activeView === id ? "page" : undefined}
          >
            <Icon className="w-4 h-4 flex-shrink-0" />
            {label}
          </button>
        ))}
      </nav>

      {/* Subjects */}
        <div className="mt-4 px-2">
          <button
            className="flex items-center justify-between w-full px-2 py-1 text-xs font-semibold text-slate-500 uppercase tracking-wider hover:text-slate-300 transition-colors"
            onClick={() => setSubjectsExpanded((v) => !v)}
            aria-expanded={subjectsExpanded}
          >
            Subjects
            {subjectsExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
          </button>
          {subjectsExpanded && (
            <div className="mt-1 space-y-0.5">
              {SUBJECTS.map((subject) => (
                <button
                  key={subject.id}
                  onClick={() => {
                    onSubjectSelect?.(subject.id);
                    onViewChange(`subject-${subject.id}`);
                  }}
                  className={`sidebar-item w-full text-left ${activeView === `subject-${subject.id}` ? "active" : ""}`}
                >
                  <span className="text-base flex-shrink-0">{subject.icon}</span>
                  {subject.label}
                </button>
              ))}
            </div>
          )}
        </div>

      {/* Recent Pages */}
      {recentPages.length > 0 && (
        <div className="mt-4 px-2 flex-1">
          <button
            className="flex items-center justify-between w-full px-2 py-1 text-xs font-semibold text-slate-500 uppercase tracking-wider hover:text-slate-300 transition-colors"
            onClick={() => setRecentExpanded((v) => !v)}
            aria-expanded={recentExpanded}
          >
            <span className="flex items-center gap-1.5">
              <Clock className="w-3 h-3" />
              Recent
            </span>
            {recentExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
          </button>
          {recentExpanded && (
            <div className="mt-1 space-y-0.5">
              {recentPages.map((page) => {
                const subject = getSubjectInfo(page.subject);
                return (
                  <div
                    key={page.id}
                    className={`group flex items-center gap-1 rounded-lg ${
                      currentPageId === page.id ? "bg-indigo-600/10" : ""
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectPage(page)}
                      className={`sidebar-item flex-1 w-full text-left flex-col items-start gap-0 py-2 ${
                        currentPageId === page.id ? "active" : ""
                      }`}
                      aria-current={currentPageId === page.id ? "true" : undefined}
                    >
                      <span className="text-sm font-medium truncate w-full text-slate-200 leading-tight">
                        {page.title}
                      </span>
                      <span className="text-xs text-slate-500 mt-0.5">
                        {subject.label} · {formatTimeAgo(page.updatedAt)}
                      </span>
                    </button>
                    {onDeletePage && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeletePage(page.id);
                        }}
                        className="p-1.5 mr-1 rounded opacity-0 group-hover:opacity-100 text-slate-500 hover:text-rose-400 transition-opacity"
                        aria-label={`Delete ${page.title}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Bottom */}
      <div className="studio-theme-control mt-auto p-3 border-t border-slate-800">
        <ThemeToggle />
      </div>
    </aside>
  );
}

function formatTimeAgo(dateStr: string): string {
  try {
    return formatDistanceToNow(new Date(dateStr), { addSuffix: true });
  } catch {
    return "recently";
  }
}
