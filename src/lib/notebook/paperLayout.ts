export const PAPER_STYLES = [
  { id: "plain", label: "Plain" },
  { id: "ruled", label: "Ruled" },
  { id: "wide-ruled", label: "Wide ruled" },
  { id: "dotted", label: "Dot grid" },
  { id: "grid", label: "Graph" },
] as const;

export type PaperStyle = typeof PAPER_STYLES[number]["id"];

export interface PaperLayout {
  style: PaperStyle;
  margin: boolean;
}

const STORAGE_KEY = "nexnote_next_page_layout";

export function isPaperStyle(value: unknown): value is PaperStyle {
  return PAPER_STYLES.some(({ id }) => id === value);
}

export function paperLayoutForStyle(style: PaperStyle): PaperLayout {
  return { style, margin: style === "ruled" || style === "wide-ruled" };
}

export function resolvePaperLayout(layout: unknown, legacyStyle?: PaperStyle): PaperLayout {
  if (layout && typeof layout === "object" && "style" in layout && isPaperStyle(layout.style)) {
    return "margin" in layout && typeof layout.margin === "boolean"
      ? { style: layout.style, margin: layout.margin }
      : paperLayoutForStyle(layout.style);
  }
  return paperLayoutForStyle(isPaperStyle(legacyStyle) ? legacyStyle : "ruled");
}

export function readNewPageLayout() {
  try { return localStorage.getItem(STORAGE_KEY) ?? ""; }
  catch { return ""; }
}

export function parseNewPageLayout(raw: string, legacyStyle?: PaperStyle): PaperLayout {
  try { return resolvePaperLayout(JSON.parse(raw), legacyStyle); }
  catch { return resolvePaperLayout(undefined, legacyStyle); }
}

export function saveNewPageLayout(layout: PaperLayout) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(layout));
  window.dispatchEvent(new Event("noteai-storage"));
}
