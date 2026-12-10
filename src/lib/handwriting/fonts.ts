export const MAX_FONT_BYTES = 5 * 1024 * 1024;

export interface FontProfile {
  id: string;
  name: string;
  characters: string;
  format: "otf" | "ttf";
  bytes: ArrayBuffer;
}

export const profileFamily = (id: string) => `NexScript-${id}`;

export async function validateFont(bytes: ArrayBuffer) {
  if (bytes.byteLength < 28 || bytes.byteLength > MAX_FONT_BYTES) {
    throw new Error("Choose a TTF or OTF font under 5 MB.");
  }
  const view = new DataView(bytes);
  const signature = view.getUint32(0);
  const format = signature === 0x4f54544f ? "otf" : signature === 0x10000 ? "ttf" : null;
  if (!format) throw new Error("This file is not a supported TTF or OTF font.");
  const count = view.getUint16(4);
  if (!count || 12 + count * 16 > bytes.byteLength) throw new Error("The font's table directory is damaged.");
  for (let index = 0; index < count; index++) {
    const offset = 12 + index * 16;
    if (view.getUint32(offset + 8) + view.getUint32(offset + 12) > bytes.byteLength) {
      throw new Error("A font table is truncated. Try another font file.");
    }
  }

  try {
    const { parse } = await import("opentype.js");
    const font = parse(bytes);
    const map = font.tables.cmap as { glyphIndexMap?: Record<number, number> } | undefined;
    const characters = Object.entries(map?.glyphIndexMap ?? {})
      .filter(([code, index]) => Number(code) > 0 && Number(code) <= 0x10ffff && index > 0)
      .map(([code]) => String.fromCodePoint(Number(code)))
      .join("");
    if (![...characters].some((character) => /\p{L}|\p{N}/u.test(character) && font.charToGlyph(character).path.commands.length > 0)) {
      throw new Error("No usable text outlines");
    }
    return { format, characters } as const;
  } catch {
    throw new Error("The font could not be read or has no usable letters or numbers. Try another TTF or OTF file.");
  }
}

export async function loadFontFace(profile: Pick<FontProfile, "id" | "bytes">) {
  if (typeof FontFace === "undefined" || !document.fonts) {
    throw new Error("This browser cannot load personal fonts. Use a preset or a current browser.");
  }
  try {
    const isOpenType = profile.bytes.byteLength >= 4 && new DataView(profile.bytes).getUint32(0) === 0x4f54544f;
    const bytes = isOpenType
      ? (await import("./fontGeometry")).repairLegacyPersonalFont(profile.bytes)
      : profile.bytes;
    return await new FontFace(profileFamily(profile.id), bytes).load();
  } catch {
    throw new Error("The browser rejected this font. Try a different TTF or OTF file.");
  }
}

export async function prepareProfile(name: string, bytes: ArrayBuffer) {
  const trimmed = name.trim();
  if (!trimmed || trimmed.length > 80) throw new Error("Enter a font name up to 80 characters.");
  const metadata = await validateFont(bytes);
  const profile = { ...metadata, id: crypto.randomUUID(), name: trimmed, bytes };
  const face = await loadFontFace(profile);
  return { profile, face };
}
