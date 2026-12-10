// A shared printed motif for the cover and notebook endpapers.
export function OrbitPrint() {
  return (
    <svg viewBox="0 0 240 160" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1.1" transform="translate(120 80) rotate(-27)">
        {Array.from({length: 17}, (_, i) => (
          <ellipse key={i} rx="102" ry="35" transform={`rotate(${(i - 8) * 4.8})`} />
        ))}
        <circle r="4" fill="currentColor" />
      </g>
    </svg>
  );
}
