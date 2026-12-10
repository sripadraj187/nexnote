import { ALPHABET, cropInk, inkBounds, type Bitmap, type Crop } from "./template";
import type { GlyphSample } from "./glyphSample";

export interface SampleCandidate {
  sample: GlyphSample;
  confidence: number;
  needsReview?: boolean;
  alternatives?: GlyphSample[];
}

export interface RecognizedCandidate extends SampleCandidate {
  box: Crop;
  pass: number;
  scalePenalty?: number;
}

export function sampleCharacter(value: string) {
  const normalized = value.trim().normalize("NFC");
  return [...normalized].length === 1 && /^[\p{L}\p{N}\p{P}\p{S}]$/u.test(normalized) ? normalized : "";
}

export function characterScale(heights: number[]) {
  if (!heights.length) return 1;
  const sorted = heights.slice().sort((a, b) => a - b);
  return Math.min(2.5, Math.max(.12, 46 / sorted[Math.floor(sorted.length / 2)]));
}

export function hasPlausiblePunctuation(sample: GlyphSample) {
  const bounds = inkBounds(sample.bitmap);
  if (!bounds) return false;
  // Sizes here are relative to the approximately 46-pixel capital height.
  // OCR boxes for punctuation sometimes contain the previous letter as well.
  switch (sample.character) {
    case ".": return bounds.width <= 14 && bounds.height <= 14;
    case ",": return bounds.width <= 16 && bounds.height <= 23;
    case ":":
    case ";": return bounds.width <= 18 && bounds.height <= 43;
    case "'":
    case "’": return bounds.width <= 16 && bounds.height <= 25;
    case "\"":
    case "”": return bounds.width <= 28 && bounds.height <= 25;
    default: return true;
  }
}

export function captureSample(page: Bitmap, crop: Crop, character: string, scale: number, pageBaseline: number): GlyphSample | null {
  if (!sampleCharacter(character)) return null;
  const x = Math.max(0, Math.floor(crop.x));
  const y = Math.max(0, Math.floor(crop.y));
  const width = Math.min(page.width, Math.ceil(crop.x + crop.width)) - x;
  const height = Math.min(page.height, Math.ceil(crop.y + crop.height)) - y;
  if (width < 2 || height < 2 || width > 250 || height > 250) return null;

  const cleaned = cropInk(page, { x, y, width, height });
  const bounds = inkBounds(cleaned);
  if (!bounds) return null;
  const ratio = Math.min(scale, 100 / Math.max(bounds.width, bounds.height));
  const w = Math.max(3, Math.ceil(bounds.width * ratio) + 4);
  const h = Math.max(3, Math.ceil(bounds.height * ratio) + 4);
  const pixels = new Uint8Array(w * h);
  for (let row = 2; row < h - 2; row++) {
    for (let col = 2; col < w - 2; col++) {
      const previousX = bounds.x + Math.min(bounds.width - 1, Math.floor((col - 2) / ratio));
      const previousY = bounds.y + Math.min(bounds.height - 1, Math.floor((row - 2) / ratio));
      pixels[row * w + col] = cleaned.pixels[previousY * width + previousX];
    }
  }
  const bitmap = { width: w, height: h, pixels };
  if (!inkBounds(bitmap)) return null;
  const baseline = Math.max(0, Math.min(h + 8, (pageBaseline - y - bounds.y) * ratio + 2));
  return { character, baseline, bitmap };
}

export function mergeCandidates(previous: SampleCandidate[], incoming: SampleCandidate[]) {
  const best = new Map(previous.map((candidate) => [candidate.sample.character, candidate]));
  for (const candidate of incoming) {
    const key = candidate.sample.character;
    const current = best.get(key);
    if (!current || candidate.confidence > current.confidence) best.set(key, candidate);
  }
  const rank = (value: string) => {
    const index = ALPHABET.indexOf(value);
    return index < 0 ? ALPHABET.length : index;
  };
  return [...best.values()].sort((a, b) => rank(a.sample.character) - rank(b.sample.character) ||
    a.sample.character.localeCompare(b.sample.character, "en"));
}

