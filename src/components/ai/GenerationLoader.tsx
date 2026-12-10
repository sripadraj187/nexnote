"use client";

import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";

const STEPS = [
  "Understanding your question…",
  "Detecting subject…",
  "Planning the solution…",
  "Formatting notebook…",
  "Writing your answer…",
];

export function GenerationLoader() {
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  useEffect(() => {
    const intervals: ReturnType<typeof setTimeout>[] = [];

    STEPS.forEach((_, i) => {
      const completeTimer = setTimeout(() => {
        setCompletedSteps((prev) => [...prev, i - 1]);
        setCurrentStep(i);
      }, i * 900);
      intervals.push(completeTimer);
    });

    return () => intervals.forEach(clearTimeout);
  }, []);

  return (
    <div className="notebook-paper flex flex-col items-center justify-center min-h-96 animate-fade-in">
      <div className="notebook-spiral" aria-hidden="true" />

      {/* Animated icon with 3D orbiting ring */}
      <div className="relative mb-8">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center shadow-lg shadow-indigo-600/30" style={{ animation: "float 3s ease-in-out infinite" }}>
          <Sparkles className="w-8 h-8 text-white" style={{ animation: "writing 1.2s ease-in-out infinite" }} />
        </div>
        {/* Orbiting ring */}
        <div
          className="absolute inset-[-8px] rounded-2xl"
          style={{
            border: "2px solid rgba(79, 70, 229, 0.2)",
            animation: "pulse-ring 2s ease-out infinite",
          }}
        />
        {/* Second ring, delayed */}
        <div
          className="absolute inset-[-8px] rounded-2xl"
          style={{
            border: "2px solid rgba(79, 70, 229, 0.15)",
            animation: "pulse-ring 2s ease-out 0.6s infinite",
          }}
        />
      </div>

      <p className="text-sm font-semibold text-indigo-600 mb-6 flex items-center gap-2">
        <span style={{ animation: "writing 1.5s ease-in-out infinite" }}>✦</span>
        NexNote.ai is thinking
      </p>

      {/* Steps */}
      <div className="space-y-3 text-left w-64">
        {STEPS.map((step, i) => {
          const isCompleted = completedSteps.includes(i);
          const isCurrent = currentStep === i;
          const isPending = i > currentStep;

          return (
            <div
              key={i}
              className={`flex items-center gap-3 transition-all duration-500 ${
                isPending ? "opacity-20 translate-x-2" : "opacity-100 translate-x-0"
              }`}
              style={{ transitionDelay: `${i * 50}ms` }}
            >
              <span
                className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0 transition-all duration-400 ${
                  isCompleted
                    ? "bg-green-500 text-white scale-100"
                    : isCurrent
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                    : "bg-slate-200 text-slate-400"
                }`}
              >
                {isCompleted ? "✓" : i + 1}
              </span>
              <span
                className={`text-sm transition-all duration-300 ${
                  isCompleted ? "text-slate-400 line-through" :
                  isCurrent ? "text-slate-800 font-medium" :
                  "text-slate-400"
                }`}
              >
                {step}
              </span>
              {isCurrent && (
                <span className="flex gap-1 ml-auto">
                  {[0, 1, 2].map((dot) => (
                    <span
                      key={dot}
                      className="w-1.5 h-1.5 rounded-full bg-indigo-500"
                      style={{ animation: `writing 1s ease-in-out ${dot * 0.2}s infinite` }}
                    />
                  ))}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Animated skeleton lines */}
      <div className="mt-10 w-full max-w-xs space-y-2.5">
        {[100, 85, 92, 70, 88].map((w, i) => (
          <div
            key={i}
            className="skeleton rounded-md"
            style={{
              width: `${w}%`,
              height: i === 0 ? "14px" : "10px",
              animationDelay: `${i * 0.15}s`,
              opacity: 1 - i * 0.12,
            }}
          />
        ))}
      </div>
    </div>
  );
}
