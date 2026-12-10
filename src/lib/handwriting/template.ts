export const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
export const CHARACTERS = [...ALPHABET, ..."!?\"'.,:;-_()[]{}&@#%/\\=+<>*^|~", ..."±×÷−≠≤≥√∞∑∫π°"];

export const TEMPLATE = {
  width: 960, height: 1260, columns: 10,
  x: 55, y: 170, cellWidth: 85, cellHeight: 90,
  markerInset: 28, markerSize: 24,
};

export type Point = { x: number; y: number };
export type Corners = [Point, Point, Point, Point];
export type Crop = { x: number; y: number; width: number; height: number };
export type Bitmap = { width: number; height: number; pixels: Uint8Array<ArrayBufferLike> };
export interface CharacterCell extends Crop { character: string; baseline: number }

export function cellFor(index: number): CharacterCell {
  return {
    character: CHARACTERS[index],
    x: TEMPLATE.x + (index % TEMPLATE.columns) * TEMPLATE.cellWidth + 3,
    y: TEMPLATE.y + Math.floor(index / TEMPLATE.columns) * TEMPLATE.cellHeight + 21,
    width: TEMPLATE.cellWidth - 6,
    height: TEMPLATE.cellHeight - 24,
    baseline: 48,
  };
}

export function registrationCorners(width: number, height: number): Corners {
  const x = width * TEMPLATE.markerInset / TEMPLATE.width;
  const y = height * TEMPLATE.markerInset / TEMPLATE.height;
  return [{ x, y }, { x: width - x, y }, { x: width - x, y: height - y }, { x, y: height - y }];
}

export function projectiveMap(corners: Corners) {
  const [tl, tr, br, bl] = corners;
  const areaSigns = corners.map((point, index) => {
    const next = corners[(index + 1) % 4];
    const after = corners[(index + 2) % 4];
    return (next.x - point.x) * (after.y - next.y) - (next.y - point.y) * (after.x - next.x);
  });
  if (areaSigns.some((area) => area < 10)) {
    throw new Error("Set the four markers in clockwise order, starting at the top left.");
  }
  const dx1 = tr.x - br.x;
  const dx2 = bl.x - br.x;
  const dx3 = tl.x - tr.x + br.x - bl.x;
  const dy1 = tr.y - br.y;
  const dy2 = bl.y - br.y;
  const dy3 = tl.y - tr.y + br.y - bl.y;
  const determinant = dx1 * dy2 - dx2 * dy1;
  if (Math.abs(determinant) < 1) throw new Error("The registration markers are too close together.");
  const g = (dx3 * dy2 - dx2 * dy3) / determinant;
  const h = (dx1 * dy3 - dx3 * dy1) / determinant;
  return (u: number, v: number): Point => {
    const scale = 1 + g * u + h * v;
    return {
      x: ((tr.x - tl.x + g * tr.x) * u + (bl.x - tl.x + h * bl.x) * v + tl.x) / scale,
      y: ((tr.y - tl.y + g * tr.y) * u + (bl.y - tl.y + h * bl.y) * v + tl.y) / scale,
    };
  };
}

export function adaptiveInk(gray: Uint8Array<ArrayBufferLike>, width: number, height: number, cutoff: number): Bitmap {
  const stride = width + 1;
  const sum = new Uint32Array(stride * (height + 1));
  for (let y = 0; y < height; y++) {
    let running = 0;
    for (let x = 0; x < width; x++) {
      running += gray[y * width + x];
      sum[(y + 1) * stride + x + 1] = running + sum[y * stride + x + 1];
    }
  }
  const pixels = new Uint8Array(width * height);
  const radius = Math.max(4, Math.round(width / 55));
  for (let y = 0; y < height; y++) {
    const top = Math.max(0, y - radius);
    const bottom = Math.min(height, y + radius + 1);
    for (let x = 0; x < width; x++) {
      const left = Math.max(0, x - radius);
      const right = Math.min(width, x + radius + 1);
      const average = (sum[bottom * stride + right] - sum[top * stride + right] - sum[bottom * stride + left] + sum[top * stride + left]) / ((right - left) * (bottom - top));
      const position = y * width + x;
      pixels[position] = Number(gray[position] < cutoff && (gray[position] < 85 || gray[position] < average - 18));
    }
  }
  return { width, height, pixels };
}

export function cropInk(bitmap: Bitmap, crop: Crop): Bitmap {
  const { x, y, width, height } = crop;
  const pixels = new Uint8Array(width * height);
  for (let row = 0; row < height; row++) {
    const start = (y + row) * bitmap.width + x;
    pixels.set(bitmap.pixels.subarray(start, start + width), row * width);
  }
  // Isolated pixels are noise. Larger detached dots, accents and strokes are retained.
  const clean = pixels.slice();
  for (let row = 0; row < height; row++) {
    for (let col = 0; col < width; col++) {
      const i = row * width + col;
      if (!pixels[i]) continue;
      let neighbor = false;
      for (let dy = -1; dy <= 1 && !neighbor; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if ((!dx && !dy) || col + dx < 0 || col + dx >= width || row + dy < 0 || row + dy >= height) continue;
          if (pixels[(row + dy) * width + col + dx]) { neighbor = true; break; }
        }
      }
      if (!neighbor) clean[i] = 0;
    }
  }
  return { width, height, pixels: clean };
}

export function inkBounds(bitmap: Bitmap): Crop | null {
  let minX = bitmap.width, minY = bitmap.height, maxX = -1, maxY = -1, count = 0;
  bitmap.pixels.forEach((ink, index) => {
    if (!ink) return;
    count++;
    const x = index % bitmap.width;
    const y = Math.floor(index / bitmap.width);
    minX = Math.min(minX, x); maxX = Math.max(maxX, x);
    minY = Math.min(minY, y); maxY = Math.max(maxY, y);
  });
  if (count < 5 || count > bitmap.width * bitmap.height * .72) return null;
  return { x: minX, y: minY, width: maxX - minX + 1, height: maxY - minY + 1 };
}
