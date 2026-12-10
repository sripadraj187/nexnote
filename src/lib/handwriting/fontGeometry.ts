import { Font, Glyph, Path, parse } from "opentype.js";

export const GENERATED_FAMILY = "NexScript Personal";
const GEOMETRY_VERSION = "Version 2.0";
const UNITS_PER_EM = 1000;
const SIDE_BEARING = 48;

function clamp(value: number, low: number, high: number) {
  return Math.max(low, Math.min(high, value));
}

export function referenceHeight(character: string) {
  if (/^[A-Z0-9bdfhkltij]$/.test(character)) return 1;
  if (/^[gpqy]$/.test(character)) return .96;
  if (/^[acemnorsuvwxz]$/.test(character)) return .74;
  return 0;
}

export function normalizeGlyphOutline(glyph: Glyph, character: string): Glyph {
  const { x1, x2, y1, y2 } = glyph.path.getBoundingBox();
  const width = x2 - x1;
  const height = y2 - y1;
  if (!(width > 0 && height > 0)) return glyph;

  let scale = Math.min(1, 840 / height, 1150 / width);
  let bottom = clamp(y1, -245, 690 - height * scale);
  if (referenceHeight(character)) {
    const descends = /^[gjpqy]$/.test(character);
    const bodyHeight = /^[acemnorsuvwxz]$/.test(character);
    const min = bodyHeight ? 390 : 530;
    const max = bodyHeight ? 585 : character === "j" ? 835 : 760;
    scale = Math.min(clamp(height, min, max) / height, 1150 / width);
    bottom = descends ? clamp(y1 * scale, -235, -110) : clamp(y1 * scale, -32, 32);
  } else if (/^[.,:;]$/.test(character)) {
    const max = character === "." ? 165 : character === "," ? 270 : 480;
    scale = Math.min(scale, max / height, 270 / width);
    bottom = clamp(y1 * scale, -140, 32);
  }

  const x = (value: number) => Math.round((value - x1) * scale + SIDE_BEARING);
  const y = (value: number) => Math.round((value - y1) * scale + bottom);
  const path = new Path();
  for (const command of glyph.path.commands) {
    switch (command.type) {
      case "M": path.moveTo(x(command.x), y(command.y)); break;
      case "L": path.lineTo(x(command.x), y(command.y)); break;
      case "Q": path.quadTo(x(command.x1), y(command.y1), x(command.x), y(command.y)); break;
      case "C": path.curveTo(x(command.x1), y(command.y1), x(command.x2), y(command.y2), x(command.x), y(command.y)); break;
      case "Z": path.close(); break;
    }
  }
  return new Glyph({
    name: glyph.name ?? undefined, unicode: character.codePointAt(0), path,
    advanceWidth: Math.ceil(width * scale) + SIDE_BEARING * 2,
  });
}

export function serializePersonalFont(glyphs: Glyph[]): ArrayBuffer {
  let ascender = 810;
  let descender = -250;
  for (const glyph of glyphs) {
    const { y1, y2 } = glyph.path.getBoundingBox();
    ascender = Math.max(ascender, Math.ceil(y2 + 28));
    descender = Math.min(descender, Math.floor(y1 - 28));
  }
  return new Font({
    familyName: GENERATED_FAMILY, styleName: "Regular", version: GEOMETRY_VERSION,
    unitsPerEm: UNITS_PER_EM, ascender, descender, glyphs,
  }).toArrayBuffer();
}

export function repairLegacyPersonalFont(bytes: ArrayBuffer): ArrayBuffer {
  const old = parse(bytes);
  if (old.names.fontFamily?.en !== GENERATED_FAMILY || old.names.version?.en === GEOMETRY_VERSION) return bytes;
  const cmap = (old.tables.cmap as { glyphIndexMap?: Record<number, number> })?.glyphIndexMap;
  if (!cmap) return bytes;
  const glyphs = [old.glyphs.get(0)];
  for (const [code, index] of Object.entries(cmap)) {
    const unicode = Number(code);
    if (!index || !Number.isInteger(unicode) || unicode < 32 || unicode > 0x10ffff) continue;
    const glyph = old.glyphs.get(index);
    glyphs.push(normalizeGlyphOutline(new Glyph({
      name: unicode === 32 ? "space" : `uni${unicode.toString(16).toUpperCase().padStart(4, "0")}`,
      unicode, advanceWidth: glyph.advanceWidth ?? 280, path: glyph.path,
    }), String.fromCodePoint(unicode)));
  }
  return glyphs.length > 1 ? serializePersonalFont(glyphs) : bytes;
}
