"use client";

import { GraphBlock as GraphBlockType } from "@/types/notebook";

const DEFAULT_COLORS = ["#6366f1", "#f59e0b", "#22c55e", "#3b82f6"];

interface GraphBlockProps {
  block: GraphBlockType;
  className?: string;
}

export function GraphBlock({ block, className = "" }: GraphBlockProps) {
  const { labels = [], datasets } = block.data;
  const maxVal = Math.max(...datasets.flatMap((d) => d.data), 1);
  const width = 320;
  const height = 180;
  const pad = { top: 16, right: 16, bottom: 28, left: 36 };
  const chartW = width - pad.left - pad.right;
  const chartH = height - pad.top - pad.bottom;

  const barCount = labels.length || datasets[0]?.data.length || 0;
  const groupWidth = barCount > 0 ? chartW / barCount : chartW;

  return (
    <figure className={`my-4 ${className}`}>
      {block.title && (
        <figcaption className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2 text-center">
          {block.title}
        </figcaption>
      )}
      <div className="rounded-lg border border-slate-200 bg-white p-3 overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full max-w-md mx-auto"
          role="img"
          aria-label={block.title ?? "Chart"}
        >
          {/* Axes */}
          <line
            x1={pad.left}
            y1={pad.top + chartH}
            x2={pad.left + chartW}
            y2={pad.top + chartH}
            stroke="#cbd5e1"
            strokeWidth={1}
          />
          <line
            x1={pad.left}
            y1={pad.top}
            x2={pad.left}
            y2={pad.top + chartH}
            stroke="#cbd5e1"
            strokeWidth={1}
          />

          {block.graphType === "line" &&
            datasets.map((ds, di) => {
              const color = ds.color ?? DEFAULT_COLORS[di % DEFAULT_COLORS.length];
              const points = ds.data.map((val, i) => {
                const x =
                  pad.left +
                  (ds.data.length <= 1 ? chartW / 2 : (i / (ds.data.length - 1)) * chartW);
                const y = pad.top + chartH - (val / maxVal) * chartH;
                return `${x},${y}`;
              });
              return (
                <polyline
                  key={di}
                  fill="none"
                  stroke={color}
                  strokeWidth={2}
                  points={points.join(" ")}
                />
              );
            })}

          {(block.graphType === "bar" || block.graphType === "pie") &&
            datasets.map((ds, di) => {
              const color = ds.color ?? DEFAULT_COLORS[di % DEFAULT_COLORS.length];
              return ds.data.map((val, i) => {
                const barW = Math.max(8, groupWidth / datasets.length - 4);
                const x =
                  pad.left +
                  i * groupWidth +
                  di * barW +
                  (groupWidth - datasets.length * barW) / 2;
                const h = (val / maxVal) * chartH;
                const y = pad.top + chartH - h;
                return (
                  <rect
                    key={`${di}-${i}`}
                    x={x}
                    y={y}
                    width={barW}
                    height={h}
                    fill={color}
                    rx={2}
                  />
                );
              });
            })}

          {labels.map((label, i) => (
            <text
              key={label + i}
              x={pad.left + i * groupWidth + groupWidth / 2}
              y={height - 8}
              textAnchor="middle"
              className="fill-slate-500 text-[9px]"
            >
              {label}
            </text>
          ))}
        </svg>
        <div className="flex flex-wrap justify-center gap-3 mt-2">
          {datasets.map((ds, i) => (
            <span key={i} className="flex items-center gap-1.5 text-xs text-slate-600">
              <span
                className="w-2.5 h-2.5 rounded-sm"
                style={{ background: ds.color ?? DEFAULT_COLORS[i % DEFAULT_COLORS.length] }}
              />
              {ds.label}
            </span>
          ))}
        </div>
      </div>
    </figure>
  );
}
