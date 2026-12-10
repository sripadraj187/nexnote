export function BinaryTreeDiagram() {
  return (
    <svg
      viewBox="0 0 440 260"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full max-w-sm mx-auto"
      aria-label="Binary Search Tree Diagram"
      role="img"
    >
      <text
        x="220"
        y="22"
        fontSize="12"
        fill="#1e40af"
        textAnchor="middle"
        fontFamily="Inter, sans-serif"
        fontWeight="700"
      >
        Binary Search Tree (Searching for 7)
      </text>

      {/* Edges */}
      {/* Root (8) to Left (3) and Right (10) */}
      <line x1="220" y1="55" x2="130" y2="115" stroke="#2563eb" strokeWidth="2.5" />
      <line x1="220" y1="55" x2="310" y2="115" stroke="#94a3b8" strokeWidth="1.5" />

      {/* (3) to (1) and (6) */}
      <line x1="130" y1="115" x2="80" y2="175" stroke="#94a3b8" strokeWidth="1.5" />
      <line x1="130" y1="115" x2="180" y2="175" stroke="#2563eb" strokeWidth="2.5" />

      {/* (10) to (14) */}
      <line x1="310" y1="115" x2="360" y2="175" stroke="#94a3b8" strokeWidth="1.5" />

      {/* (6) to (4) and (7) */}
      <line x1="180" y1="175" x2="150" y2="225" stroke="#94a3b8" strokeWidth="1.5" />
      <line x1="180" y1="175" x2="210" y2="225" stroke="#16a34a" strokeWidth="3" />

      {/* Node: Root 8 */}
      <circle cx="220" cy="55" r="18" fill="#dbeafe" stroke="#2563eb" strokeWidth="2.5" />
      <text x="220" y="60" fontSize="12" fill="#1e3a8a" textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="bold">8</text>

      {/* Node: 3 */}
      <circle cx="130" cy="115" r="18" fill="#dbeafe" stroke="#2563eb" strokeWidth="2.5" />
      <text x="130" y="120" fontSize="12" fill="#1e3a8a" textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="bold">3</text>

      {/* Node: 10 */}
      <circle cx="310" cy="115" r="18" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.5" />
      <text x="310" y="120" fontSize="12" fill="#475569" textAnchor="middle" fontFamily="Inter, sans-serif">10</text>

      {/* Node: 1 */}
      <circle cx="80" cy="175" r="16" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.5" />
      <text x="80" y="180" fontSize="11" fill="#475569" textAnchor="middle" fontFamily="Inter, sans-serif">1</text>

      {/* Node: 6 */}
      <circle cx="180" cy="175" r="18" fill="#dbeafe" stroke="#2563eb" strokeWidth="2.5" />
      <text x="180" y="180" fontSize="12" fill="#1e3a8a" textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="bold">6</text>

      {/* Node: 14 */}
      <circle cx="360" cy="175" r="16" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.5" />
      <text x="360" y="180" fontSize="11" fill="#475569" textAnchor="middle" fontFamily="Inter, sans-serif">14</text>

      {/* Node: 4 */}
      <circle cx="150" cy="225" r="14" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.5" />
      <text x="150" y="229" fontSize="10" fill="#475569" textAnchor="middle" fontFamily="Inter, sans-serif">4</text>

      {/* Target Node: 7 (Found!) */}
      <circle cx="210" cy="225" r="16" fill="#dcfce7" stroke="#16a34a" strokeWidth="3" />
      <text x="210" y="230" fontSize="11" fill="#15803d" textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="bold">7</text>

      {/* Callouts */}
      <rect x="250" y="42" width="105" height="22" rx="4" fill="#eff6ff" stroke="#bfdbfe" />
      <text x="255" y="57" fontSize="9" fill="#1e40af" fontFamily="Inter, sans-serif">7 &lt; 8 → Go Left</text>

      <rect x="15" y="102" width="100" height="22" rx="4" fill="#eff6ff" stroke="#bfdbfe" />
      <text x="20" y="117" fontSize="9" fill="#1e40af" fontFamily="Inter, sans-serif">7 &gt; 3 → Go Right</text>

      <rect x="240" y="215" width="105" height="22" rx="4" fill="#f0fdf4" stroke="#86efac" />
      <text x="245" y="230" fontSize="9" fill="#166534" fontFamily="Inter, sans-serif" fontWeight="600">7 == 7 ✓ Found!</text>
    </svg>
  );
}
