import type { GraphBlock as GraphBlockType } from "@/types/notebook";

const colors = ["#376a53", "#a45a37", "#496b92", "#855479", "#4f7779", "#8b6a38"];
const ink = "#514539";
const grid = "#e2dacf";
const width = 520;
const height = 310;
const left = 74;
const right = 495;
const top = 19;
const bottom = 245;

function formatNumber(value: number) {
  return String(Number(value.toPrecision(4)));
}

function axis(values: number[], includeZero: boolean, start: number, end: number) {
  // Scale before subtraction so that large, finite values still give a finite range.
  const normalization = Math.max(...values.map(Math.abs)) || 1;
  const scores = values.map((value) => value / normalization);
  if (includeZero) scores.push(0);
  let min = Math.min(...scores);
  let max = Math.max(...scores);
  if (min === max) {
    min -= 0.1;
    max += 0.1;
  }
  return {
    position: (value: number) => start + ((value / normalization - min) / (max - min)) * (end - start),
    ticks: [0, 0.25, 0.5, 0.75, 1].map((fraction) => ({
      position: start + fraction * (end - start),
      label: formatNumber((min * (1 - fraction) + max * fraction) * normalization),
    })),
  };
}

function seriesColor(color: string | undefined, index: number) {
  return color && /^#[0-9a-f]{3}(?:[0-9a-f]{3})?$/i.test(color) ? color : colors[index % colors.length];
}

function Legend({ entries }: { entries: { label: string; color: string }[] }) {
  return <ul className="flex flex-wrap justify-center gap-x-3 gap-y-1 px-3 pb-3 text-xs text-slate-600">
    {entries.map(({ label, color }, index) => (
      <li key={index} className="flex items-center gap-1.5">
        <span className="size-2.5 shrink-0 rounded-sm" style={{ backgroundColor: color }} aria-hidden="true" />{label}
      </li>
    ))}
  </ul>;
}

function PieChart({ block }: { block: GraphBlockType }) {
  const { labels = [], datasets } = block.data;
  const values = datasets[0]?.data ?? [];
  const max = Math.max(...values, 0);
  if (datasets.length !== 1 || max <= 0 || values.some((value) => !Number.isFinite(value) || value < 0)) {
    return <p className="p-3 text-sm text-center text-slate-600">Pie chart data is unavailable.</p>;
  }

  const scaled = values.map((value) => value / max);
  const total = scaled.reduce((sum, value) => sum + value, 0);
  const count = scaled.filter((value) => value > 0).length;
  const point = (angle: number) => [130 + 95 * Math.cos(angle), 118 + 95 * Math.sin(angle)];
  const angles = scaled.reduce<number[]>((bounds, value) => {
    bounds.push(bounds[bounds.length - 1] + (value / total) * 2 * Math.PI);
    return bounds;
  }, [-Math.PI / 2]);
  return <>
    <svg viewBox="0 0 260 236" xmlns="http://www.w3.org/2000/svg" className="mx-auto block w-full max-w-[18rem]" role="img" aria-label={block.title ?? "Pie chart"}>
      {scaled.map((value, index) => {
        if (value === 0) return null;
        const color = colors[index % colors.length];
        const sweep = angles[index + 1] - angles[index];
        const from = point(angles[index]);
        const to = point(angles[index + 1]);
        return count === 1 ? <circle key={index} cx="130" cy="118" r="95" fill={color} /> : (
          <path key={index} d={`M 130 118 L ${from.join(" ")} A 95 95 0 ${sweep > Math.PI ? 1 : 0} 1 ${to.join(" ")} Z`} fill={color} stroke="#fffdf7" strokeWidth="2" />
        );
      })}
    </svg>
    <Legend entries={values.map((value, index) => ({ label: `${labels[index] ?? `Slice ${index + 1}`} (${value})`, color: colors[index % colors.length] }))} />
  </>;
}

