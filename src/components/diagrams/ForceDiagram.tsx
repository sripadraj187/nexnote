export function ForceDiagram() {
  return (
    <svg
      viewBox="0 0 400 250"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full max-w-sm mx-auto"
      aria-label="Physics Free Body Diagram (FBD)"
      role="img"
    >
      <text
        x="200"
        y="22"
        fontSize="12"
        fill="#92400e"
        textAnchor="middle"
        fontFamily="Inter, sans-serif"
        fontWeight="700"
      >
        Free Body Diagram — Block on Horizontal Surface
      </text>

      {/* Surface plane */}
      <line x1="40" y1="170" x2="360" y2="170" stroke="#64748b" strokeWidth="2.5" />
      {/* Hatching for ground */}
      {[50, 80, 110, 140, 170, 200, 230, 260, 290, 320, 350].map((x, i) => (
        <line key={i} x1={x} y1="170" x2={x - 12} y2="182" stroke="#94a3b8" strokeWidth="1.5" />
      ))}

      {/* Block (m = 5 kg) */}
      <rect x="160" y="100" width="80" height="70" rx="4" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
      <text x="200" y="140" fontSize="13" fill="#92400e" textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="bold">
        m = 5 kg
      </text>

      {/* Center of Mass dot */}
      <circle cx="200" cy="135" r="4" fill="#d97706" />

      {/* Force Vectors */}

      {/* 1. Normal Force N (upwards) */}
      <line x1="200" y1="135" x2="200" y2="45" stroke="#2563eb" strokeWidth="2.5" />
      <polygon points="200,40 195,50 205,50" fill="#2563eb" />
      <text x="210" y="55" fontSize="11" fill="#1e40af" fontFamily="Inter, sans-serif" fontWeight="bold">
        N (Normal force)
      </text>

      {/* 2. Weight mg (downwards) */}
      <line x1="200" y1="135" x2="200" y2="225" stroke="#dc2626" strokeWidth="2.5" />
      <polygon points="200,230 195,220 205,220" fill="#dc2626" />
      <text x="210" y="225" fontSize="11" fill="#991b1b" fontFamily="Inter, sans-serif" fontWeight="bold">
        W = mg
      </text>

      {/* 3. Applied Force F (rightwards) */}
      <line x1="200" y1="135" x2="315" y2="135" stroke="#16a34a" strokeWidth="2.5" />
      <polygon points="320,135 310,130 310,140" fill="#16a34a" />
      <text x="325" y="139" fontSize="11" fill="#15803d" fontFamily="Inter, sans-serif" fontWeight="bold">
        F = 20 N
      </text>

      {/* 4. Friction force f_k (leftwards) */}
      <line x1="200" y1="135" x2="105" y2="135" stroke="#ea580c" strokeWidth="2" strokeDasharray="3,3" />
      <polygon points="100,135 110,130 110,140" fill="#ea580c" />
      <text x="50" y="139" fontSize="11" fill="#c2410c" fontFamily="Inter, sans-serif" fontWeight="bold">
        f_k (friction)
      </text>
    </svg>
  );
}
