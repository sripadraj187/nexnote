import { adaptiveInk, cellFor, cropInk, type Bitmap, type Crop } from "./template";
import { grayscale, makeCanvas, photoCanvas } from "./photo";

export interface GlyphSample {
  character: string;
  bitmap: Bitmap;
  baseline: number;
}

export function extractGlyph(page: Bitmap, index: number, inset = [0, 0, 0, 0], baselineShift = 0): GlyphSample {
  const cell = cellFor(index);
  const [left, top, right, bottom] = inset;
  const x = Math.max(0, cell.x + left);
  const y = Math.max(0, cell.y + top);
  const crop: Crop = {
    x, y,
    width: Math.max(3, Math.min(page.width, cell.x + cell.width - right) - x),
    height: Math.max(3, Math.min(page.height, cell.y + cell.height - bottom) - y),
  };
  return {
    character: cell.character,
    bitmap: cropInk(page, crop),
    baseline: cell.y + cell.baseline - crop.y + baselineShift,
  };
}

export async function replaceGlyph(file: File, index: number): Promise<GlyphSample> {
  const photo = await photoCanvas(file, 500);
  const cell = cellFor(index);
  const { context } = makeCanvas(cell.width, cell.height);
  const scale = Math.min((cell.width - 8) / photo.width, (cell.height - 8) / photo.height);
  context.drawImage(photo, 4, 4, photo.width * scale, photo.height * scale);
  const gray = grayscale(context.getImageData(0, 0, cell.width, cell.height));
  const bitmap = adaptiveInk(gray, cell.width, cell.height, 173);
  return {
    character: cell.character,
    bitmap: cropInk(bitmap, { x: 0, y: 0, width: cell.width, height: cell.height }),
    baseline: cell.baseline,
  };
}
