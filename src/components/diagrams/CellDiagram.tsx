export function CellDiagram() {
  return (
    <svg
      viewBox="0 0 520 360"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full max-w-md mx-auto"
      aria-label="Structure of a Typical Plant Cell"
      role="img"
    >
      {/* Title */}
      <text
        x="260"
        y="22"
        fontSize="12"
        fill="#15803d"
        textAnchor="middle"
        fontFamily="Inter, sans-serif"
        fontWeight="700"
      >
        Structure of a Typical Plant Cell
      </text>

      {/* Outer Cell Wall */}
      <rect
        x="50"
        y="35"
        width="420"
        height="290"
        rx="28"
        fill="#f0fdf4"
        stroke="#15803d"
        strokeWidth="6"
      />

      {/* Inner Plasma Membrane */}
      <rect
        x="58"
        y="43"
        width="404"
        height="274"
        rx="22"
        fill="#dcfce7"
        stroke="#22c55e"
        strokeWidth="2.5"
      />

      {/* Cytoplasm label */}
      <text
        x="80"
        y="75"
        fontSize="10"
        fill="#166534"
        fontFamily="Inter, sans-serif"
        fontWeight="600"
      >
        Cytoplasm
      </text>

      {/* Large Central Vacuole */}
      <path
        d="M 170 110 C 190 70, 310 70, 340 110 C 370 150, 350 250, 300 270 C 240 280, 180 260, 160 210 C 140 160, 150 130, 170 110 Z"
        fill="#e0f2fe"
        stroke="#0284c7"
        strokeWidth="2"
      />
      <text
        x="250"
        y="180"
        fontSize="11"
        fill="#0369a1"
        textAnchor="middle"
        fontFamily="Inter, sans-serif"
        fontWeight="600"
      >
        Central Vacuole
      </text>
      <text
        x="250"
        y="196"
        fontSize="8.5"
        fill="#0284c7"
        textAnchor="middle"
        fontFamily="Inter, sans-serif"
      >
        (maintains turgor pressure)
      </text>

      {/* Nucleus */}
      <circle cx="115" cy="190" r="42" fill="#fed7aa" stroke="#ea580c" strokeWidth="2.5" />
      {/* Nucleolus */}
      <circle cx="115" cy="190" r="16" fill="#ea580c" />
      <text
        x="115"
        y="160"
        fontSize="9.5"
        fill="#9a3412"
        textAnchor="middle"
        fontFamily="Inter, sans-serif"
        fontWeight="600"
      >
        Nucleus
      </text>
      <text
        x="115"
        y="245"
        fontSize="8"
        fill="#c2410c"
        textAnchor="middle"
        fontFamily="Inter, sans-serif"
      >
        DNA &amp; Nucleolus
      </text>

      {/* Chloroplasts */}
      <g transform="translate(110, 85)">
        <ellipse cx="0" cy="0" rx="22" ry="12" fill="#86efac" stroke="#16a34a" strokeWidth="1.8" />
        <line x1="-12" y1="-2" x2="12" y2="-2" stroke="#15803d" strokeWidth="1.2" />
        <line x1="-10" y1="2" x2="10" y2="2" stroke="#15803d" strokeWidth="1.2" />
      </g>
      <g transform="translate(380, 100)">
        <ellipse cx="0" cy="0" rx="24" ry="13" fill="#86efac" stroke="#16a34a" strokeWidth="1.8" />
        <line x1="-14" y1="-3" x2="14" y2="-3" stroke="#15803d" strokeWidth="1.2" />
        <line x1="-12" y1="2" x2="12" y2="2" stroke="#15803d" strokeWidth="1.2" />
      </g>
      <text
        x="380"
        y="126"
        fontSize="8.5"
        fill="#15803d"
        textAnchor="middle"
        fontFamily="Inter, sans-serif"
        fontWeight="600"
      >
        Chloroplast
      </text>

      {/* Mitochondria */}
      <g transform="translate(375, 230) rotate(-20)">
        <ellipse cx="0" cy="0" rx="26" ry="13" fill="#fecdd3" stroke="#e11d48" strokeWidth="1.8" />
        <path
          d="M -16 -4 Q -10 4 -4 -4 Q 2 4 8 -4 Q 14 4 18 0"
          stroke="#be123c"
          strokeWidth="1.5"
          fill="none"
        />
      </g>
      <text
        x="375"
        y="262"
        fontSize="8.5"
        fill="#be123c"
        textAnchor="middle"
        fontFamily="Inter, sans-serif"
        fontWeight="600"
      >
        Mitochondria
      </text>

      {/* Ribosomes */}
      <circle cx="160" cy="70" r="3" fill="#475569" />
      <circle cx="175" cy="78" r="3" fill="#475569" />
      <circle cx="120" cy="280" r="3" fill="#475569" />
      <circle cx="140" cy="270" r="3" fill="#475569" />
      <text
        x="135"
        y="298"
        fontSize="8"
        fill="#475569"
        textAnchor="middle"
        fontFamily="Inter, sans-serif"
      >
        Ribosomes
      </text>

      {/* Pointer labels */}
      <line x1="470" y1="55" x2="445" y2="55" stroke="#15803d" strokeWidth="1" />
      <text
        x="474"
        y="58"
        fontSize="9.5"
        fill="#15803d"
        fontFamily="Inter, sans-serif"
        fontWeight="600"
      >
        Cell Wall
      </text>

      <line x1="470" y1="75" x2="435" y2="75" stroke="#22c55e" strokeWidth="1" />
      <text
        x="474"
        y="78"
        fontSize="9"
        fill="#16a34a"
        fontFamily="Inter, sans-serif"
        fontWeight="600"
      >
        Plasma Membrane
      </text>
    </svg>
  );
}
