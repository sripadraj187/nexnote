import assert from "node:assert/strict";
import test from "node:test";
import { Font, Glyph, Path, parse } from "opentype.js";
import { buildHandwritingFont } from "../src/lib/handwriting/buildFont";
import { traceContours } from "../src/lib/handwriting/contours";
import { validateFont } from "../src/lib/handwriting/fonts";
import { extractGlyph } from "../src/lib/handwriting/glyphSample";
import { normalizeGlyphOutline, repairLegacyPersonalFont, referenceHeight } from "../src/lib/handwriting/fontGeometry";
import { captureSample, characterScale, chooseRecognizedGlyphs, hasPlausiblePunctuation, mergeCandidates, sampleCharacter } from "../src/lib/handwriting/freeformSample";
import { estimatePageSkew, sampleMask } from "../src/lib/handwriting/samplePreprocessing";
import { DEFAULT_HANDWRITING, handwritingVariables, parseNewPageStyle } from "../src/lib/handwriting/preferences";
import { adaptiveInk, cellFor, CHARACTERS, cropInk, inkBounds, projectiveMap, TEMPLATE, type Bitmap, type Point } from "../src/lib/handwriting/template";

function bitmap(...rows: string[]): Bitmap {
  return { width: rows[0].length, height: rows.length, pixels: Uint8Array.from(rows.join(""), Number) };
}

function signedArea(points: Point[]) {
  return points.reduce((area, point, index) => {
    const next = points[(index + 1) % points.length];
    return area + point.x * next.y - point.y * next.x;
  }, 0) / 2;
}

test("template covers each required character exactly once", () => {
  assert.equal(new Set(CHARACTERS).size, CHARACTERS.length);
  for (const char of "ZAza09!?.+×÷±√π") assert.ok(CHARACTERS.includes(char));
  const last = cellFor(CHARACTERS.length - 1);
  assert.ok(last.y + last.height < TEMPLATE.height);
  assert.ok(last.x + last.width < TEMPLATE.width);
});

test("perspective correction maps all four corners and rejects crossed markers", () => {
  const tl = { x: 34, y: 60 };
  const tr = { x: 902, y: 106 };
  const br = { x: 870, y: 1110 };
  const bl = { x: 110, y: 1150 };
  const map = projectiveMap([tl, tr, br, bl]);
  for (const [u, v, expected] of [[0, 0, tl], [1, 0, tr], [1, 1, br], [0, 1, bl]] as const) {
    const point = map(u, v);
    assert.ok(Math.hypot(point.x - expected.x, point.y - expected.y) < 1e-8);
  }
  assert.throws(() => projectiveMap([tl, br, tr, bl]), /clockwise/);
});

test("adaptive threshold suppresses the paper and cropping keeps detached strokes", () => {
  const source = new Uint8Array(20 * 20);
  source.fill(205);
  source[1] = 45;
  for (const y of [3, 4, 8, 9, 10]) {
    source[y * 20 + 7] = 40;
    source[y * 20 + 8] = 40;
  }
  const mask = adaptiveInk(source, 20, 20, 170);
  const clean = cropInk(mask, { x: 0, y: 0, width: 20, height: 20 });
  assert.equal(clean.pixels[1], 0);
  assert.deepEqual(inkBounds(clean), { x: 7, y: 3, width: 2, height: 8 });
  assert.equal(traceContours(clean).length, 2);
  assert.equal(inkBounds(bitmap("000", "000", "000")), null);
});

test("outlines retain counter holes and split diagonal contacts", () => {
  const rings = traceContours(bitmap("11111", "10001", "10001", "11111"));
  assert.deepEqual(rings.map(signedArea).sort((a, b) => a - b), [-6, 20]);
  assert.deepEqual(traceContours(bitmap("10", "01")).map(signedArea), [1, 1]);
});

test("cell recropping preserves the registered baseline and supports manual correction", () => {
  const page = { width: TEMPLATE.width, height: TEMPLATE.height, pixels: new Uint8Array(TEMPLATE.width * TEMPLATE.height) };
  const cell = cellFor(0);
  const sample = extractGlyph(page, 0, [4, 5, 0, 0], 3);
  assert.equal(sample.character, "A");
  assert.equal(sample.bitmap.width, cell.width - 4);
  assert.equal(sample.baseline, cell.baseline - 5 + 3);
});

