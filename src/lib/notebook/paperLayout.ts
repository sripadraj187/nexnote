export const PAPER_STYLES = [
  { id: "plain", label: "Plain" },
  { id: "ruled", label: "Ruled" },
  { id: "wide-ruled", label: "Wide ruled" },
  { id: "dotted", label: "Dot grid" },
  { id: "grid", label: "Graph" },
] as const;

export type PaperStyle = typeof PAPER_STYLES[number]["id"];

export const PAPER_THEMES = [
  { id: "cream", label: "Cream" },
  { id: "white", label: "White" },
  { id: "sand", label: "Sand" },
  { id: "mist", label: "Mist" },
  { id: "sage", label: "Sage" },
] as const;

export const PAPER_INKS = [
  { id: "black", label: "Black", color: "#17191c" },
  { id: "blue", label: "Blue", color: "#244b75" },
  { id: "graphite", label: "Graphite", color: "#312720" },
  { id: "forest", label: "Forest", color: "#32523c" },
  { id: "sepia", label: "Sepia", color: "#734632" },
] as const;

export type PaperTheme = typeof PAPER_THEMES[number]["id"];
export type PaperInk = typeof PAPER_INKS[number]["id"];

export interface PaperLayout {
  style: PaperStyle;
  margin: boolean;
  theme: PaperTheme;
  ink?: PaperInk;
}

const STORAGE_KEY = "nexnote_next_page_layout";

export function isPaperStyle(value: unknown): value is PaperStyle {
  return PAPER_STYLES.some(({ id }) => id === value);
}

export function isPaperInk(value: unknown): value is PaperInk {
  return PAPER_INKS.some(({ id }) => id === value);
}

export function paperLayoutForStyle(style: PaperStyle, current?: PaperLayout): PaperLayout {
  return { theme: "cream", ...current, style, margin: style === "ruled" || style === "wide-ruled" };
}

export function resolvePaperLayout(layout: unknown, legacyStyle?: PaperStyle): PaperLayout {
  const saved = layout && typeof layout === "object" ? layout : {};
  const style = "style" in saved && isPaperStyle(saved.style)
    ? saved.style : isPaperStyle(legacyStyle) ? legacyStyle : "ruled";
  const resolved = paperLayoutForStyle(style);
  if ("margin" in saved && typeof saved.margin === "boolean") resolved.margin = saved.margin;
  const theme = "theme" in saved ? saved.theme : undefined;
  resolved.theme = PAPER_THEMES.find(({ id }) => id === theme)?.id ?? resolved.theme;
  if ("ink" in saved && isPaperInk(saved.ink)) resolved.ink = saved.ink;
  return resolved;
}

export function resolvePaperInk(layout: PaperLayout, legacyInk?: PaperInk): PaperInk {
  return layout.ink ?? legacyInk ?? (layout.theme === "white" ? "black" : "graphite");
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
