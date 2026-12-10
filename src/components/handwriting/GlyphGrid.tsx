"use client";

import { useEffect, useRef, useState } from "react";
import { inkBounds, type Bitmap } from "@/lib/handwriting/template";
import { extractGlyph, replaceGlyph, type GlyphSample } from "@/lib/handwriting/glyphSample";

export function GlyphImage({ sample, baseline = false }: { sample: GlyphSample; baseline?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { width, height, pixels } = sample.bitmap;
  useEffect(() => {
    const context = ref.current?.getContext("2d");
    if (!context) return;
    const image = context.createImageData(width, height);
    pixels.forEach((pixel, index) => {
      if (pixel) image.data[index * 4 + 3] = 255;
    });
    context.putImageData(image, 0, 0);
    if (baseline) {
      context.strokeStyle = "#b67255";
      context.setLineDash([3, 3]);
      context.beginPath();
      context.moveTo(0, sample.baseline + .5);
      context.lineTo(width, sample.baseline + .5);
      context.stroke();
    }
  }, [baseline, height, pixels, sample.baseline, width]);
  return <canvas ref={ref} width={width} height={height} aria-hidden="true" />;
}

export function GlyphGrid({ page, samples, onChange }: { page: Bitmap; samples: GlyphSample[]; onChange: (index: number, sample: GlyphSample) => void }) {
  const [selected, setSelected] = useState(0);
  const [crop, setCrop] = useState([0, 0, 0, 0]);
  const [shift, setShift] = useState(0);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [onlyMissing, setOnlyMissing] = useState(false);
  const sample = samples[selected];
  const missing = samples.filter(({ bitmap }) => !inkBounds(bitmap)).length;

  return (
    <div className="nx-glyph-review">
      <p role="status">{missing ? `${missing} missing or unusable characters. Missing characters use the fallback font.` : "All character cells contain usable ink."}</p>
      <label className="nx-check"><input type="checkbox" checked={onlyMissing} onChange={(event) => setOnlyMissing(event.target.checked)} />Show missing characters only</label>
      <div className="nx-glyph-grid" aria-label="Extracted characters">
        {samples.map((glyph, index) => {
          const valid = Boolean(inkBounds(glyph.bitmap));
          if (onlyMissing && valid) return null;
          return <button type="button" key={glyph.character} aria-pressed={selected === index}
            aria-label={`Edit ${glyph.character}${valid ? "" : " (missing)"}`} onClick={() => {
              setSelected(index); setCrop([0, 0, 0, 0]); setShift(0); setMessage("");
            }}>
            <span>{glyph.character}</span>
            {valid ? <GlyphImage sample={glyph} /> : <small aria-hidden="true">Missing</small>}
          </button>;
        })}
      </div>
      <div className="nx-glyph-detail">
        <div><h4>Character {sample.character}</h4><GlyphImage sample={sample} baseline /></div>
        <div className="nx-form">
          <div className="nx-crop-fields">
            {["Left", "Top", "Right", "Bottom"].map((label, index) => <label key={label}>{label}<input type="number" min="-3" max="28" value={crop[index]} onChange={(event) => {
              const next = Number(event.target.value);
              setCrop(crop.map((value, i) => i === index ? Math.max(-3, Math.min(28, next)) : value));
            }} /></label>)}
          </div>
          <button type="button" className="nx-secondary" onClick={() => {
            onChange(selected, extractGlyph(page, selected, crop, shift));
            setMessage("Crop applied.");
          }}>Apply crop</button>
          <label>Baseline correction<input type="number" min="-20" max="20" value={shift} onChange={(event) => setShift(Math.max(-20, Math.min(20, Number(event.target.value))))} /></label>
          <button type="button" className="nx-secondary" onClick={() => {
            onChange(selected, { ...sample, baseline: sample.baseline + shift });
            setShift(0);
            setMessage("Baseline adjusted.");
          }}>Adjust baseline</button>
          <label>Replace with a cropped JPG or PNG<input type="file" accept="image/jpeg,image/png" disabled={busy} onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (!file) return;
            setBusy(true);
            void replaceGlyph(file, selected).then((replacement) => {
              if (!inkBounds(replacement.bitmap)) throw new Error("No usable ink was found. Use a close, well-lit image.");
              onChange(selected, replacement);
              setMessage("Character replaced.");
            }).catch((error: Error) => setMessage(error.message)).finally(() => setBusy(false));
          }} /></label>
          <button type="button" className="nx-secondary" onClick={() => {
            onChange(selected, { ...sample, bitmap: { ...sample.bitmap, pixels: new Uint8Array(sample.bitmap.pixels.length) } });
            setMessage("Character excluded.");
          }}>Exclude character</button>
        </div>
      </div>
      {message && <p role="status">{message}</p>}
    </div>
  );
}
