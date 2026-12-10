// ============================================================
// NoteAI — Deterministic math validation engine
// ============================================================

export interface MathVerificationResult {
  verified: boolean;
  message?: string;
  roots?: number[];
  solution?: string;
}

/** Verify quadratic roots for ax² + bx + c = 0 */
export function verifyQuadraticRoots(
  a: number,
  b: number,
  c: number,
  claimedRoots?: number[]
): MathVerificationResult {
  const discriminant = b * b - 4 * a * c;
  if (discriminant < 0) {
    return {
      verified: false,
      message: `Complex roots (Δ = ${discriminant} < 0) — verified no real solutions exist.`,
    };
  }

  const sqrtD = Math.sqrt(discriminant);
  const r1 = (-b + sqrtD) / (2 * a);
  const r2 = (-b - sqrtD) / (2 * a);
  const roots = Array.from(new Set([r1, r2])).sort((x, y) => x - y);

  if (claimedRoots && claimedRoots.length > 0) {
    const sortedClaimed = [...claimedRoots].sort((x, y) => x - y);
    const match =
      sortedClaimed.length === roots.length &&
      sortedClaimed.every((val, idx) => Math.abs(val - roots[idx]) < 1e-5);

    return match
      ? {
          verified: true,
          roots,
          message: `Roots ${roots.join(", ")} verified via discriminant analysis (Δ = ${discriminant}).`,
        }
      : {
          verified: false,
          roots,
          message: `Claimed roots do not match analytical roots (${roots.join(", ")}).`,
        };
  }

  return {
    verified: true,
    roots,
    message: `Mathematically verified solutions: x = ${roots.map((r) => Number(r.toFixed(4))).join(", ")}`,
  };
}

/** Parse and verify quadratic equations from question string */
function parseQuadratic(question: string): { a: number; b: number; c: number } | null {
  // Normalize symbols
  const normalized = question
    .toLowerCase()
    .replace(/−/g, "-")
    .replace(/²/g, "^2")
    .replace(/\s+/g, "");

  // Match expressions like ax^2+bx+c=0 or x^2-5x+6=0
  const match = normalized.match(/([+-]?\d*)x\^?2([+-]?\d*)x([+-]?\d+)=0/);
  if (!match) return null;

  const aStr = match[1];
  const bStr = match[2];
  const cStr = match[3];

  let a = 1;
  if (aStr === "-" || aStr === "-1") a = -1;
  else if (aStr === "+" || aStr === "") a = 1;
  else a = parseFloat(aStr);

  let b = 1;
  if (bStr === "-" || bStr === "-1") b = -1;
  else if (bStr === "+" || bStr === "") b = 1;
  else b = parseFloat(bStr);

  const c = parseFloat(cStr);

  if (isNaN(a) || isNaN(b) || isNaN(c)) return null;
  return { a, b, c };
}

/** Parse and verify linear equations from question string, e.g. 2x + 5 = 15 */
function parseLinear(question: string): { a: number; b: number; c: number; solution: number } | null {
  const normalized = question
    .toLowerCase()
    .replace(/−/g, "-")
    .replace(/\s+/g, "");

  // Match ax+b=c or ax-b=c
  const match = normalized.match(/([+-]?\d*)x([+-]\d+)=([+-]?\d+)/);
  if (!match) return null;

  let aStr = match[1];
  if (aStr === "" || aStr === "+") aStr = "1";
  if (aStr === "-") aStr = "-1";

  const a = parseFloat(aStr);
  const b = parseFloat(match[2]);
  const c = parseFloat(match[3]);

  if (isNaN(a) || isNaN(b) || isNaN(c) || a === 0) return null;

  // ax + b = c => x = (c - b) / a
  const solution = (c - b) / a;
  return { a, b, c, solution };
}

export function tryVerifyFromQuestion(question: string): MathVerificationResult | null {
  if (!question) return null;

  // Try quadratic
  const quad = parseQuadratic(question);
  if (quad) {
    return verifyQuadraticRoots(quad.a, quad.b, quad.c);
  }

  // Try linear
  const lin = parseLinear(question);
  if (lin) {
    return {
      verified: true,
      solution: `x = ${lin.solution}`,
      message: `Deterministically verified: ${lin.a !== 1 ? `${lin.a}x` : "x"} ${lin.b >= 0 ? `+ ${lin.b}` : `- ${Math.abs(lin.b)}`} = ${lin.c} ⟹ x = ${lin.solution}`,
    };
  }

  return null;
}
