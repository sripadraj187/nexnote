"use client";

import { useEffect, useRef, useState } from "react";
import { CHARACTERS, inkBounds, registrationCorners, type Bitmap, type Corners, type Point } from "@/lib/handwriting/template";
import { alignedInk, detectMarkers, photoCanvas, rotatePhoto } from "@/lib/handwriting/photo";
import { extractGlyph, type GlyphSample } from "@/lib/handwriting/glyphSample";
import { PhotoAlignment } from "./PhotoAlignment";
import { GlyphGrid } from "./GlyphGrid";
import { HandwritingSample } from "./HandwritingSample";
import { prepareProfile, profileFamily, type FontProfile } from "@/lib/handwriting/fonts";

export function HandwritingWizard({ source, onCancel, onSave }: {
  source: "template" | "sample";
  onCancel: () => void;
  onSave: (profile: FontProfile, useForNext: boolean) => Promise<void>;
}) {
  const [step, setStep] = useState<"template" | "sample" | "align" | "review" | "preview">(source);
  const [consent, setConsent] = useState(false);
  const [photo, setPhoto] = useState<HTMLCanvasElement>();
  const [corners, setCorners] = useState<Corners>();
  const [corner, setCorner] = useState(0);
  const [cutoff, setCutoff] = useState(170);
  const [page, setPage] = useState<Bitmap>();
  const [samples, setSamples] = useState<GlyphSample[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [draftFont, setDraftFont] = useState<{ profile: FontProfile; face: FontFace }>();
  const [name, setName] = useState("");
  const [useForNext, setUseForNext] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    root.current?.querySelector<HTMLElement>(`[data-nx-step="${step}"] h4`)?.focus();
  }, [step]);

  useEffect(() => {
    if (!draftFont) return;
    document.fonts.add(draftFont.face);
    return () => { document.fonts.delete(draftFont.face); };
  }, [draftFont]);

  async function run(operation: () => void | Promise<void>) {
    setMessage("");
    setBusy(true);
    try {
      await new Promise<void>((resolve) => window.setTimeout(resolve, 35));
      await operation();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not process this sample. Try again."); }
    finally { setBusy(false); }
  }

  function setPhotoForAlignment(next: HTMLCanvasElement) {
    const found = detectMarkers(next);
    setCorners(found ?? registrationCorners(next.width, next.height));
    setCorner(0);
    setPhoto(next);
    setStep("align");
    if (!found) setMessage("Could not find all four squares. Rotate the photo or set the markers manually.");
  }

  function updateCorner(index: number, point: Point) {
    setCorners((current) => {
      if (!current) return current;
      const next: Corners = [...current];
      next[index] = point;
      return next;
    });
  }

  function previewGlyphs(glyphs: GlyphSample[]) {
    void run(async () => {
      const { buildHandwritingFont } = await import("@/lib/handwriting/buildFont");
      setDraftFont(await prepareProfile(name.trim() || "My handwriting", buildHandwritingFont(glyphs)));
      setSamples(glyphs);
      setPhoto(undefined);
      setCorners(undefined);
      setStep("preview");
    });
  }

  return (
    <div className="nx-wizard" ref={root}>
      <div className="nx-wizard-heading">
        <h3>Create a handwriting font</h3>
        <button type="button" className="nx-secondary" disabled={busy} onClick={onCancel}>Back to settings</button>
      </div>
      {source === "sample" && <div data-nx-step="sample" hidden={step !== "sample"}>
        <HandwritingSample onPreview={previewGlyphs} previewBusy={busy} />
      </div>}
      {step === "template" && <section data-nx-step="template" className="nx-form">
        <h4 tabIndex={-1}>1. Print and fill in the template</h4>
        <button type="button" className="nx-primary" disabled={busy} onClick={() => void run(async () => {
          await (await import("@/lib/handwriting/downloadTemplate")).downloadTemplate();
        })}>Download printable template</button>
        <p className="nx-hint">Use a dark pen and write one character in each box. Keep all four black squares visible. Photograph the sheet straight on in even light and avoid shadows. Use your own handwriting and leave out signatures.</p>
        <label className="nx-check">
          <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} />
          I consent to processing my handwriting in this browser. The source photo is discarded when I finish or close the wizard.
        </label>
        <label>Upload template photo<input type="file" accept="image/jpeg,image/png" disabled={!consent || busy} onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file && consent) void run(async () => {
            const next = await photoCanvas(file);
            if (Math.min(next.width, next.height) < 550) throw new Error("This photo is too small for clear letters. Retake it at a higher resolution with the template filling the frame.");
            setPhotoForAlignment(next);
          });
        }} /></label>
      </section>}
      {step === "align" && photo && corners && <section data-nx-step="align" className="nx-form">
        <h4 tabIndex={-1}>2. Straighten the photo</h4>
        <PhotoAlignment photo={photo} corners={corners} current={corner} onCorner={updateCorner}
          onChangeCorner={setCorner} onRotate={(clockwise) => void run(() => setPhotoForAlignment(rotatePhoto(photo, clockwise)))}
          onAutoAlign={() => void run(() => {
            const found = detectMarkers(photo);
            if (!found) throw new Error("Could not find all four squares. Place the numbered markers on the squares manually.");
            setCorners(found);
          })} />
        <label>Ink detection sensitivity<input type="range" min="100" max="200" value={cutoff} onChange={(event) => setCutoff(Number(event.target.value))} /></label>
        <div className="nx-actions">
          <button type="button" className="nx-secondary" disabled={busy} onClick={() => {
            setPhoto(undefined); setCorners(undefined); setPage(undefined); setSamples([]); setMessage(""); setStep("template");
          }}>Choose another photo</button>
          <button type="button" className="nx-primary" disabled={busy} onClick={() => void run(() => {
            const bitmap = alignedInk(photo, corners, cutoff);
            setPage(bitmap);
            setSamples(CHARACTERS.map((_, index) => extractGlyph(bitmap, index)));
            setStep("review");
          })}>Extract characters</button>
        </div>
      </section>}
      {step === "review" && page && <section data-nx-step="review" className="nx-form">
        <h4 tabIndex={-1}>3. Review the characters</h4>
        <p className="nx-hint">Select a character to crop its cell, move its baseline, replace it, or leave it out.</p>
        <GlyphGrid page={page} samples={samples} onChange={(index, sample) => setSamples((items) => items.map((item, i) => index === i ? sample : item))} />
        <div className="nx-actions">
          <button type="button" className="nx-secondary" disabled={busy} onClick={() => {
            setMessage(""); setStep(photo ? "align" : "template");
          }}>{photo ? "Adjust photo" : "Start with a new photo"}</button>
          <button type="button" className="nx-primary" disabled={busy} onClick={() => previewGlyphs(samples)}>Generate font preview</button>
        </div>
      </section>}
      {step === "preview" && draftFont && <form data-nx-step="preview" className="nx-form" onSubmit={(event) => {
        event.preventDefault();
        void run(async () => {
          const trimmed = name.trim();
          if (!trimmed) throw new Error("Enter a name for your personal font.");
          await onSave({ ...draftFont.profile, name: trimmed }, useForNext);
        });
      }}>
        <h4 tabIndex={-1}>{source === "template" ? "4. Preview and save" : "Preview and use your handwriting"}</h4>
        <p className="nx-hint">{samples.filter(({ bitmap }) => inkBounds(bitmap)).length} characters from your {source} are in this font. Missing characters use Caveat or the browser fallback.</p>
        {source === "sample" && <p className="nx-hint">This uses the letter shapes found in your upload. More samples give more characters to work with.</p>}
        <label>Editable font sample<textarea className="nx-generated-preview" rows={4}
          style={{ fontFamily: `"${profileFamily(draftFont.profile.id)}", "Caveat Variable", serif` }}
          defaultValue={"The quick brown fox jumps over the lazy dog.\n0123456789  +  =  %"} /></label>
        <label>Font name<input type="text" value={name} maxLength={80} placeholder="My handwriting" required onChange={(event) => setName(event.target.value)} /></label>
        <label className="nx-check"><input type="checkbox" checked={useForNext} onChange={(event) => setUseForNext(event.target.checked)} />
          Use this handwriting for future answers
        </label>
        <div className="nx-actions">
          <button type="button" className="nx-secondary" disabled={busy} onClick={() => {
            setDraftFont(undefined); setMessage(""); setStep(source === "sample" ? "sample" : "review");
          }}>Review characters</button>
          <button type="submit" className="nx-primary" disabled={busy}>{useForNext ? "Save and use my handwriting" : "Save personal font"}</button>
        </div>
      </form>}
      {busy && <p role="status">Working...</p>}
      {message && <p className="nx-error" role="alert">{message}</p>}
    </div>
  );
}
