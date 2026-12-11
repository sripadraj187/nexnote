"use client";

import { useRef, useState, type CSSProperties } from "react";
import { Check } from "lucide-react";
import { PAPER_INKS, PAPER_STYLES, PAPER_THEMES, paperLayoutForStyle, type PaperInk, type PaperLayout } from "@/lib/notebook/paperLayout";
import { usePaperRules } from "./usePaperRules";

interface Props {
  value: PaperLayout;
  onChange: (value: PaperLayout) => void;
  onApply: () => void;
  onCancel: () => void;
  hasPage: boolean;
  handwritten: boolean;
  ink: PaperInk;
  writingStyle: CSSProperties;
}

export function PaperSettings({ value, onChange, onApply, onCancel, hasPage, handwritten, ink, writingStyle }: Props) {
  const preview = useRef<HTMLDivElement>(null);
  usePaperRules(preview);
  const [error, setError] = useState("");
  const update = (layout: PaperLayout) => {
    setError("");
    onChange(layout);
  };

  return (
    <form className="paper-settings" onSubmit={(event) => {
      event.preventDefault();
      try { onApply(); }
      catch (failure) { setError(failure instanceof Error ? failure.message : "Could not save the page layout."); }
    }}>
      <fieldset>
        <legend>Paper color</legend>
        <div className="paper-themes">
          {PAPER_THEMES.map(({ id, label }) => (
            <label className="paper-choice paper-theme-choice" key={id}>
              <input type="radio" name="paper-theme" value={id} checked={value.theme === id}
                onChange={() => update({ ...value, theme: id })} />
              <span className="paper-theme-swatch" data-paper-theme={id} aria-hidden="true">
                <Check size={13} />
              </span>
              <span>{label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>Pen color</legend>
        <div className="paper-inks">
          {PAPER_INKS.map(({ id, label, color }) => (
            <label className="paper-choice paper-ink-choice" key={id}>
              <input type="radio" name="paper-ink" value={id} checked={ink === id}
                onChange={() => update({ ...value, ink: id })} />
              <span className="paper-ink-dot" style={{ backgroundColor: color }} aria-hidden="true" />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <section className="paper-preview" aria-label="Page preview">
        <h3>Preview</h3>
        <div ref={preview} className="paper-preview-sheet" data-paper-alignment data-paper-style={value.style}
          data-paper-theme={value.theme} data-paper-margin={value.margin} data-paper-handwritten={handwritten} style={writingStyle}>
          <strong>Today’s notes</strong>
          <span data-paper-line>Start with a question.</span>
          <span data-paper-line>Write down what you learn.</span>
        </div>
      </section>
      <fieldset>
        <legend>Paper style</legend>
        <div className="paper-choices">
          {PAPER_STYLES.map(({ id, label }) => (
            <label className="paper-choice" key={id}>
              <input type="radio" name="paper-style" value={id} checked={id === value.style}
                onChange={() => update(paperLayoutForStyle(id, value))} />
              <span className="paper-thumbnail" data-paper-style={id} data-paper-theme={value.theme} aria-hidden="true" />
              <span className="paper-choice-label">{label}<Check size={15} aria-hidden="true" /></span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="paper-margin-control">
        <input type="checkbox" checked={value.margin} onChange={(event) => update({ ...value, margin: event.target.checked })} />
        Show notebook margin
      </label>
      {error && <p className="paper-save-error" role="alert">{error}</p>}
      <div className="paper-actions">
        <button type="button" className="nx-secondary" onClick={onCancel}>Cancel</button>
        <button type="submit" className="nx-primary">{hasPage ? "Apply to this page" : "Use for new pages"}</button>
      </div>
    </form>
  );
}
