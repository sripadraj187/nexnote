const ink = "#3b342b";
const current = "#355647";

function SeriesLoop({ twoResistors }: { twoResistors: boolean }) {
  const currentLabel = twoResistors ? "2 A" : "3 A";
  return (
    <>
      <text x="210" y="22" textAnchor="middle" fontWeight="700">Closed series circuit</text>
      <g fill="none" stroke={ink} strokeWidth="2" strokeLinejoin="round">
        <path d="M 66 110 V 73 H 128 M 184 73 H 240" />
        <rect x="128" y="63" width="56" height="20" />
        {twoResistors
          ? <><rect x="240" y="63" width="56" height="20" /><path d="M 296 73 H 354" /></>
          : <path d="M 240 73 H 354" />}
        <path d="M 354 73 V 164 H 66 V 128 M 48 110 H 84 M 56 128 H 76" />
      </g>
      <text x="156" y="56" textAnchor="middle">4 Ω</text>
      {twoResistors && <text x="268" y="56" textAnchor="middle">2 Ω</text>}
      <text x="38" y="113" textAnchor="end">+</text>
      <text x="38" y="131" textAnchor="end">−</text>
      <text x="91" y="124">12 V</text>
      <path d="M 190 56 H 225 M 225 56 L 217 51 M 225 56 L 217 61" fill="none" stroke={current} strokeWidth="2" />
      <text x="207" y="47" textAnchor="middle" fill={current}>{currentLabel}</text>
      <text x="210" y="195" textAnchor="middle">
        {twoResistors ? "12 V − (2 A)(4 Ω) − (2 A)(2 Ω) = 0" : "I = 12 V ÷ 4 Ω = 3 A"}
      </text>
    </>
  );
}

function CurrentJunction() {
  return (
    <>
      <text x="210" y="22" textAnchor="middle" fontWeight="700">Current at a junction</text>
      <g fill="none" stroke={ink} strokeWidth="2" strokeLinejoin="round">
        <path d="M 72 105 H 210 L 348 52 M 210 105 L 348 158" />
      </g>
      <circle cx="210" cy="105" r="4" />
      <g fill="none" stroke={current} strokeWidth="2">
        <path d="M 90 91 H 170 M 170 91 L 160 85 M 170 91 L 160 97" />
        <path d="M 238 77 L 317 46 M 317 46 L 305 45 M 317 46 L 309 55" />
        <path d="M 238 133 L 317 164 M 317 164 L 309 155 M 317 164 L 305 165" />
      </g>
      <text x="128" y="82" fill={current} textAnchor="middle">5 A in</text>
      <text x="273" y="51" fill={current} textAnchor="middle">3 A out</text>
      <text x="269" y="165" fill={current} textAnchor="middle">2 A out</text>
      <text x="210" y="195" textAnchor="middle">5 A enters and 3 A + 2 A leaves</text>
    </>
  );
}

export function CircuitDiagram({ variant = "ohms" }: { variant?: "ohms" | "series" | "junction" | "laws" }) {
  const junction = variant === "junction" || variant === "laws";
  const height = variant === "laws" ? 446 : 216;
  const label = variant === "laws" ? "Kirchhoff current and voltage law examples" : junction ? "Current at a junction" : "Closed series circuit";
  return (
    <svg viewBox={`0 0 420 ${height}`} className="w-full max-w-sm mx-auto" role="img" aria-label={label} xmlns="http://www.w3.org/2000/svg" fontFamily="system-ui, sans-serif" fontSize="13" fill={ink}>
      {junction && <CurrentJunction />}
      {variant !== "junction" && <g transform={junction ? "translate(0 230)" : undefined}><SeriesLoop twoResistors={variant !== "ohms"} /></g>}
    </svg>
  );
}
