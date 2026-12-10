// ============================================================
// NoteAI — Subject Utilities
// ============================================================

import { Subject } from "@/types/notebook";

export interface SubjectInfo {
  id: Subject;
  label: string;
  icon: string;
  color: string;
  bgColor: string;
  textColor: string;
  keywords: string[];
}

export const SUBJECTS: SubjectInfo[] = [
  {
    id: "mathematics",
    label: "Mathematics",
    icon: "∑",
    color: "#6366f1",
    bgColor: "#eef2ff",
    textColor: "#3730a3",
    keywords: [
      "equation", "solve", "calculate", "derivative", "differentiate", "integral",
      "matrix", "vector", "polynomial", "quadratic", "theorem",
      "proof", "algebra", "geometry", "calculus", "trigonometry",
      "probability", "statistics", "limit", "function", "graph",
      "x²", "x^2", "²", "sqrt", "sin", "cos", "tan",
    ],
  },
  {
    id: "physics",
    label: "Physics",
    icon: "⚡",
    color: "#f59e0b",
    bgColor: "#fffbeb",
    textColor: "#92400e",
    keywords: [
      "force", "velocity", "acceleration", "momentum", "energy",
      "kirchhoff", "newton", "ohm", "circuit", "resistance",
      "current", "voltage", "magnetic", "electric", "wave",
      "frequency", "wavelength", "photon", "quantum", "relativity",
      "gravity", "friction", "pressure", "thermodynamics",
    ],
  },
  {
    id: "chemistry",
    label: "Chemistry",
    icon: "⚗",
    color: "#10b981",
    bgColor: "#ecfdf5",
    textColor: "#065f46",
    keywords: [
      "reaction", "molecule", "atom", "compound", "element",
      "bond", "ionic", "covalent", "acid", "base", "pH",
      "oxidation", "reduction", "catalyst", "equilibrium",
      "organic", "inorganic", "electron", "proton", "neutron",
      "periodic", "molar", "concentration", "solubility",
    ],
  },
  {
    id: "biology",
    label: "Biology",
    icon: "🧬",
    color: "#22c55e",
    bgColor: "#f0fdf4",
    textColor: "#14532d",
    keywords: [
      "cell", "organism", "dna", "rna", "protein", "photosynthesis",
      "mitosis", "meiosis", "evolution", "genetics", "ecosystem",
      "enzyme", "hormone", "neuron", "tissue", "organ", "species",
      "bacteria", "virus", "immune", "respiration", "digestion",
    ],
  },
  {
    id: "computer_science",
    label: "Computer Science",
    icon: "</> ",
    color: "#3b82f6",
    bgColor: "#eff6ff",
    textColor: "#1e3a8a",
    keywords: [
      "algorithm", "code", "program", "function", "variable",
      "array", "loop", "recursion", "complexity", "sorting",
      "binary", "tree", "graph", "database", "network",
      "python", "java", "javascript", "c++", "sql",
      "machine learning", "ai", "data structure", "compiler",
    ],
  },
  {
    id: "economics",
    label: "Economics",
    icon: "📈",
    color: "#f97316",
    bgColor: "#fff7ed",
    textColor: "#7c2d12",
    keywords: [
      "supply", "demand", "market", "price", "inflation",
      "gdp", "fiscal", "monetary", "trade", "tariff",
      "elasticity", "competition", "monopoly", "oligopoly",
      "recession", "growth", "investment", "consumption",
    ],
  },
  {
    id: "history",
    label: "History",
    icon: "📜",
    color: "#8b5cf6",
    bgColor: "#f5f3ff",
    textColor: "#4c1d95",
    keywords: [
      "war", "revolution", "empire", "civilization", "treaty",
      "colonial", "independence", "dynasty", "republic", "democracy",
      "ancient", "medieval", "modern", "century", "era", "period",
      "president", "king", "queen", "battle", "movement",
    ],
  },
  {
    id: "general",
    label: "General",
    icon: "📚",
    color: "#64748b",
    bgColor: "#f8fafc",
    textColor: "#1e293b",
    keywords: [],
  },
];

export function detectSubject(question: string): Subject {
  const q = question.toLowerCase();
  let bestMatch: Subject = "general";
  let bestScore = 0;

  for (const subject of SUBJECTS) {
    if (subject.id === "general") continue;
    let score = 0;
    for (const keyword of subject.keywords) {
      if (matchesKeyword(q, keyword)) {
        score++;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestMatch = subject.id;
    }
  }

  return bestMatch;
}

function matchesKeyword(question: string, keyword: string): boolean {
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^a-z0-9])${escaped}(?=$|[^a-z0-9])`, "i").test(question);
}

export function getSubjectInfo(subject: Subject): SubjectInfo {
  return SUBJECTS.find((s) => s.id === subject) ?? SUBJECTS[SUBJECTS.length - 1];
}
