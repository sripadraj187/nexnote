"use client";

import { useEffect, useId, useRef, useState } from "react";
import { FileUp, ScanLine } from "lucide-react";
import { GlyphImage } from "./GlyphGrid";
import { captureSample, mergeCandidates, sampleCharacter, type SampleCandidate } from "@/lib/handwriting/freeformSample";
import type { GlyphSample } from "@/lib/handwriting/glyphSample";
import { rotatePhoto } from "@/lib/handwriting/photo";
import { sampleInk } from "@/lib/handwriting/samplePreprocessing";
import { isSamplePdf, renderSample } from "@/lib/handwriting/sampleDocument";
import type { Bitmap, Crop, Point } from "@/lib/handwriting/template";

export function HandwritingSample({ onPreview, previewBusy }: {
  onPreview: (glyphs: GlyphSample[]) => void;
  previewBusy: boolean;
}) {
  const [consent, setConsent] = useState(false);
  const [file, setFile] = useState<File>();
  const [pageCount, setPageCount] = useState(1);
  const [pageNumber, setPageNumber] = useState(1);
  const [canvas, setCanvas] = useState<HTMLCanvasElement>();
  const [candidates, setCandidates] = useState<SampleCandidate[]>([]);
  const [active, setActive] = useState("");
  const [label, setLabel] = useState("");
  const [manual, setManual] = useState(false);
  const [manualLabel, setManualLabel] = useState("");
  const [crop, setCrop] = useState<Crop>({ x: 0, y: 0, width: 1, height: 1 });
  const [firstCorner, setFirstCorner] = useState<Point>();
  const [busy, setBusy] = useState("");
  const [notice, setNotice] = useState("");
  const [failure, setFailure] = useState("");
  const imagePreview = useRef<HTMLCanvasElement>(null);
  const uploadHelp = useId();
  const task = useRef<AbortController | null>(null);
  const bitmap = useRef<Bitmap | null>(null);
  const scale = useRef(1);
  const selectedCharacter = candidates.find(({ sample }) => sample.character === active);

  useEffect(() => () => task.current?.abort(), []);
  useEffect(() => {
    if (canvas) imagePreview.current?.getContext("2d")?.drawImage(canvas, 0, 0);
  }, [canvas]);

  async function run(status: string, operation: (signal: AbortSignal) => Promise<void>) {
    task.current?.abort();
    const controller = new AbortController();
    task.current = controller;
    setFailure("");
    setNotice("");
    setBusy(status);
    try { await operation(controller.signal); }
    catch (error) {
      if (!controller.signal.aborted) setFailure(error instanceof Error ? error.message : "Could not read the handwriting sample.");
    } finally {
      if (task.current === controller && !controller.signal.aborted) {
        task.current = null;
        setBusy("");
      }
    }
  }

  function showSample(next: HTMLCanvasElement) {
    bitmap.current = null;
    scale.current = 1;
    setCanvas(next);
    setCrop({ x: 0, y: 0, width: 1, height: 1 });
    setFirstCorner(undefined);
  }

  const pdf = file && isSamplePdf(file) ? file : undefined;
  const canAnalyze = !!file && consent && !busy && !previewBusy;

  async function openPage(sampleFile: File, number: number, signal: AbortSignal) {
    const rendered = await renderSample(sampleFile, number);
    signal.throwIfAborted();
    showSample(rendered.canvas);
    setPageCount(rendered.pageCount);
    setPageNumber(number);
    return rendered.canvas;
  }

  function loadPage(sampleFile: File, number: number) {
    void run("Opening sample...", async (signal) => {
      await openPage(sampleFile, number, signal);
    });
  }

  function analyzeSample() {
    if (!file || !canAnalyze) return;
    void run("Opening sample...", async (signal) => {
      const source = canvas ?? await openPage(file, 1, signal);
      setBusy("Starting local handwriting recognition...");
      const { readHandwriting } = await import("@/lib/handwriting/readHandwriting");
      signal.throwIfAborted();
      bitmap.current ??= sampleInk(source);
      const result = await readHandwriting(bitmap.current, source, signal, (value) => {
        if (!signal.aborted) setBusy(`Reading handwriting... ${value}%`);
      });
      signal.throwIfAborted();
      if (result.source !== source) showSample(result.source);
      bitmap.current = result.bitmap;
      scale.current = result.scale;
      if (!result.candidates.length) throw new Error("No clear letters were recognized. Try a sharper sample or add letters manually.");
      setCandidates((previous) => mergeCandidates(previous, result.candidates));
      setNotice(`Found ${result.candidates.length} distinct characters on this page. Check the labels below.`);
    });
  }

  function captureCorner(point: Point) {
    if (!firstCorner) {
      setFirstCorner(point);
      return;
    }
    setCrop({
      x: Math.min(firstCorner.x, point.x), y: Math.min(firstCorner.y, point.y),
      width: Math.abs(firstCorner.x - point.x), height: Math.abs(firstCorner.y - point.y),
    });
    setFirstCorner(undefined);
  }

  return (
    <section className="nx-form nx-sample">
      <h4 tabIndex={-1}>Upload a handwriting sample</h4>
      <p className="nx-hint">Choose a clear photo or scanned PDF of your own handwriting. Leave out signatures and printed text.</p>
      <label className="nx-sample-upload">
        <input type="file" accept="image/jpeg,image/png,application/pdf,.jpg,.jpeg,.png,.pdf"
          aria-label={file ? "Choose another photo or PDF" : "Choose photo or PDF"} aria-describedby={uploadHelp}
          disabled={!!busy || previewBusy}
          onChange={(event) => {
            const nextFile = event.target.files?.[0];
            event.target.value = "";
            if (!nextFile) return;
            setFile(nextFile);
            setCanvas(undefined);
            setManual(false);
            setNotice("");
            setFailure("");
          }} />
        <span className="nx-primary nx-sample-picker">
          <FileUp size={17} aria-hidden="true" />
          {file ? "Choose another photo or PDF" : "Choose photo or PDF"}
        </span>
        <span className="nx-hint" id={uploadHelp}>JPG or PNG up to 15 MB. PDF up to 20 MB.</span>
      </label>
      <div className="nx-sample-selected" role="status">{file ? <>Selected <strong>{file.name}</strong></> : "No file selected"}</div>
      <label className="nx-check">
        <input type="checkbox" checked={consent} disabled={!!canvas || !!busy || previewBusy} onChange={(event) => setConsent(event.target.checked)} />
        Allow NexNote to analyze my handwriting on this device.
      </label>
      <button className="nx-primary nx-sample-analyze" type="button" disabled={!canAnalyze} onClick={analyzeSample}>
        <ScanLine size={16} aria-hidden="true" /> Analyze handwriting
      </button>
      {(busy || notice) && <p role="status">{busy || notice}</p>}
      {failure && <p className="nx-error" role="alert">{failure}</p>}
      {canvas && <>
        <div className="nx-actions">
          {pdf && <div className="nx-actions" aria-label="PDF pages">
            <button className="nx-secondary" type="button" disabled={!!busy || pageNumber <= 1} onClick={() => loadPage(pdf, pageNumber - 1)}>Previous page</button>
            <span aria-live="polite">Page {pageNumber} of {pageCount}</span>
            <button className="nx-secondary" type="button" disabled={!!busy || pageNumber >= pageCount} onClick={() => loadPage(pdf, pageNumber + 1)}>Next page</button>
          </div>}
          {!pdf && <button className="nx-secondary" type="button" disabled={!!busy} onClick={() => showSample(rotatePhoto(canvas, true))}>Rotate photo</button>}
          <button className="nx-secondary" type="button" disabled={!!busy} aria-expanded={manual} onClick={() => setManual((open) => !open)}>Add character manually</button>
        </div>
        <div className="nx-photo nx-sample-photo">
          <canvas ref={imagePreview} width={canvas.width} height={canvas.height} aria-label="Handwriting sample preview" />
          {manual && !busy && <div className="nx-photo-target" onPointerDown={(event) => {
            const box = event.currentTarget.getBoundingClientRect();
            captureCorner({ x: Math.floor((event.clientX - box.left) * canvas.width / box.width), y: Math.floor((event.clientY - box.top) * canvas.height / box.height) });
          }}>
            {firstCorner && <span style={{ left: `${firstCorner.x / canvas.width * 100}%`, top: `${firstCorner.y / canvas.height * 100}%` }}>1</span>}
            <div className="nx-sample-rectangle" style={{
              left: `${crop.x / canvas.width * 100}%`, top: `${crop.y / canvas.height * 100}%`,
              width: `${crop.width / canvas.width * 100}%`, height: `${crop.height / canvas.height * 100}%`,
            }} />
          </div>}
        </div>
        {manual && <div className="nx-form">
          <p className="nx-hint">Tap opposite corners around one letter, including any dots, or enter the crop coordinates.</p>
          <div className="nx-crop-fields">
            {([{ key: "x", name: "Crop left" }, { key: "y", name: "Crop top" }, { key: "width", name: "Crop width" }, { key: "height", name: "Crop height" }] as const).map(({ key, name }) => (
              <label key={key}>{name}<input type="number" min="0" max={key === "x" || key === "width" ? canvas.width : canvas.height}
                value={crop[key]} onChange={(event) => setCrop({ ...crop, [key]: Math.max(0, Number(event.target.value)) })} /></label>
            ))}
          </div>
          <label>Character in crop<input type="text" value={manualLabel} maxLength={2} onChange={(event) => setManualLabel(event.target.value)} /></label>
          <button className="nx-secondary" type="button" disabled={!!busy} onClick={() => {
            const character = sampleCharacter(manualLabel);
            setFailure("");
            setNotice("");
            if (!character) { setFailure("Enter one letter, number, or symbol for this crop."); return; }
            bitmap.current ??= sampleInk(canvas);
            const baseline = /^[gjpqy]$/.test(character) ? .78 : 1;
            const sample = captureSample(bitmap.current, crop, character, scale.current, crop.y + crop.height * baseline);
            if (!sample) { setFailure("Crop tightly around one handwritten character with visible ink."); return; }
            setCandidates((previous) => mergeCandidates(previous, [{ sample, confidence: Infinity }]));
            setManualLabel("");
            setNotice(`Added ${character} from the sample.`);
          }}>Add cropped character</button>
        </div>}
      </>}
      {candidates.length > 0 && <div className="nx-form">
        <h4>Review extracted characters</h4>
        <p className="nx-hint">{candidates.filter(({ sample }) => /^[a-z]$/i.test(sample.character)).length} of 52 English letters captured.
          {candidates.some(({ needsReview }) => needsReview) && " Check the marked characters first."}
          {" "}Select a character to relabel or remove it. Missing characters use a fallback.</p>
        <div className="nx-glyph-grid" aria-label="Extracted handwriting">
          {candidates.map(({ sample, needsReview }) => <button className="nx-glyph-button" type="button" key={sample.character}
            aria-label={`Review ${sample.character}`} aria-pressed={active === sample.character}
            title={needsReview ? "Check this character's label and shape" : undefined}
            onClick={() => { setActive(sample.character); setLabel(sample.character); }}>
            <span>{sample.character}</span><GlyphImage sample={sample} />
            {needsReview && <small>Check</small>}
          </button>)}
        </div>
        {selectedCharacter && <div className="nx-form">
          {!!selectedCharacter.alternatives?.length && (
            <div className="nx-form">
              <h4>Other samples for {active}</h4>
              <div className="nx-glyph-grid">
                {selectedCharacter.alternatives.map((alternate, index) => (
                  <button key={index} type="button" className="nx-glyph-variant"
                    aria-label={`Use sample ${index + 2} for ${active}`} disabled={!!busy}
                    onClick={() => {
                      setCandidates((previous) => previous.map((entry) => {
                        if (entry.sample.character !== active) return entry;
                        const alternatives = entry.alternatives?.slice() ?? [];
                        alternatives[index] = entry.sample;
                        return { sample: alternate, alternatives, confidence: Infinity };
                      }));
                      setFailure("");
                      setNotice(`Updated the shape for ${active}.`);
                    }}><GlyphImage sample={alternate} /><small>Use shape {index + 2}</small></button>
                ))}
              </div>
            </div>
          )}
          <label>Correct character label<input type="text" value={label} maxLength={2} onChange={(event) => setLabel(event.target.value)} /></label>
          <div className="nx-actions">
            <button className="nx-secondary" type="button" disabled={!!busy} onClick={() => {
              const character = sampleCharacter(label);
              if (!character) { setFailure("Enter one letter, number, or symbol."); return; }
              setCandidates((previous) => {
                const corrected = previous.find(({ sample }) => sample.character === active);
                return corrected ? mergeCandidates(previous.filter(({ sample }) => sample.character !== active && sample.character !== character),
                  [{ sample: { ...corrected.sample, character }, confidence: Infinity }]) : previous;
              });
              setActive("");
              setFailure("");
            }}>Save corrected label</button>
            <button className="nx-secondary" type="button" disabled={!!busy} onClick={() => {
              setCandidates((previous) => previous.filter(({ sample }) => sample.character !== active));
              setActive("");
            }}>Remove character</button>
          </div>
        </div>}
        <button className="nx-primary" type="button" disabled={!!busy || previewBusy || !candidates.some(({ sample }) => /^[a-z0-9]$/i.test(sample.character))}
          onClick={() => onPreview(candidates.map(({ sample }) => sample))}>Preview my handwriting</button>
      </div>}
    </section>
  );
}
