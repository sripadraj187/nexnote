import { captureSample, characterScale, chooseRecognizedGlyphs, hasPlausiblePunctuation, sampleCharacter, type RecognizedCandidate } from "./freeformSample";
import { makeCanvas } from "./photo";
import { estimatePageSkew, sampleInk, straightenSample } from "./samplePreprocessing";
import { referenceHeight } from "./fontGeometry";
import type { Bitmap, Crop } from "./template";
import type { Block, PSM as PageSegmentationMode } from "tesseract.js";

interface DetectedCharacter {
  box: Crop;
  character: string;
  confidence: number;
  baseline: number;
  pass: number;
  lineScale?: number;
}

function measuredCapHeight({ box, character, confidence }: DetectedCharacter) {
  const ratio = referenceHeight(character);
  return confidence >= 65 && ratio > 0 && box.height > 3 ? box.height / ratio : 0;
}

function readSymbols(blocks: Block[], pass: number) {
  const symbols: DetectedCharacter[] = [];
  for (const block of blocks) {
    for (const paragraph of block.paragraphs) {
      for (const line of paragraph.lines) {
        const lineSymbols: DetectedCharacter[] = [];
        const base = line.baseline;
        for (const word of line.words) {
          for (const symbol of word.symbols) {
            const character = sampleCharacter(symbol.text);
            if (!character || symbol.confidence < 47) continue;
            const { x0, x1, y0, y1 } = symbol.bbox;
            const center = (x0 + x1) / 2;
            const ratio = base && base.x1 !== base.x0 ? (center - base.x0) / (base.x1 - base.x0) : 0;
            const baseline = base ? base.y0 + (base.y1 - base.y0) * ratio : y1;
            lineSymbols.push({ character, confidence: symbol.confidence, baseline, pass, box: {
              x: x0, y: y0, width: x1 - x0, height: y1 - y0,
            } });
          }
        }
        const heights = lineSymbols.map(measuredCapHeight).filter(Boolean);
        const lineScale = heights.length >= 2 ? characterScale(heights) : undefined;
        symbols.push(...lineSymbols.map((symbol) => ({ ...symbol, lineScale })));
      }
    }
  }
  return symbols;
}

export async function readHandwriting(initial: Bitmap, original: HTMLCanvasElement, signal: AbortSignal, setProgress: (percentage: number) => void) {
  const { createWorker, PSM } = await import("tesseract.js");
  signal.throwIfAborted();
  const base = `${window.location.origin}/nexscript-assets/ocr`;
  const skew = estimatePageSkew(initial);
  const source = skew ? straightenSample(original, skew) : original;
  const page = skew ? sampleInk(source) : initial;
  let passStart = 20;
  let passWidth = 38;
  let fail: (error: Error) => void = () => {};
  const stopped = new Promise<never>((_, reject) => { fail = reject; });
  const abort = () => fail(signal.reason);
  signal.addEventListener("abort", abort, { once: true });
  const startupTimer = window.setTimeout(() => fail(new Error("Handwriting recognition took too long to start. Try again or add characters manually.")), 45000);
  const start = createWorker("eng", 1, {
    workerPath: `${base}/worker.min.js`,
    corePath: base,
    langPath: base,
    workerBlobURL: false,
    errorHandler: () => fail(new Error("Local handwriting recognition could not start or finish. Retry or add characters manually.")),
    logger: (message) => {
      if (message.status === "recognizing text") setProgress(passStart + Math.round(Math.min(1, message.progress) * passWidth));
      else if (message.status === "loading language traineddata") setProgress(Math.round(message.progress * 18));
    },
  });
  let worker: Awaited<typeof start> | undefined;
  try {
    worker = await Promise.race([start, stopped]);
    window.clearTimeout(startupTimer);
    signal.throwIfAborted();
    const { canvas, context } = makeCanvas(page.width, page.height);
    const filtered = context.createImageData(page.width, page.height);
    const data = filtered.data;
    for (let pixel = 0, offset = 0; pixel < page.pixels.length; pixel++, offset += 4) {
      const shade = page.pixels[pixel] ? 0 : 255;
      data[offset] = data[offset + 1] = data[offset + 2] = shade;
      data[offset + 3] = 255;
    }
    context.putImageData(filtered, 0, 0);
    const activeWorker = worker;
    async function detect(image: HTMLCanvasElement, layout: PageSegmentationMode, pass: number) {
      await Promise.race([activeWorker.setParameters({ tessedit_pageseg_mode: layout }), stopped]);
      signal.throwIfAborted();
      const { data } = await Promise.race([activeWorker.recognize(image, {}, { blocks: true }), stopped]);
      return readSymbols(data.blocks ?? [], pass);
    }
    const symbols = await detect(canvas, PSM.AUTO, 0);
    passStart = 58;
    passWidth = 26;
    symbols.push(...await detect(source, PSM.SINGLE_BLOCK, 1));
    if (new Set(symbols.map(({ character }) => character)).size < 28) {
      passStart = 84;
      passWidth = 14;
      symbols.push(...await detect(canvas, PSM.SPARSE_TEXT, 2));
    }
    const heights = symbols.map(measuredCapHeight).filter(Boolean);
    const scale = characterScale(heights.length ? heights : symbols.map(({ box }) => box.height).filter(Boolean));
    const candidates: RecognizedCandidate[] = [];
    for (const { box, character, confidence, baseline, pass, lineScale } of symbols) {
      const safeBaseline = Number.isFinite(baseline) && baseline >= box.y - box.height / 2 &&
        baseline <= box.y + box.height * 1.5 ? baseline : box.y + box.height;
      const localScale = lineScale ?? scale;
      const sample = captureSample(page, box, character, localScale, safeBaseline);
      // Prefer the handwriting used for most of the page if the letter
      // also exists in a title or in a small caption.
      const scalePenalty = Math.min(22, Math.max(0, (Math.abs(Math.log2(localScale / scale)) - .35) * 16));
      if (sample && hasPlausiblePunctuation(sample)) candidates.push({ sample, confidence, box, pass, scalePenalty });
    }
    setProgress(100);
    return { candidates: chooseRecognizedGlyphs(candidates), scale, source, bitmap: page };
  } finally {
    signal.removeEventListener("abort", abort);
    window.clearTimeout(startupTimer);
    if (worker) await worker.terminate();
    else void start.then((lateWorker) => lateWorker.terminate()).catch(() => {});
  }
}
