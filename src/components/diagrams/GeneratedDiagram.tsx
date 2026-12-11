import type { DiagramDrawing, DiagramElement } from "@/lib/validation/diagram";
import { DIAGRAM_HEIGHT, DIAGRAM_WIDTH } from "@/lib/notebook/diagramGeometry";

const palette = {
  neutral: { ink: "#3b342b", wash: "#efe9d9" },
  accent: { ink: "#355647", wash: "#dcebe1" },
  secondary: { ink: "#795030", wash: "#f3e5d4" },
};

type Point = [number, number];

function formatLabel(text: string) {
  return text.replace(/\\(?:[,;:]|quad)\s*/g, " ")
    .replace(/_\{(\d+)\}|_(\d)/g, (_match, group?: string, digit?: string) =>
      (group ?? digit ?? "").replace(/\d/g, value => "₀₁₂₃₄₅₆₇₈₉"[Number(value)]));
}

function Arrowhead({ from, to, color }: { from: Point; to: Point; color: string }) {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const length = Math.hypot(dx, dy);
  if (length === 0) return null;

  const depth = Math.min(11, length);
  const ux = dx / length;
  const uy = dy / length;
  const x = to[0] - depth * ux;
  const y = to[1] - depth * uy;
  const halfWidth = depth / 2;
  return <polygon fill={color} points={`${to[0]},${to[1]} ${x - uy * halfWidth},${y + ux * halfWidth} ${x + uy * halfWidth},${y - ux * halfWidth}`} />;
}

function DiagramMark({ element }: { element: DiagramElement }) {
  const { ink, wash } = palette[element.tone ?? "neutral"];
  const stroke = { stroke: ink, strokeWidth: 2, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

  switch (element.type) {
    case "rect":
      return <rect x={element.x} y={element.y} width={element.width} height={element.height} fill={element.fill ? wash : "none"} {...stroke} />;
    case "ellipse":
      return <ellipse cx={element.cx} cy={element.cy} rx={element.rx} ry={element.ry} fill={element.fill ? wash : "none"} {...stroke} />;
    case "polygon":
      return <polygon points={element.points.map(([x, y]) => `${x},${y}`).join(" ")} fill={element.fill ? wash : "none"} {...stroke} />;
    case "polyline": {
      const end = element.points[element.points.length - 1];
      const beforeEnd = element.points.findLast((point) => point[0] !== end[0] || point[1] !== end[1]);
      return <>
        <polyline points={element.points.map(([x, y]) => `${x},${y}`).join(" ")} fill="none" strokeDasharray={element.dashed ? "6 5" : undefined} {...stroke} />
        {element.arrow && beforeEnd && <Arrowhead from={beforeEnd} to={end} color={ink} />}
      </>;
    }
    case "curve": {
      const [x, y] = element.from;
      const [cx, cy] = element.control;
      const [tx, ty] = element.to;
      return <>
        <path d={`M ${x} ${y} Q ${cx} ${cy} ${tx} ${ty}`} fill="none" strokeDasharray={element.dashed ? "6 5" : undefined} {...stroke} />
        {element.arrow && <Arrowhead from={cx === tx && cy === ty ? element.from : element.control} to={element.to} color={ink} />}
      </>;
    }
    case "label":
      return <text x={element.x} y={element.y} textAnchor={element.anchor ?? "middle"} fill={ink}>{formatLabel(element.text)}</text>;
  }
}

export function GeneratedDiagram({ drawing, title, description }: { drawing: DiagramDrawing; title?: string; description?: string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-[#fffdf7] px-2 py-2 sm:px-3">
      <svg
        viewBox={`0 0 ${DIAGRAM_WIDTH} ${DIAGRAM_HEIGHT}`}
        xmlns="http://www.w3.org/2000/svg"
        className="mx-auto block w-full max-w-[40rem]"
        role="img"
        aria-label={title ?? "Notebook diagram"}
        fontFamily="system-ui, sans-serif"
        fontSize={17}
        fontWeight={550}
      >
        {description && <desc>{description}</desc>}
        {drawing.elements.map((element, index) => element.type !== "label" && <DiagramMark key={index} element={element} />)}
        {drawing.elements.map((element, index) => element.type === "label" && <DiagramMark key={index} element={element} />)}
      </svg>
    </div>
  );
}