function overlap(a: Crop, b: Crop) {
  const width = Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x));
  const height = Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y));
  return width * height / Math.max(1, a.width * a.height + b.width * b.height - width * height);
}

const FINGERPRINT_SIZE = 16;
const GLYPH_REGION = 64;

function fingerprint({ bitmap }: GlyphSample) {
  const bounds = inkBounds(bitmap);
  const pixels = new Uint8Array(FINGERPRINT_SIZE ** 2);
  if (!bounds) return pixels;
  for (let y = 0; y < FINGERPRINT_SIZE; y++) {
    for (let x = 0; x < FINGERPRINT_SIZE; x++) {
      const px = bounds.x + Math.floor((x + .5) * bounds.width / FINGERPRINT_SIZE);
      const py = bounds.y + Math.floor((y + .5) * bounds.height / FINGERPRINT_SIZE);
      pixels[y * FINGERPRINT_SIZE + x] = bitmap.pixels[py * bitmap.width + px];
    }
  }
  return pixels;
}

function similarity(a: Uint8Array, b: Uint8Array) {
  let intersection = 0;
  let union = 0;
  for (let i = 0; i < a.length; i++) {
    intersection += a[i] & b[i];
    union += a[i] | b[i];
  }
  return intersection / Math.max(union, 1);
}

export function chooseRecognizedGlyphs(readings: RecognizedCandidate[]): SampleCandidate[] {
  const byCharacter = new Map<string, { candidate: RecognizedCandidate; shape: Uint8Array }[]>();
  const regions = new Map<string, RecognizedCandidate[]>();
  function region(box: Crop) {
    return [Math.floor((box.x + box.width / 2) / GLYPH_REGION), Math.floor((box.y + box.height / 2) / GLYPH_REGION)];
  }
  for (const candidate of readings) {
    const shapes = byCharacter.get(candidate.sample.character) ?? [];
    shapes.push({ candidate, shape: fingerprint(candidate.sample) });
    byCharacter.set(candidate.sample.character, shapes);
    const key = region(candidate.box).join(",");
    const nearby = regions.get(key) ?? [];
    nearby.push(candidate);
    regions.set(key, nearby);
  }

  const selected: SampleCandidate[] = [];
  for (const shapes of byCharacter.values()) {
    const ranked = shapes.map(({ candidate, shape }) => {
      const agrees = new Set<number>();
      const disputes = new Set<number>();
      const [centerX, centerY] = region(candidate.box);
      const reach = Math.max(1, Math.ceil(Math.max(candidate.box.width, candidate.box.height) / GLYPH_REGION));
      for (let y = centerY - reach; y <= centerY + reach; y++) {
        for (let x = centerX - reach; x <= centerX + reach; x++) {
          for (const other of regions.get(`${x},${y}`) ?? []) {
            if (candidate.pass === other.pass || overlap(candidate.box, other.box) < .55) continue;
            if (candidate.sample.character === other.sample.character) agrees.add(other.pass);
            else if (other.confidence >= candidate.confidence - 9) disputes.add(other.pass);
          }
        }
      }
      const matchingStrokes = shapes.map((other) => overlap(other.candidate.box, candidate.box) < .15
        ? similarity(shape, other.shape) : 0);
      const support = matchingStrokes.sort((a, b) => b - a).slice(0, 3)
        .reduce((sum, match) => sum + Math.max(0, match - .4), 0);
      const score = .65 * candidate.confidence + 9 * agrees.size - 13 * disputes.size + 24 * support - (candidate.scalePenalty ?? 0);
      return {
        candidate, shape, score,
        needsReview: disputes.size > agrees.size || (candidate.confidence < 76 && !agrees.size && support < .42),
      };
    }).sort((a, b) => b.score - a.score);
    const strongest = ranked[0];
    const retained = [strongest];
    for (const alternate of ranked.slice(1)) {
      if (retained.length >= 4) break;
      if (retained.every((choice) => similarity(choice.shape, alternate.shape) < .91)) retained.push(alternate);
    }
    selected.push({
      sample: strongest.candidate.sample, confidence: strongest.score, needsReview: strongest.needsReview,
      alternatives: retained.slice(1).map(({ candidate }) => candidate.sample),
    });
  }
  return mergeCandidates([], selected);
}
