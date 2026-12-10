"use client";

import { ArrowUpRight, Atom, Braces, Leaf, Sigma, PenLine } from "lucide-react";

const examples = [
  { icon: Sigma, subject: "Mathematics", title: "Factor a quadratic", question: "Solve the quadratic equation x² − 5x + 6 = 0 step by step." },
  { icon: Atom, subject: "Physics", title: "Trace a circuit", question: "Explain Kirchhoff's Current and Voltage Laws with examples." },
  { icon: Leaf, subject: "Biology", title: "Follow photosynthesis", question: "Explain the process of photosynthesis with a labelled diagram." },
  { icon: Braces, subject: "Computer Science", title: "Walk through binary search", question: "Explain binary search with code and time complexity analysis." },
];

export function EmptyState({ onDemoClick }: { onDemoClick: (question: string) => void }) {
  return (
    <div className="notebook-paper studio-empty" data-paper-alignment>
      <div className="notebook-spiral" aria-hidden="true" />
      <div className="studio-welcome">
        <h1>A fresh <em>page.</em></h1>
        <p>Start with a question, a formula, or a photo of an exercise.</p>
        <button type="button" onClick={() => document.getElementById("question-input")?.focus()}>
          <PenLine size={16} aria-hidden="true" />
          Write a question
        </button>
      </div>

      <h2 className="studio-caption">Sample notes</h2>
      <div className="studio-examples">
        {examples.map(({ icon: Icon, subject, title, question }) => (
          <button key={subject} type="button" onClick={() => onDemoClick(question)} aria-label={`Try demo: ${subject}`}>
            <Icon size={17} aria-hidden="true" />
            <span><small>{subject}</small><strong>{title}</strong></span>
            <ArrowUpRight size={14} aria-hidden="true" />
          </button>
        ))}
      </div>
      <div className="paper-spare-space" aria-hidden="true" />
    </div>
  );
}
