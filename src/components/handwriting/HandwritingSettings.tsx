"use client";

import type { CSSProperties, ReactNode } from "react";
import { DEFAULT_HANDWRITING, PRESETS, type HandwritingPreferences } from "@/lib/handwriting/preferences";
import type { PaperTheme } from "@/lib/notebook/paperLayout";
import "@fontsource/kalam/latin-400.css";
import "@fontsource/patrick-hand/latin-400.css";
import "@fontsource/indie-flower/latin-400.css";
import "@fontsource/dancing-script/latin-400.css";
import "@fontsource/architects-daughter/latin-400.css";

interface Props {
  value: HandwritingPreferences;
  onChange: (value: HandwritingPreferences) => void;
  onSave: () => void | Promise<void>;
  saving: boolean;
  previewStyle: CSSProperties;
  paperTheme: PaperTheme;
  children?: ReactNode;
  notice?: string;
  onUploadSample: () => void;
}

export function HandwritingSettings({ value, onChange, onSave, saving, previewStyle, paperTheme, children, notice, onUploadSample }: Props) {
  const update = (patch: Partial<HandwritingPreferences>) => onChange({ ...value, ...patch });
  return (
    <div className="nx-settings">
      <fieldset>
        <legend>Writing mode</legend>
        <div className="nx-mode">
          {(["typed", "handwritten"] as const).map((mode) => (
            <label key={mode}><input type="radio" name="nx-mode" checked={value.mode === mode} onChange={() => update({ mode })} />{mode === "typed" ? "Typed" : "Handwritten"}</label>
          ))}
        </div>
      </fieldset>
      <button type="button" className="nx-primary nx-upload-sample" onClick={onUploadSample}>Upload handwriting sample</button>
      <fieldset>
        <legend>Preset handwriting</legend>
        <div className="nx-presets">
          {PRESETS.map(({ id, name, family, description }) => (
            <button key={id} type="button" aria-pressed={value.mode === "handwritten" && value.fontId === id}
              onClick={() => update({ mode: "handwritten", fontId: id })}>
              <span className="nx-preset-sample" aria-hidden="true" style={{ fontFamily: `"${family}", cursive` }}>Aa Bb 123</span>
              <strong>{name}</strong><small>{description}</small>
            </button>
          ))}
        </div>
      </fieldset>
      {children}
      <div className="nx-controls">
        <label>Font size <output>{value.size} px</output><input type="range" min="15" max="32" value={value.size} onChange={(event) => update({ size: Number(event.target.value) })} /></label>
        <label>Line spacing <output>{value.spacing.toFixed(2)}</output><input type="range" min="1.2" max="2.2" step=".05" value={value.spacing} onChange={(event) => update({ spacing: Number(event.target.value) })} /></label>
      </div>
      <label className="nx-preview-label">Live preview
        <textarea rows={3} className="nx-preview" data-nx-mode={value.mode} data-paper-theme={paperTheme}
          style={previewStyle}
          defaultValue={"Today's notes\nPractice makes progress. 2 + 3 = 5."} />
      </label>
      <div className="nx-actions">
        <button type="button" className="nx-secondary" onClick={() => onChange({ ...DEFAULT_HANDWRITING, paper: value.paper, ink: value.ink })}>Reset settings</button>
        <button type="button" className="nx-primary" onClick={onSave} disabled={saving}>Save preferences</button>
      </div>
      {notice && <p role="status">{notice}</p>}
    </div>
  );
}
