import { Glyph, Path } from "opentype.js";
import tracer from "imagetracerjs";
import { inkBounds, type Bitmap, type Point } from "./template";
import { traceContours } from "./contours";
import type { GlyphSample } from "./glyphSample";
import { normalizeGlyphOutline, serializePersonalFont } from "./fontGeometry";

const UNITS_PER_PIXEL = 15;
const SIDE_BEARING = 48;

function outlineGlyph(bitmap: Bitmap, left: number, baseline: number) {
  const path = new Path();
  const x = (value: number) => Math.round((value - left) * UNITS_PER_PIXEL + SIDE_BEARING);
  const y = (value: number) => Math.round((baseline - value) * UNITS_PER_PIXEL);
  const exact = traceContours(bitmap);
  const exactHoles = exact.filter((ring) => ring.reduce((area, start, index) => {
    const end = ring[(index + 1) % ring.length];
    return area + start.x * end.y - end.x * start.y;
  }, 0) < 0).length;
  const rgba = new Uint8ClampedArray(bitmap.pixels.length * 4);
  bitmap.pixels.forEach((ink, index) => {
    const value = ink ? 0 : 255;
    rgba.set([value, value, value, 255], index * 4);
  });
  const { layers: [smoothed] } = tracer.imagedataToTracedata({ width: bitmap.width, height: bitmap.height, data: rgba }, {
    pal: [{ r: 0, g: 0, b: 0, a: 255 }, { r: 255, g: 255, b: 255, a: 255 }],
    colorquantcycles: 1, mincolorratio: 0, pathomit: 0, ltres: .25, qtres: .1, rightangleenhance: true,
  });

  // ImageTracer can join diagonal contacts. Use the pixel boundaries when
  // smoothing would change the number of strokes or holes.
  if (smoothed.length !== exact.length || smoothed.filter((ring) => ring.isholepath).length !== exactHoles ||
    smoothed.some((ring) => ring.segments.length < 2)) {
    for (const ring of exact) {
      const points = ring.slice().reverse();
      const toward = (first: Point, second: Point): Point => {
        const distance = Math.hypot(second.x - first.x, second.y - first.y);
        const fraction = Math.min(.55 / distance, .3);
        return { x: first.x + (second.x - first.x) * fraction, y: first.y + (second.y - first.y) * fraction };
      };
      for (const [index, point] of points.entries()) {
        const before = toward(point, points[(index + points.length - 1) % points.length]);
        const after = toward(point, points[(index + 1) % points.length]);
        if (index === 0) path.moveTo(x(before.x), y(before.y));
        else path.lineTo(x(before.x), y(before.y));
        path.quadTo(x(point.x), y(point.y), x(after.x), y(after.y));
      }
      path.close();
    }
    return path;
  }

  for (const ring of smoothed) {
    // ImageTracer reports each ring clockwise in image coordinates. Reverse
    // just the outer rings when translating to y-up PostScript winding.
    const segments = ring.isholepath ? ring.segments : ring.segments.slice().reverse();
    function endpoint(segment: (typeof segments)[number], start: boolean): Point {
      if (start) return { x: segment.x1, y: segment.y1 };
      return segment.type === "Q" ? { x: segment.x3, y: segment.y3 } : { x: segment.x2, y: segment.y2 };
    }
    const first = endpoint(segments[0], ring.isholepath);
    path.moveTo(x(first.x), y(first.y));
    for (const segment of segments) {
      const end = endpoint(segment, !ring.isholepath);
      if (segment.type === "Q") path.quadTo(x(segment.x2), y(segment.y2), x(end.x), y(end.y));
      else path.lineTo(x(end.x), y(end.y));
    }
    path.close();
  }
  return path;
}

export function buildHandwritingFont(samples: GlyphSample[]): ArrayBuffer {
  const missing = new Path();
  missing.moveTo(70, 0);
  missing.lineTo(530, 0);
  missing.lineTo(530, 660);
  missing.lineTo(70, 660);
  missing.close();
  missing.moveTo(115, 45);
  missing.lineTo(115, 615);
  missing.lineTo(485, 615);
  missing.lineTo(485, 45);
  missing.close();
  const glyphs = [
    new Glyph({ name: ".notdef", advanceWidth: 600, path: missing }),
    new Glyph({ name: "space", unicode: 32, advanceWidth: 280, path: new Path() }),
  ];
  const included = new Set<number>();
  for (const { character, bitmap, baseline } of samples) {
    const bounds = inkBounds(bitmap);
    const unicode = character.codePointAt(0);
    if (!bounds || !unicode || unicode <= 32 || included.has(unicode)) continue;
    const path = outlineGlyph(bitmap, bounds.x, baseline);
    glyphs.push(normalizeGlyphOutline(new Glyph({
      name: `uni${unicode.toString(16).toUpperCase().padStart(4, "0")}`,
      unicode,
      advanceWidth: bounds.width * UNITS_PER_PIXEL + SIDE_BEARING * 2,
      path,
    }), character));
    included.add(unicode);
  }
  if (![...included].some((unicode) => /[a-z0-9]/i.test(String.fromCodePoint(unicode)))) {
    throw new Error("At least one letter or number must contain usable ink. Check the photo or replace a character.");
  }
  return serializePersonalFont(glyphs);
}