function CartesianChart({ block }: { block: GraphBlockType }) {
  const { labels = [], datasets, xLabel, yLabel } = block.data;
  const bars = block.graphType === "bar";
  const categories = Math.max(labels.length, ...datasets.map(({ data }) => data.length));
  const numericLabels = labels.length === categories && labels.length > 0 && labels.every((label) => label.trim() !== "" && Number.isFinite(Number(label)));
  const numericX = !bars && (datasets.some(({ xValues }) => xValues?.length) || numericLabels);
  const series = datasets.map((dataset, index) => ({
    label: dataset.label,
    color: seriesColor(dataset.color, index),
    points: dataset.data.map((y, pointIndex) => ({
      x: numericX ? dataset.xValues?.[pointIndex] ?? (numericLabels ? Number(labels[pointIndex]) : pointIndex) : pointIndex,
      y,
    })).filter(({ x, y }) => Number.isFinite(x) && Number.isFinite(y)),
  }));
  const points = series.flatMap(({ points }) => points);
  if (points.length === 0) return <p className="p-3 text-sm text-center text-slate-600">Chart data is unavailable.</p>;

  const yAxis = axis(points.map(({ y }) => y), bars, bottom, top);
  const xAxis = numericX ? axis(points.map(({ x }) => x), false, left, right) : undefined;
  const groupWidth = (right - left) / categories;
  const barWidth = groupWidth * 0.8 / series.length;
  const categoryPosition = (index: number) => bars
    ? left + groupWidth * (index + 0.5)
    : categories === 1 ? (left + right) / 2 : left + ((right - left) * index) / (categories - 1);
  const xPosition = xAxis?.position ?? categoryPosition;
  const zero = yAxis.position(0);
  const ticks = xAxis?.ticks ?? Array.from({ length: categories }, (_, index) => ({
    position: categoryPosition(index),
    label: labels[index] ?? String(index),
  })).filter((_, index) => index % Math.ceil(categories / 7) === 0 || index === categories - 1);

  return <>
    <svg viewBox={`0 0 ${width} ${height}`} xmlns="http://www.w3.org/2000/svg" className="mx-auto block w-full max-w-[38rem]" role="img" aria-label={block.title ?? `${block.graphType} chart`} fontFamily="system-ui, sans-serif" fontSize="13" fill={ink}>
      {yAxis.ticks.map(({ position, label }) => <g key={position}>
        <line x1={left} x2={right} y1={position} y2={position} stroke={grid} />
        <text x={left - 7} y={position + 4} textAnchor="end">{label}</text>
      </g>)}
      <path d={`M ${left} ${top} V ${bottom} H ${right}`} fill="none" stroke={ink} />
      {zero > top && zero < bottom && <line x1={left} x2={right} y1={zero} y2={zero} stroke={ink} />}
      {ticks.map(({ position, label }, index) => <g key={index}>
        <line x1={position} x2={position} y1={bottom} y2={bottom + 4} stroke={ink} />
        <text x={position} y={bottom + 20} textAnchor="middle"><title>{label}</title>{label.length > 13 ? `${label.slice(0, 12)}…` : label}</text>
      </g>)}
      {xLabel && <text x={(left + right) / 2} y={299} textAnchor="middle">{xLabel}</text>}
      {yLabel && <text x="17" y={(top + bottom) / 2} textAnchor="middle" transform={`rotate(-90 17 ${(top + bottom) / 2})`}>{yLabel}</text>}
      {series.map(({ label, color, points }, seriesIndex) => (
        <g key={seriesIndex}>
          {block.graphType === "line" && <polyline points={points.map(({ x, y }) => `${xPosition(x)},${yAxis.position(y)}`).join(" ")} fill="none" stroke={color} strokeWidth="2.5" />}
          {points.map(({ x, y }, index) => {
            const center = xPosition(x);
            const ordinate = yAxis.position(y);
            const text = `${label} (${numericX ? x : labels[x] ?? x}): ${y}`;
            return bars ? (
              <rect key={index} x={center + (seriesIndex - series.length / 2) * barWidth} y={Math.min(zero, ordinate)} width={barWidth} height={Math.abs(ordinate - zero)} fill={color}>
                <title>{text}</title>
              </rect>
            ) : (
              <circle key={index} cx={center} cy={ordinate} r={block.graphType === "scatter" ? 4 : 2.8} fill={color}><title>{text}</title></circle>
            );
          })}
        </g>
      ))}
    </svg>
    <Legend entries={series} />
  </>;
}

export function GraphBlock({ block, className = "" }: { block: GraphBlockType; className?: string }) {
  return (
    <figure className={`my-4 break-inside-avoid ${className}`}>
      {block.title && <figcaption className="mb-2 text-center text-xs font-semibold uppercase tracking-wide text-slate-500">{block.title}</figcaption>}
      <div className="rounded-lg border border-slate-200 bg-[#fffdf7] p-2">
        {block.graphType === "pie" ? <PieChart block={block} /> : <CartesianChart block={block} />}
      </div>
    </figure>
  );
}