test("generates a valid OTF with space, notdef, Unicode cmap, counters and descenders", async () => {
  const ring = bitmap("11111", "10001", "10001", "11111");
  const descender = bitmap("11000", "11000", "11000", "11100", "01100");
  const bytes = buildHandwritingFont([
    { character: "O", bitmap: ring, baseline: 4 },
    { character: "p", bitmap: descender, baseline: 2 },
    { character: "π", bitmap: descender, baseline: 4 },
    { character: "Z", bitmap: bitmap("000", "000"), baseline: 3 },
    { character: "O", bitmap: ring, baseline: 4 },
  ]);
  assert.equal(new DataView(bytes).getUint32(0), 0x4f54544f);
  assert.deepEqual(await validateFont(bytes), { format: "otf", characters: " Opπ" });
  const font = parse(bytes);
  assert.equal(font.glyphs.length, 5);
  assert.equal(font.glyphs.get(0).name, ".notdef");
  assert.equal(font.charToGlyph(" ").advanceWidth, 280);
  assert.equal(font.charToGlyph("Z").index, 0);
  assert.equal(font.charToGlyph("O").path.commands.filter(({ type }) => type === "M").length, 2);
  assert.ok(font.charToGlyph("p").getBoundingBox().y1 < 0);
  await assert.rejects(validateFont(new ArrayBuffer(55)), /not a supported/);
  const damaged = bytes.slice(0, 300);
  await assert.rejects(validateFont(damaged), /directory is damaged|truncated/);
  assert.throws(() => buildHandwritingFont([]), /At least one letter/);
});

test("style defaults round-trip and missing personal fonts fall back", () => {
  assert.deepEqual(parseNewPageStyle(JSON.stringify(DEFAULT_HANDWRITING)), DEFAULT_HANDWRITING);
  assert.equal(parseNewPageStyle("null"), undefined);
  assert.equal(parseNewPageStyle(JSON.stringify({ ...DEFAULT_HANDWRITING, size: 200 })), undefined);
  const variables = handwritingVariables({ ...DEFAULT_HANDWRITING, fontId: "unavailable" });
  assert.match(variables["--nx-font"], /Caveat Variable/);
});

test("freeform capture scales a crop while retaining its shape and a descender", () => {
  const source = bitmap("00000000", "00110000", "00110000", "00111000", "00101000", "00100000", "00000000");
  const crop = { x: 1, y: 1, width: 5, height: 5 };
  const sample = captureSample(source, crop, "p", 2, 4);
  assert.ok(sample);
  assert.equal(sample.character, "p");
  const bounds = inkBounds(sample.bitmap);
  assert.ok(bounds && bounds.y + bounds.height > sample.baseline);
  assert.equal(captureSample(source, { ...crop, x: 100 }, "p", 1, 4), null);
  assert.equal(sampleCharacter("e\u0301"), "é");
  assert.equal(sampleCharacter("ab"), "");
  assert.equal(characterScale([45, 46, 47, 90]), 46 / 47);
});

test("freeform samples merge by best match and keep manual corrections", () => {
  const mask = bitmap("111", "101", "111");
  const guess = { sample: { character: "A", bitmap: mask, baseline: 3 }, confidence: 70 };
  const correction = { ...guess, sample: { ...guess.sample, baseline: 2 }, confidence: Infinity };
  const next = { ...guess, sample: { ...guess.sample, character: "z" }, confidence: 88 };
  assert.deepEqual(mergeCandidates([correction], [guess, next]), [correction, next]);
});

test("OCR punctuation rejects a crop that also contains a full letter", () => {
  const dot = bitmap("00000", "01110", "01110", "00000");
  const withLetter = bitmap(...Array.from({ length: 31 }, (_, i) => i < 28 ? "110000" : "111011"));
  assert.ok(hasPlausiblePunctuation({ character: ".", bitmap: dot, baseline: 4 }));
  assert.equal(hasPlausiblePunctuation({ character: ".", bitmap: withLetter, baseline: 30 }), false);
  assert.ok(hasPlausiblePunctuation({ character: "k", bitmap: withLetter, baseline: 30 }));
});

test("freeform preprocessing recovers pale ink in shadow and removes page-wide ruling", () => {
  const width = 180, height = 100;
  const gray = Uint8Array.from({ length: width * height }, (_, index) => 240 - Math.round((index % width) * .47));
  for (let x = 3; x < width - 3; x++) gray[50 * width + x] -= 44;
  for (let y = 32; y < 64; y++) {
    for (let x = 136; x <= 139; x++) gray[y * width + x] -= 29;
  }
  const mask = sampleMask(gray, width, height);
  assert.equal(mask.pixels[42 * width + 138], 1);
  assert.equal(mask.pixels[50 * width + 138], 1);
  assert.equal(mask.pixels[50 * width + 120], 0);
  assert.equal(mask.pixels[42 * width + 165], 0);
});

