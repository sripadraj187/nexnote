export function ChemicalStructure({ type = "benzene" }: { type?: "benzene" | "water" }) {
  if (type === "water") {
    return (
      <svg
        viewBox="0 0 360 220"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full max-w-xs mx-auto"
        aria-label="Water Molecule Covalent Structure"
        role="img"
      >
        <text
          x="180"
          y="24"
          fontSize="12"
          fill="#0369a1"
          textAnchor="middle"
          fontFamily="Inter, sans-serif"
          fontWeight="700"
        >
          Water Molecule (H₂O) — Polar Covalent
        </text>

        {/* Central Oxygen atom */}
        <circle cx="180" cy="90" r="32" fill="#ef4444" stroke="#b91c1c" strokeWidth="2.5" />
        <text
          x="180"
          y="96"
          fontSize="16"
          fill="#ffffff"
          textAnchor="middle"
          fontFamily="Inter, sans-serif"
          fontWeight="bold"
        >
          O
        </text>
        <text
          x="180"
          y="50"
          fontSize="11"
          fill="#dc2626"
          textAnchor="middle"
          fontFamily="Inter, sans-serif"
          fontWeight="bold"
        >
          δ²⁻
        </text>

        {/* Lone pairs */}
        <circle cx="160" cy="62" r="3" fill="#991b1b" />
        <circle cx="168" cy="58" r="3" fill="#991b1b" />
        <circle cx="192" cy="58" r="3" fill="#991b1b" />
        <circle cx="200" cy="62" r="3" fill="#991b1b" />

        {/* Left Covalent Bond */}
        <line x1="156" y1="110" x2="114" y2="150" stroke="#334155" strokeWidth="3" />
        {/* Right Covalent Bond */}
        <line x1="204" y1="110" x2="246" y2="150" stroke="#334155" strokeWidth="3" />

        {/* Left Hydrogen atom */}
        <circle cx="100" cy="165" r="22" fill="#38bdf8" stroke="#0284c7" strokeWidth="2" />
        <text
          x="100"
          y="171"
          fontSize="14"
          fill="#ffffff"
          textAnchor="middle"
          fontFamily="Inter, sans-serif"
          fontWeight="bold"
        >
          H
        </text>
        <text
          x="75"
          y="168"
          fontSize="11"
          fill="#0284c7"
          textAnchor="middle"
          fontFamily="Inter, sans-serif"
          fontWeight="bold"
        >
          δ⁺
        </text>

        {/* Right Hydrogen atom */}
        <circle cx="260" cy="165" r="22" fill="#38bdf8" stroke="#0284c7" strokeWidth="2" />
        <text
          x="260"
          y="171"
          fontSize="14"
          fill="#ffffff"
          textAnchor="middle"
          fontFamily="Inter, sans-serif"
          fontWeight="bold"
        >
          H
        </text>
        <text
          x="285"
          y="168"
          fontSize="11"
          fill="#0284c7"
          textAnchor="middle"
          fontFamily="Inter, sans-serif"
          fontWeight="bold"
        >
          δ⁺
        </text>

        {/* Bond angle arc */}
        <path
          d="M 160 120 A 24 24 0 0 0 200 120"
          fill="none"
          stroke="#64748b"
          strokeWidth="1.5"
          strokeDasharray="2,2"
        />
        <text
          x="180"
          y="142"
          fontSize="10"
          fill="#475569"
          textAnchor="middle"
          fontFamily="Inter, sans-serif"
          fontWeight="600"
        >
          104.5°
        </text>
      </svg>
    );
  }

  // Benzene ring structure
  return (
    <svg
      viewBox="0 0 380 240"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full max-w-sm mx-auto"
      aria-label="Benzene Ring Chemical Structure (C6H6)"
      role="img"
    >
      <text
        x="190"
        y="22"
        fontSize="12"
        fill="#047857"
        textAnchor="middle"
        fontFamily="Inter, sans-serif"
        fontWeight="700"
      >
        Benzene Ring (C₆H₆) — Aromatic Resonance
      </text>

      {/* Kekulé representation (Left) */}
      <g transform="translate(100, 125)">
        <polygon
          points="0,-50 43.3,-25 43.3,25 0,50 -43.3,25 -43.3,-25"
          fill="#ecfdf5"
          stroke="#059669"
          strokeWidth="2.5"
        />
        {/* Double bonds */}
        <line x1="5" y1="-43" x2="38" y2="-23" stroke="#059669" strokeWidth="2.5" />
        <line x1="36" y1="20" x2="3" y2="42" stroke="#059669" strokeWidth="2.5" />
        <line x1="-36" y1="-20" x2="-36" y2="20" stroke="#059669" strokeWidth="2.5" />
        <text
          x="0"
          y="74"
          fontSize="10"
          fill="#065f46"
          textAnchor="middle"
          fontFamily="Inter, sans-serif"
          fontWeight="600"
        >
          Kekulé Formula
        </text>
      </g>

      {/* Resonance arrow */}
      <g transform="translate(190, 125)">
        <line x1="-22" y1="-4" x2="22" y2="-4" stroke="#475569" strokeWidth="2" />
        <line x1="-22" y1="4" x2="22" y2="4" stroke="#475569" strokeWidth="2" />
        <polygon points="22,-8 28,-4 22,0" fill="#475569" />
        <polygon points="-22,0 -28,4 -22,8" fill="#475569" />
        <text
          x="0"
          y="-12"
          fontSize="9"
          fill="#64748b"
          textAnchor="middle"
          fontFamily="Inter, sans-serif"
        >
          resonance
        </text>
      </g>

      {/* Delocalized Pi ring (Right) */}
      <g transform="translate(280, 125)">
        <polygon
          points="0,-50 43.3,-25 43.3,25 0,50 -43.3,25 -43.3,-25"
          fill="#ecfdf5"
          stroke="#059669"
          strokeWidth="2.5"
        />
        {/* Delocalized circle */}
        <circle cx="0" cy="0" r="26" fill="none" stroke="#047857" strokeWidth="2" strokeDasharray="4,3" />
        <text
          x="0"
          y="74"
          fontSize="10"
          fill="#065f46"
          textAnchor="middle"
          fontFamily="Inter, sans-serif"
          fontWeight="600"
        >
          Delocalized π-electrons
        </text>
      </g>
    </svg>
  );
}
