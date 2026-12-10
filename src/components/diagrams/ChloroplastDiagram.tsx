export function ChloroplastDiagram() {
  return (
    <svg
      viewBox="0 0 520 360"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full max-w-md mx-auto"
      aria-label="Structure of a Chloroplast"
      role="img"
    >
      {/* Outer membrane */}
      <ellipse cx="260" cy="180" rx="230" ry="150" fill="#e8f5e9" stroke="#388e3c" strokeWidth="3" />
      {/* Inner membrane */}
      <ellipse cx="260" cy="180" rx="210" ry="132" fill="#c8e6c9" stroke="#43a047" strokeWidth="2" />
      {/* Stroma label background */}
      <text x="80" y="110" fontSize="11" fill="#2e7d32" fontFamily="Inter, sans-serif" fontWeight="600">Stroma</text>

      {/* Granum stack 1 */}
      <g transform="translate(180, 148)">
        {[0,14,28,42,56].map((y, i) => (
          <ellipse key={i} cx="0" cy={y} rx="38" ry="9" fill={i % 2 === 0 ? "#66bb6a" : "#81c784"} stroke="#388e3c" strokeWidth="1.2" />
        ))}
        <text x="0" y="-14" fontSize="9" fill="#1b5e20" textAnchor="middle" fontFamily="Inter, sans-serif">Granum</text>
        <text x="0" y="-4" fontSize="8" fill="#388e3c" textAnchor="middle" fontFamily="Inter, sans-serif">(stacked thylakoids)</text>
      </g>

      {/* Granum stack 2 */}
      <g transform="translate(310, 160)">
        {[0,14,28,42].map((y, i) => (
          <ellipse key={i} cx="0" cy={y} rx="34" ry="8" fill={i % 2 === 0 ? "#66bb6a" : "#81c784"} stroke="#388e3c" strokeWidth="1.2" />
        ))}
      </g>

      {/* Lamellae connecting grana */}
      <path d="M218 190 Q250 180 276 192" stroke="#4caf50" strokeWidth="2" fill="none" strokeDasharray="4,3" />
      <path d="M218 204 Q250 200 276 206" stroke="#4caf50" strokeWidth="2" fill="none" strokeDasharray="4,3" />

      {/* Starch granule */}
      <ellipse cx="145" cy="215" rx="18" ry="12" fill="#fff9c4" stroke="#f9a825" strokeWidth="1.5" />
      <text x="145" y="238" fontSize="8.5" fill="#f57f17" textAnchor="middle" fontFamily="Inter, sans-serif">Starch grain</text>

      {/* Ribosomes */}
      <circle cx="370" cy="165" r="4" fill="#ff7043" />
      <circle cx="385" cy="175" r="4" fill="#ff7043" />
      <text x="395" y="162" fontSize="8.5" fill="#bf360c" fontFamily="Inter, sans-serif">Ribosomes</text>

      {/* Labels — outer membrane */}
      <line x1="472" y1="90" x2="450" y2="105" stroke="#388e3c" strokeWidth="1" />
      <text x="474" y="88" fontSize="10" fill="#2e7d32" fontFamily="Inter, sans-serif" fontWeight="600">Outer membrane</text>

      {/* Labels — inner membrane */}
      <line x1="472" y1="118" x2="448" y2="128" stroke="#43a047" strokeWidth="1" />
      <text x="474" y="116" fontSize="10" fill="#388e3c" fontFamily="Inter, sans-serif" fontWeight="600">Inner membrane</text>

      {/* Thylakoid label */}
      <line x1="218" y1="320" x2="200" y2="218" stroke="#388e3c" strokeWidth="1" />
      <text x="218" y="334" fontSize="10" fill="#2e7d32" fontFamily="Inter, sans-serif" fontWeight="600" textAnchor="middle">Thylakoid membrane</text>

      {/* Stroma lamellae label */}
      <text x="258" y="328" fontSize="9" fill="#43a047" textAnchor="middle" fontFamily="Inter, sans-serif">Stroma lamellae</text>

      {/* Title */}
      <text x="260" y="22" fontSize="13" fill="#1b5e20" textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="700">Structure of Chloroplast</text>

      {/* DNA */}
      <ellipse cx="380" cy="220" rx="14" ry="8" fill="none" stroke="#7b1fa2" strokeWidth="1.5" strokeDasharray="3,2" />
      <text x="400" y="224" fontSize="8.5" fill="#7b1fa2" fontFamily="Inter, sans-serif">DNA</text>
    </svg>
  );
}
