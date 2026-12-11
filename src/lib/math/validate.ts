import type { NotebookBlock } from "@/types/notebook";

const NUMBER = "(?:\\d+(?:\\.\\d+)?|\\.\\d+)";
const COEFFICIENT = "([+-]?" + NUMBER + "?)(?:\\*|\\\\cdot)?";
const QUADRATIC = new RegExp("^" + COEFFICIENT + "x\\^2(?:([+-]" + NUMBER + "?)x)?([+-]" + NUMBER + ")?=0$");
const LINEAR = new RegExp("^" + COEFFICIENT + "x([+-]" + NUMBER + ")?=([+-]?" + NUMBER + ")$");

function coefficient(value: string | undefined, fallback = 0) {
  if (value === undefined) return fallback;
  if (value === "" || value === "+") return 1;
  if (value === "-") return -1;
  return Number(value);
}

export function expectedEquationRoots(question: string): number[] | null {
  const equation = question.toLowerCase().trim()
    .replace(/^(?:please\s+)?(?:solve|find\s+(?:the\s+)?(?:roots|solutions)\s+of)(?:\s+for\s+x)?(?:\s+(?:the\s+)?(?:(?:linear|quadratic)\s+)?equation)?\s*:?\s+/, "")
    .replace(/\s+for\s+x[?.]?\s*$/, "").replace(/[?.]$/, "")
    .replace(/[\s$]/g, "").replace(/−/g, "-").replace(/²|\^\{2\}/g, "^2");
  const quadratic = QUADRATIC.exec(equation);
  if (quadratic) {
    const a = coefficient(quadratic[1], 1);
    const b = coefficient(quadratic[2]);
    const c = coefficient(quadratic[3]);
    if (![a, b, c].every(Number.isFinite)) return null;
    if (a === 0) return b === 0 ? null : [-c / b];
    const discriminant = b * b - 4 * a * c;
    if (!Number.isFinite(discriminant) || discriminant < 0) return null;
    if (discriminant === 0) return [-b / (2 * a)];
    const q = -(b + Math.sign(b || 1) * Math.sqrt(discriminant)) / 2;
    const roots = [q / a, c / q];
    return roots.every(Number.isFinite) ? roots.sort((x, y) => x - y) : null;
  }
  const linear = LINEAR.exec(equation);
  if (!linear) return null;
  const a = coefficient(linear[1], 1);
  const b = coefficient(linear[2]);
  const c = Number(linear[3]);
  const root = (c - b) / a;
  return [a, b, c, root].every(Number.isFinite) ? [root] : null;
}

const ROOT_VALUE = "([+-]?" + NUMBER + "(?:/[+-]?" + NUMBER + ")?)";
const ROOT_NAME = "x(?:_(?:[12]|\\{[12]\\}))?";
const ROOTS = new RegExp("^" + ROOT_NAME + "\\s*(?:=|≈)\\s*" + ROOT_VALUE
  + "(?:(?:\\s*,\\s*|\\s+(?:or|and)\\s+)(?:" + ROOT_NAME + "\\s*=\\s*)?" + ROOT_VALUE + ")?\\.?$", "i");

export function checkNotebookRoots(question: string, blocks: NotebookBlock[]) {
  const expected = expectedEquationRoots(question);
  if (!expected) return null;
  const final = blocks.findLast(block => block.type === "final_answer");
  if (!final) return null;
  const latex = final.latex || final.text || "";
  const match = ROOTS.exec(latex.trim().replace(/[−–]/g, "-")
    .replace(/\\(?:d|t)?frac\{([+-]?\d+)\}\{([+-]?\d+)\}/g, "$1/$2")
    .replace(/\\(?:quad|qquad|,|;|!| )\s*/g, " ").replace(/\\text\{([^{}]+)\}/g, " $1 ")
    .replace(/\\(?:left|right)|\\[()[\]]|\$/g, "").trim());
  if (!match) return null;
  const claimed = [...new Set(match.slice(1).filter(Boolean).map(value => {
    const [numerator, denominator = "1"] = value.split("/");
    return Number(numerator) / Number(denominator);
  }))].sort((a, b) => a - b);
  return { expected, claimed, matches: expected.length === claimed.length &&
    expected.every((root, index) => Math.abs(root - claimed[index]) <= 1e-4 + Math.abs(root) * 1e-10) };
}
