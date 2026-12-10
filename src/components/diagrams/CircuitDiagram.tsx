export function CircuitDiagram() {
  return (
    <svg
      viewBox="0 0 400 280"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full max-w-sm mx-auto"
      aria-label="KCL Circuit Junction Diagram"
      role="img"
    >
      {/* Title */}
      <text x="200" y="20" fontSize="12" fill="#1e3a8a" textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="700">
        Example Circuit (KVL)
      </text>

      {/* Battery */}
      <rect x="30" y="100" width="16" height="80" rx="2" fill="#1e293b" />
      <line x1="30" y1="100" x2="46" y2="100" stroke="#1e293b" strokeWidth="2" />
      <line x1="30" y1="180" x2="46" y2="180" stroke="#1e293b" strokeWidth="2" />
      <text x="14" y="148" fontSize="10" fill="#1e3a8a" textAnchor="middle" fontFamily="Inter, sans-serif">V</text>
      <text x="38" y="90" fontSize="9" fill="#64748b" textAnchor="middle" fontFamily="Inter, sans-serif">+</text>
      <text x="38" y="196" fontSize="9" fill="#64748b" textAnchor="middle" fontFamily="Inter, sans-serif">−</text>

      {/* Wires */}
      {/* Top wire */}
      <polyline points="38,100 38,60 200,60 340,60 340,100" fill="none" stroke="#1e3a8a" strokeWidth="2" />
      {/* Bottom wire */}
      <polyline points="38,180 38,220 200,220 340,220 340,180" fill="none" stroke="#1e3a8a" strokeWidth="2" />

      {/* Resistor 1 (top-left) */}
      <rect x="110" y="44" width="60" height="16" rx="3" fill="#fff" stroke="#f59e0b" strokeWidth="2" />
      <text x="140" y="55" fontSize="9" fill="#92400e" textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="600">R₁</text>
      <text x="140" y="38" fontSize="9" fill="#64748b" textAnchor="middle" fontFamily="Inter, sans-serif">4Ω</text>

      {/* Resistor 2 (top-right) */}
      <rect x="240" y="44" width="60" height="16" rx="3" fill="#fff" stroke="#f59e0b" strokeWidth="2" />
      <text x="270" y="55" fontSize="9" fill="#92400e" textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="600">R₂</text>
      <text x="270" y="38" fontSize="9" fill="#64748b" textAnchor="middle" fontFamily="Inter, sans-serif">2Ω</text>

      {/* Current arrows */}
      <text x="200" y="48" fontSize="20" fill="#4f46e5" textAnchor="middle">→</text>
      <text x="200" y="48" fontSize="9" fill="#4f46e5" textAnchor="middle" dy="15" fontFamily="Inter, sans-serif" fontWeight="600">I = 2A</text>

      {/* Junction nodes */}
      <circle cx="200" cy="60" r="5" fill="#4f46e5" />
      <circle cx="200" cy="220" r="5" fill="#4f46e5" />

      {/* KVL equation */}
      <rect x="70" y="115" width="260" height="50" rx="8" fill="#eff6ff" stroke="#93c5fd" strokeWidth="1.5" />
      <text x="200" y="133" fontSize="10" fill="#1e3a8a" textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="600">KVL: V − IR₁ − IR₂ = 0</text>
      <text x="200" y="150" fontSize="10" fill="#1e40af" textAnchor="middle" fontFamily="Inter, sans-serif">12 − 2(4) − 2(2) = 12 − 8 − 4 = 0 ✓</text>

      {/* Labels */}
      <text x="200" y="245" fontSize="10" fill="#64748b" textAnchor="middle" fontFamily="Inter, sans-serif" fontStyle="italic">
        Sum of voltages around the closed loop = 0
      </text>
    </svg>
  );
}
