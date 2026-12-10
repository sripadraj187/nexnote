import type { Bitmap, Point } from "./template";

type Edge = { from: number; to: number; direction: number; visited: boolean };

// Follow the boundary with ink on the right. Inner and outer boundaries then
// have opposite winding, and diagonal-only contacts stay separate.
export function traceContours({ width, height, pixels }: Bitmap): Point[][] {
  const stride = width + 1;
  const vertices = new Map<number, Edge[]>();
  const edges: Edge[] = [];
  function add(from: number, to: number, direction: number) {
    const edge = { from, to, direction, visited: false };
    edges.push(edge);
    const outgoing = vertices.get(from);
    if (outgoing) outgoing.push(edge);
    else vertices.set(from, [edge]);
  }
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const pixel = y * width + x;
      if (!pixels[pixel]) continue;
      const corner = y * stride + x;
      if (!y || !pixels[pixel - width]) add(corner, corner + 1, 0);
      if (x === width - 1 || !pixels[pixel + 1]) add(corner + 1, corner + stride + 1, 1);
      if (y === height - 1 || !pixels[pixel + width]) add(corner + stride + 1, corner + stride, 2);
      if (!x || !pixels[pixel - 1]) add(corner + stride, corner, 3);
    }
  }
  const contours: Point[][] = [];
  const turns = [1, 0, 3, 2];
  for (const start of edges) {
    if (start.visited) continue;
    const ring: Edge[] = [];
    let current: Edge | undefined = start;
    while (current && !current.visited) {
      const edge: Edge = current;
      edge.visited = true;
      ring.push(edge);
      const next = vertices.get(edge.to) ?? [];
      current = turns.map((turn) => next.find((item) => item.direction === (edge.direction + turn) % 4)).find(Boolean);
    }
    if (current !== start) throw new Error("Could not close a glyph outline. Try recropping that character.");
    const corners = ring.filter((edge, index) => edge.direction !== ring[(index + ring.length - 1) % ring.length].direction);
    if (corners.length >= 3) {
      contours.push(corners.map(({ from }) => ({ x: from % stride, y: Math.floor(from / stride) })));
    }
  }
  return contours;
}