test("page skew detection finds the shared row angle", () => {
  const width = 260, height = 160;
  const pixels = new Uint8Array(width * height);
  for (const line of [11, 50, 93]) {
    for (let x = 12; x < width - 15; x++) {
      for (let thickness = 0; thickness < 5; thickness++) {
        pixels[(line + Math.round(x * .14) + thickness) * width + x] = 1;
      }
    }
  }
  assert.ok(Math.abs(estimatePageSkew({ width, height, pixels }) - 8) <= 1);
  assert.equal(estimatePageSkew({ width, height, pixels: new Uint8Array(pixels.length) }), 0);
});

test("consistent glyphs beat a single high confidence outlier and retain a distinct alternate", () => {
  const o = { character: "O", bitmap: bitmap("11111", "10001", "10001", "11111"), baseline: 4 };
  const outlier = { character: "O", bitmap: bitmap("00100", "00100", "11111", "00100"), baseline: 4 };
  const box = { x: 2, y: 5, width: 20, height: 20 };
  const selected = chooseRecognizedGlyphs([
    { sample: outlier, box: { ...box, x: 99 }, pass: 0, confidence: 99 },
    { sample: o, box, pass: 0, confidence: 81 },
    { sample: o, box: { ...box, x: 3 }, pass: 1, confidence: 82 },
    { sample: o, box: { ...box, x: 42 }, pass: 0, confidence: 83 },
  ]);
  assert.equal(selected[0].sample, o);
  assert.deepEqual(selected[0].alternatives, [outlier]);
  assert.equal(selected[0].needsReview, false);
});

function boxGlyph(character: string, width: number, bottom: number, top: number) {
  const path = new Path();
  path.moveTo(48, bottom);
  path.lineTo(width + 48, bottom);
  path.lineTo(width + 48, top);
  path.lineTo(48, top);
  path.close();
  return new Glyph({ name: character, unicode: character.codePointAt(0), advanceWidth: width + 96, path });
}

test("oversized outlines are scaled with matching widths and visible baseline alignment", () => {
  const oversized = normalizeGlyphOutline(boxGlyph("e", 800, 190, 1480), "e");
  const bounds = oversized.path.getBoundingBox();
  assert.equal(bounds.y2 - bounds.y1, 585);
  assert.equal(bounds.y1, 32);
  assert.ok(oversized.advanceWidth && oversized.advanceWidth > bounds.x2);
  const descender = normalizeGlyphOutline(boxGlyph("p", 650, -510, 930), "p").path.getBoundingBox();
  assert.equal(descender.y1, -235);
  assert.equal(descender.y2, 525);
  assert.equal(characterScale([144 / referenceHeight("o"), 192 / referenceHeight("P")]) * 4,
    characterScale([36 / referenceHeight("o"), 48 / referenceHeight("P")]));
});

test("legacy generated profiles repair their metrics while imported fonts keep their bytes", () => {
  function legacy(familyName: string) {
    return new Font({
      familyName, styleName: "Regular", unitsPerEm: 1000, ascender: 1550, descender: -550,
      glyphs: [
        new Glyph({ name: ".notdef", path: new Path(), advanceWidth: 600 }),
        new Glyph({ name: "space", unicode: 32, path: new Path(), advanceWidth: 280 }),
        boxGlyph("e", 810, 190, 1430),
        boxGlyph("p", 820, -490, 1020),
      ],
    }).toArrayBuffer();
  }
  const old = legacy("NexScript Personal");
  const repaired = repairLegacyPersonalFont(old);
  assert.notEqual(repaired, old);
  assert.equal(repairLegacyPersonalFont(repaired), repaired);
  const font = parse(repaired);
  assert.ok(font.ascender < 900);
  assert.ok(font.descender > -300);
  assert.equal(font.charToGlyph(" ").advanceWidth, 280);
  assert.ok(font.charToGlyph("e").getBoundingBox().y2 <= 617);
  assert.ok(font.charToGlyph("p").getBoundingBox().y1 < -100);
  const imported = legacy("Third Party");
  assert.equal(repairLegacyPersonalFont(imported), imported);
});
