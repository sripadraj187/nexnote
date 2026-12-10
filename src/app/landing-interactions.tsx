"use client";

import { useState } from "react";
import { BookOpen, Check } from "lucide-react";
import styles from "./landing.module.css";

const examples = [
  {
    subject: "Math",
    title: "Solving a quadratic",
    question: "Find the roots of x² − 5x + 6 = 0.",
    explanation: "Look for two numbers that multiply to 6 and add to −5. Those numbers are −2 and −3.",
    working: "(x − 2)(x − 3) = 0",
    answer: "The roots are x = 2 and x = 3.",
  },
  {
    subject: "Biology",
    title: "How photosynthesis works",
    question: "How do plants turn light into stored energy?",
    explanation: "Chlorophyll absorbs light. Plants use that energy to make sugars from carbon dioxide and water, releasing oxygen.",
    working: "6 CO₂ + 6 H₂O → C₆H₁₂O₆ + 6 O₂",
    answer: "Glucose stores energy the plant can use.",
  },
  {
    subject: "Computer science",
    title: "Binary search",
    question: "How do you find an item in a sorted list quickly?",
    explanation: "Check the middle item. If your target is smaller, search the left half. If it's larger, search the right half.",
    working: "[2, 7, 11, 18, 24] → [18, 24] → 18",
    answer: "Each comparison halves the search space.",
  },
];

export function StudyPreview() {
  const [selected, setSelected] = useState(0);
  const example = examples[selected];

  return (
    <div className={`${styles.preview} ${styles.reveal}`}>
      <div className={styles.previewChoices} role="group" aria-label="Sample subject">
        {examples.map(({ subject }, index) => (
          <button type="button" key={subject} aria-pressed={selected === index} onClick={() => setSelected(index)}>
            {subject}
          </button>
        ))}
      </div>
      <div className={styles.previewPaper} aria-live="polite" aria-atomic="true">
        <div key={example.subject} className={styles.previewEntry}>
          <p className={styles.eyebrow}><BookOpen size={16} /> SAMPLE NOTE</p>
          <h3>{example.title}</h3>
          <p className={styles.sampleQuestion}>{example.question}</p>
          <p>{example.explanation}</p>
          <p className={styles.working}>{example.working}</p>
          <p className={styles.result}><Check size={18} /> {example.answer}</p>
        </div>
      </div>
    </div>
  );
}
