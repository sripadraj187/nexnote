"use client";

import { NotebookPage } from "@/types/notebook";
import { useState } from "react";
import { getSubjectInfo } from "@/lib/subjects";
import { ChevronLeft, ChevronRight, Bookmark, BookmarkCheck } from "lucide-react";

interface FlashcardsViewProps {
  pages: NotebookPage[];
}

interface Flashcard {
  question: string;
  answer: string;
  subject: string;
  known: boolean;
}

function extractFlashcards(pages: NotebookPage[]): Flashcard[] {
  const cards: Flashcard[] = [];
  for (const page of pages) {
    for (const block of page.blocks) {
      if (block.type === "definition") {
        cards.push({
          question: `What is ${block.term}?`,
          answer: block.definition,
          subject: page.subject,
          known: false,
        });
      }
      if (block.type === "key_takeaway") {
        block.points.forEach((point) => {
          cards.push({
            question: "Key Point",
            answer: point,
            subject: page.subject,
            known: false,
          });
        });
      }
    }
  }
  // Add sample cards if none
  if (cards.length === 0) {
    cards.push(
      { question: "What is Kirchhoff's Current Law?", answer: "The algebraic sum of all currents at a junction in a circuit is zero.", subject: "physics", known: false },
      { question: "What is photosynthesis?", answer: "The process by which plants convert light energy into chemical energy (glucose).", subject: "biology", known: false },
      { question: "What is the quadratic formula?", answer: "x = (−b ± √(b² − 4ac)) / 2a", subject: "mathematics", known: false },
      { question: "What is binary search?", answer: "An algorithm that finds a target in a sorted array by repeatedly halving the search space. Time complexity: O(log n).", subject: "computer_science", known: false },
    );
  }
  return cards;
}

export function FlashcardsView({ pages }: FlashcardsViewProps) {
  const allCards = extractFlashcards(pages);
  const [cards, setCards] = useState<Flashcard[]>(allCards);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const card = cards[currentIdx];
  if (!card) return <div className="flex-1 flex items-center justify-center text-slate-400">No flashcards yet. Generate some notebook pages first!</div>;

  const subjectInfo = getSubjectInfo(card.subject as never);

  const next = () => { setCurrentIdx((i) => (i + 1) % cards.length); setFlipped(false); };
  const prev = () => { setCurrentIdx((i) => (i - 1 + cards.length) % cards.length); setFlipped(false); };
  const toggleKnown = () => {
    setCards((prev) => prev.map((c, i) => i === currentIdx ? { ...c, known: !c.known } : c));
  };

  return (
    <div className="flex-1 overflow-y-auto px-4 py-8">
      <div className="max-w-xl mx-auto">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-slate-200 mb-1">Flashcards</h1>
          <p className="text-sm text-slate-500">{currentIdx + 1} of {cards.length} · {cards.filter((c) => c.known).length} known</p>
        </div>

        {/* Card */}
        <button className="study-card" type="button" onClick={() => setFlipped(v => !v)}
          aria-pressed={flipped} aria-label={flipped ? `${card.answer}. Show question` : `${card.question} Reveal answer`}>
          <span key={currentIdx} className="study-card-inner" data-flipped={flipped}>
            <span className="study-card-face" aria-hidden={flipped}>
              <small>{subjectInfo.label}</small>
              <strong>{card.question}</strong>
              <span>Reveal answer ↻</span>
            </span>
            <span className="study-card-face study-card-back" aria-hidden={!flipped}>
              <small>Answer</small>
              <strong>{card.answer}</strong>
              <span>Return to question ↻</span>
            </span>
          </span>
        </button>

        {/* Controls */}
        <div className="flex items-center justify-center gap-4 mt-6">
          <button onClick={prev} className="p-3 rounded-full bg-slate-800 text-slate-400 hover:text-white transition-colors" aria-label="Previous card">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={toggleKnown}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition-all ${
              card.known ? "bg-green-600 text-white" : "bg-slate-800 text-slate-400 hover:text-white"
            }`}
            aria-pressed={card.known}
          >
            {card.known ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
            {card.known ? "Known" : "Mark as Known"}
          </button>
          <button onClick={next} className="p-3 rounded-full bg-slate-800 text-slate-400 hover:text-white transition-colors" aria-label="Next card">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Progress */}
        <div className="mt-6 bg-slate-800 rounded-full h-1.5">
          <div
            className="bg-indigo-500 h-1.5 rounded-full transition-all"
            style={{ width: `${((currentIdx + 1) / cards.length) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}
