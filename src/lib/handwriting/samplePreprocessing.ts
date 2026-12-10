import { makeCanvas, grayscale } from "./photo";
import { adaptiveInk, type Bitmap } from "./template";

const MAX_SKEW_DEGREES = 12;

function paperBackground(gray: Uint8Array, width: number, height: number) {
  const tile = Math.max(32, Math.round(width / 28));
  const columns = Math.ceil(width / tile);
  const rows = Math.ceil(height / tile);
  const levels = new Float32Array(columns * rows);
  const values = new Uint16Array(256);
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      values.fill(0);
      const left = col * tile, top = row * tile;
      let count = 0;
      for (let y = top; y < Math.min(height, top + tile); y += 3) {
        for (let x = left; x < Math.min(width, left + tile); x += 3) {
          values[gray[y * width + x]]++;
          count++;
        }
      }
      let total = 0;
      let value = 255;
      for (; value > 0; value--) {
        total += values[value];
        if (total >= count * .22) break;
      }
      levels[row * columns + col] = value;
    }
  }
  const normalized = new Uint8Array(gray.length);
  const leftColumns = new Uint16Array(width);
  const fractions = new Float64Array(width);
  for (let x = 0; x < width; x++) {
    const column = Math.min(columns - 1, Math.max(0, x / tile - .5));
    leftColumns[x] = Math.floor(column);
    fractions[x] = column - leftColumns[x];
  }
  for (let y = 0; y < height; y++) {
    const gridY = Math.min(rows - 1, Math.max(0, y / tile - .5));
    const top = Math.floor(gridY), bottom = Math.min(rows - 1, top + 1);
    const v = gridY - top;
    for (let x = 0; x < width; x++) {
      const left = leftColumns[x], right = Math.min(columns - 1, left + 1);
      const u = fractions[x];
      const high = levels[top * columns + left] * (1 - u) + levels[top * columns + right] * u;
      const low = levels[bottom * columns + left] * (1 - u) + levels[bottom * columns + right] * u;
      const background = high * (1 - v) + low * v;
      const index = y * width + x;
      normalized[index] = Math.round(Math.min(255, gray[index] * 255 / Math.max(background, 85)));
    }
  }
  return normalized;
}

export function sampleMask(gray: Uint8Array, width: number, height: number, ruled = true): Bitmap {
  const normalized = paperBackground(gray, width, height);
  const mask = adaptiveInk(normalized, width, height, 239);
  if (!ruled) return mask;
  const { pixels } = mask;
  const clear = pixels.slice();
  // Only thin, page-wide rules qualify. Keep vertical ink crossing the line.
  let start = -1;
  for (let y = 0; y <= height; y++) {
    let count = 0, first = width, last = -1;
    if (y < height) {
      for (let x = 0; x < width; x++) {
        if (!pixels[y * width + x]) continue;
        count++;
        first = Math.min(x, first);
        last = x;
      }
    }
    if (count >= width * .42 && last - first >= width * .75) {
      if (start < 0) start = y;
      continue;
    }
    if (start < 0) continue;
    if (y - start <= Math.max(2, Math.round(height * .006))) {
      for (let x = 0; x < width; x++) {
        // Preserve endpoints on either edge of the rule, including ascenders
        // that stop at the baseline.
        const above = start > 0 && normalized[(start - 1) * width + x] < 223;
        const below = y < height && normalized[y * width + x] < 223;
        if (!above && !below) {
          for (let row = start; row < y; row++) clear[row * width + x] = 0;
          continue;
        }
        // A long rule can lower the threshold for nearby pixels. Restore
        // supported handwriting just outside the rule as well as on it.
        for (let row = Math.max(0, start - 4); row < Math.min(height, y + 4); row++) {
          if (normalized[row * width + x] < 223) clear[row * width + x] = 1;
        }
      }
    }
    start = -1;
  }
  return { ...mask, pixels: clear };
}

// Compare how strongly ink projects onto horizontal rows at nearby angles.
export function estimatePageSkew({ width, height, pixels }: Bitmap) {
  const step = Math.max(2, Math.ceil(Math.max(width, height) / 500));
  const points: number[] = [];
  let minX = width, maxX = 0;
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      if (!pixels[y * width + x]) continue;
      points.push(x, y);
      minX = Math.min(x, minX);
      maxX = Math.max(x, maxX);
    }
  }
  if (points.length < 250 || maxX - minX < width * .18) return 0;
  const extra = Math.ceil(width * .25);
  const bins = new Uint32Array(Math.ceil((height + extra * 2) / step) + 2);
  function alignment(degrees: number) {
    const slope = Math.tan(degrees * Math.PI / 180);
    bins.fill(0);
    for (let index = 0; index < points.length; index += 2) {
      bins[Math.floor((points[index + 1] - slope * points[index] + extra) / step)]++;
    }
    let value = 0;
    for (const count of bins) value += count * count;
    return value;
  }
  const normal = alignment(0);
  let best = normal, angle = 0;
  for (let degrees = -MAX_SKEW_DEGREES; degrees <= MAX_SKEW_DEGREES; degrees += 2) {
    const score = alignment(degrees);
    if (score > best) { best = score; angle = degrees; }
  }
  const coarse = angle;
  for (let degrees = coarse - 1.5; degrees <= coarse + 1.5; degrees += .5) {
    if (Math.abs(degrees) > MAX_SKEW_DEGREES) continue;
    const score = alignment(degrees);
    if (score > best) { best = score; angle = degrees; }
  }
  if (Math.abs(angle) < 1 || best < normal * 1.1) return 0;
  return angle;
}

export function sampleInk(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("2d");
  if (!context) throw new Error("This browser could not read the sample image.");
  const image = context.getImageData(0, 0, canvas.width, canvas.height);
  return sampleMask(grayscale(image), canvas.width, canvas.height);
}

export function straightenSample(source: HTMLCanvasElement, skew: number) {
  const angle = -skew * Math.PI / 180;
  const cos = Math.cos(angle), sin = Math.abs(Math.sin(angle));
  const { canvas, context } = makeCanvas(
    Math.ceil(source.width * cos + source.height * sin),
    Math.ceil(source.height * cos + source.width * sin),
  );
  context.translate(canvas.width / 2, canvas.height / 2);
  context.rotate(angle);
  context.drawImage(source, -source.width / 2, -source.height / 2);
  return canvas;
}
