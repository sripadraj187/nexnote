import { adaptiveInk, projectiveMap, registrationCorners, TEMPLATE, type Corners, type Point } from "./template";

const MAX_PHOTO_BYTES = 15 * 1024 * 1024;

export async function photoCanvas(file: File, limit = 1800) {
  if (!["image/jpeg", "image/png"].includes(file.type) || file.size > MAX_PHOTO_BYTES) {
    throw new Error("Choose a JPG or PNG photograph under 15 MB.");
  }
  if (typeof createImageBitmap === "undefined") {
    throw new Error("This browser cannot process template photos. Try a current browser or import a font.");
  }
  let image: ImageBitmap;
  try { image = await createImageBitmap(file); }
  catch { throw new Error("This image could not be opened. Try a new JPG or PNG."); }
  try {
    const scale = Math.min(1, limit / Math.max(image.width, image.height));
    const { canvas, context } = makeCanvas(Math.round(image.width * scale), Math.round(image.height * scale));
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas;
  } finally { image.close(); }
}

export function makeCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("This browser cannot process canvas images. Try importing an existing font.");
  context.fillStyle = "white";
  context.fillRect(0, 0, width, height);
  return { canvas, context };
}

export function rotatePhoto(photo: HTMLCanvasElement, clockwise: boolean) {
  const { canvas, context } = makeCanvas(photo.height, photo.width);
  context.translate(canvas.width / 2, canvas.height / 2);
  context.rotate(clockwise ? Math.PI / 2 : -Math.PI / 2);
  context.drawImage(photo, -photo.width / 2, -photo.height / 2);
  return canvas;
}

export function grayscale(data: ImageData) {
  const gray = new Uint8Array(data.width * data.height);
  for (let i = 0; i < gray.length; i++) {
    const offset = i * 4;
    gray[i] = Math.round(data.data[offset] * .299 + data.data[offset + 1] * .587 + data.data[offset + 2] * .114);
  }
  return gray;
}

export function detectMarkers(photo: HTMLCanvasElement): Corners | null {
  const scale = Math.min(1, 650 / Math.max(photo.width, photo.height));
  const { canvas, context } = makeCanvas(Math.round(photo.width * scale), Math.round(photo.height * scale));
  const { width, height } = canvas;
  context.drawImage(photo, 0, 0, width, height);
  const gray = grayscale(context.getImageData(0, 0, width, height));
  const minimumSize = Math.max(4, Math.min(width, height) * .009);
  const maximumSize = Math.min(width, height) * .075;
  const stack = new Int32Array(gray.length);
  const candidates: Point[] = [];
  for (let start = 0; start < gray.length; start++) {
    if (gray[start] > 100) continue;
    let end = 1;
    stack[0] = start;
    gray[start] = 255;
    let minX = width, minY = height, maxX = 0, maxY = 0;
    for (let cursor = 0; cursor < end; cursor++) {
      const index = stack[cursor];
      const x = index % width;
      const y = Math.floor(index / width);
      minX = Math.min(minX, x); minY = Math.min(minY, y);
      maxX = Math.max(maxX, x); maxY = Math.max(maxY, y);
      for (const next of [x > 0 ? index - 1 : -1, x < width - 1 ? index + 1 : -1, index - width, index + width]) {
        if (next < 0 || next >= gray.length || gray[next] > 100) continue;
        gray[next] = 255;
        stack[end++] = next;
      }
    }
    const w = maxX - minX + 1;
    const h = maxY - minY + 1;
    if (w >= minimumSize && h >= minimumSize && w <= maximumSize && h <= maximumSize &&
        w / h > .55 && w / h < 1.8 && end / (w * h) > .65) {
      candidates.push({ x: (minX + maxX + 1) / (2 * scale), y: (minY + maxY + 1) / (2 * scale) });
    }
  }
  const ideal = registrationCorners(photo.width, photo.height);
  const corners = ideal.map(({ x, y }, index) => {
    const left = index === 0 || index === 3;
    const top = index < 2;
    return candidates.filter((point) => (point.x < photo.width * .5) === left &&
      (point.y < photo.height * .5) === top &&
      Math.abs(point.x - x) < photo.width * .32 && Math.abs(point.y - y) < photo.height * .29)
      .sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
  });
  return corners.every(Boolean) ? corners as Corners : null;
}

export function alignedInk(photo: HTMLCanvasElement, corners: Corners, cutoff: number) {
  const map = projectiveMap(corners);
  const { width, height, markerInset } = TEMPLATE;
  const source = grayscale(photo.getContext("2d")!.getImageData(0, 0, photo.width, photo.height));
  const gray = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) {
    const v = (y - markerInset) / (height - 2 * markerInset);
    for (let x = 0; x < width; x++) {
      const u = (x - markerInset) / (width - 2 * markerInset);
      const pixel = map(u, v);
      const sx = Math.round(pixel.x);
      const sy = Math.round(pixel.y);
      gray[y * width + x] = sx >= 0 && sy >= 0 && sx < photo.width && sy < photo.height
        ? source[sy * photo.width + sx] : 255;
    }
  }
  // Blurred, low-contrast photos frequently hide the black registration marks.
  const markerContrast = registrationCorners(width, height).filter(({ x, y }) => {
    const center = gray[y * width + x];
    return center < 145 && gray[y * width + x + (x < width / 2 ? 17 : -17)] - center > 40;
  }).length;
  if (markerContrast < 3) {
    throw new Error("The registration marks are unclear or misaligned. Place the markers at the centres of the black squares, or retake the photo in brighter light.");
  }
  return adaptiveInk(gray, width, height, cutoff);
}
