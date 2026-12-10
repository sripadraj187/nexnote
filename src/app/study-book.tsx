"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { RefreshCw, Sparkles, BookOpen } from "lucide-react";
import { OrbitPrint } from "@/components/notebook/OrbitPrint";
import art from "./study-book.module.css";

const editions = [
  { name: "Algebra", color: "#205347", subject: "Mathematics", title: "Quadratic equations", question: "x² − 5x + 6 = 0", step: "Factor the expression", working: "(x − 2)(x − 3) = 0", answer: "x = 2 or x = 3", tag: "Math • Step-by-step" },
  { name: "Physics", color: "#314968", subject: "Mechanics", title: "Newton’s second law", question: "F = ma", step: "A 2 kg mass accelerates at 3 m/s²", working: "F = 2 × 3", answer: "Net force = 6 N", tag: "Physics • Worked solution" },
  { name: "Biology", color: "#754342", subject: "Cell biology", title: "Osmosis", question: "What moves across the membrane?", step: "Water moves through a selectively permeable membrane.", working: "Higher → lower water potential", answer: "Net movement of water", tag: "Biology • Visual explanation" },
];

export function StudyBook() {
  const [selected, setSelected] = useState(0);
  const edition = editions[selected];
  const scene = useRef<HTMLDivElement>(null);
  const manual = useRef<number | null>(null);
  const progress = useRef(0);

  useEffect(() => {
    const el = scene.current;
    if (!el) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    function update() {
      frame = 0;
      if (!el || manual.current !== null) return;
      const rect = el.getBoundingClientRect();
      const distance = Math.max(0, Math.min(innerHeight * 0.20, 160) - rect.top);
      progress.current = reduced.matches ? 0 : Math.min(1, distance / (rect.height * 0.65));
      el.style.setProperty("--spread", `${8 * progress.current}%`);
      el.style.setProperty("--cover-angle", `${-106 * progress.current}deg`);
    }
    function queue() { if (!frame) frame = requestAnimationFrame(update); }
    update();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    reduced.addEventListener("change", queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      reduced.removeEventListener("change", queue);
    };
  }, []);

  function tilt(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    event.currentTarget.style.setProperty("--yaw", `${x * 14}deg`);
    event.currentTarget.style.setProperty("--pitch", `${-y * 11}deg`);
  }

  function turnCover() {
    manual.current = (manual.current ?? progress.current) > 0.5 ? 0 : 1;
    scene.current?.style.setProperty("--cover-angle", `${-106 * manual.current}deg`);
    scene.current?.style.setProperty("--spread", `${8 * manual.current}%`);
    scene.current?.setAttribute("data-manual", "true");
  }

  return (
    <div
      className={art.scene}
      ref={scene}
      onPointerMove={tilt}
      onPointerLeave={e => {
        e.currentTarget.style.removeProperty("--yaw");
        e.currentTarget.style.removeProperty("--pitch");
      }}
    >
      {/* 3D Floating Badges around the book */}
      <div className={art.floatingBadge1} aria-hidden="true">
        <Sparkles size={12} className="text-amber-300" />
        <span>x² − 5x + 6 = 0</span>
      </div>
      <div className={art.floatingBadge2} aria-hidden="true">
        <span>F = ma</span>
      </div>
      <div className={art.floatingBadge3} aria-hidden="true">
        <span>6 CO₂ + 6 H₂O</span>
      </div>

      <div
        className={art.drawing}
        role="img"
        aria-label={`${edition.subject} notebook. ${edition.title}. ${edition.step}. ${edition.answer}.`}
        onClick={turnCover}
        style={{ cursor: "pointer" }}
        title="Click to open / close notebook"
      >
        <div className={art.deskShadow} />
        <div className={art.book}>
          <div className={art.edges} />
          <div className={art.sheet}>
            <small>{edition.subject}</small>
            <strong>{edition.title}</strong>
            <i>{edition.question}</i>
            <span>{edition.step}</span>
            <i>{edition.working}</i>
            <mark>{edition.answer}</mark>
          </div>
          <div className={art.cover}>
            <div className={art.front} style={{ backgroundColor: edition.color }}>
              <small>NexNote.ai <b>✳</b></small>
              <strong>Field<br/><em>Notes.</em></strong>
              <div className={art.orbits}><OrbitPrint /></div>
              <span>{edition.subject}</span>
            </div>
            <div className={art.endpaper} />
          </div>
          <i className={art.ribbon} />
        </div>
        <div className={art.pencil}><i /></div>
      </div>

      <div className={art.controls}>
        <div className={art.editions} role="group" aria-label="Sample notebook edition">
          {editions.map((item, i) => (
            <button
              key={item.name}
              type="button"
              aria-pressed={i === selected}
              onClick={() => setSelected(i)}
            >
              {item.name}
            </button>
          ))}
        </div>
        <button
          className={art.turn}
          type="button"
          onClick={turnCover}
          aria-label="Turn the sample notebook cover"
        >
          <RefreshCw size={14}/> Turn cover
        </button>
      </div>
    </div>
  );
}
