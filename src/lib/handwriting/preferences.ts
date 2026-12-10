import { isPaperStyle, type PaperStyle } from "@/lib/notebook/paperLayout";

export const PRESETS = [
  { id: "kalam", name: "Kalam", family: "Kalam", description: "Student handwriting" },
  { id: "caveat", name: "Caveat", family: "Caveat Variable", description: "Natural casual" },
  { id: "patrick", name: "Patrick Hand", family: "Patrick Hand", description: "Clean and readable" },
  { id: "indie", name: "Indie Flower", family: "Indie Flower", description: "Rounded handwriting" },
  { id: "dancing", name: "Dancing Script", family: "Dancing Script", description: "Cursive writing" },
  { id: "architects", name: "Architects Daughter", family: "Architects Daughter", description: "Technical notes" },
] as const;

export const INKS = [
  { id: "graphite", name: "Graphite", color: "#312720" },
  { id: "forest", name: "Forest", color: "#32523c" },
  { id: "sepia", name: "Sepia", color: "#734632" },
  { id: "blue", name: "Blue ink", color: "#244b75" },
] as const;

export interface HandwritingPreferences {
  mode: "typed" | "handwritten";
  fontId: string;
  ink: typeof INKS[number]["id"];
  size: number;
  spacing: number;
  /** Paper choice saved by older versions of NexNote. */
  paper?: PaperStyle;
}

export const DEFAULT_HANDWRITING: HandwritingPreferences = {
  mode: "typed", fontId: "kalam", ink: "graphite", size: 21, spacing: 1.55,
};

const DEFAULT_STYLE_KEY = "nexnote_next_page_handwriting";

export function readNewPageStyle() {
  try { return localStorage.getItem(DEFAULT_STYLE_KEY) ?? ""; }
  catch { return ""; }
}

export function saveNewPageStyle(preferences: HandwritingPreferences) {
  localStorage.setItem(DEFAULT_STYLE_KEY, JSON.stringify(preferences));
  window.dispatchEvent(new Event("noteai-storage"));
}

export function parseNewPageStyle(raw: string): HandwritingPreferences | undefined {
  try {
    const style = JSON.parse(raw) as HandwritingPreferences;
    if ((style.mode === "typed" || style.mode === "handwritten") && typeof style.fontId === "string" &&
      INKS.some(({ id }) => id === style.ink) &&
      typeof style.size === "number" && style.size >= 15 && style.size <= 32 &&
      typeof style.spacing === "number" && style.spacing >= 1.2 && style.spacing <= 2.2) {
      if (style.paper !== undefined && !isPaperStyle(style.paper)) delete style.paper;
      return style;
    }
  } catch { /* An empty or invalid saved value uses notebook defaults. */ }
}

export function presetFamily(id: string) {
  return PRESETS.find((font) => font.id === id)?.family;
}

export function handwritingVariables(preferences: HandwritingPreferences, personalFamily?: string) {
  const family = personalFamily ?? presetFamily(preferences.fontId) ?? "Caveat Variable";
  return {
    "--nx-font": `"${family}", "Caveat Variable", var(--font-heading), serif`,
    "--nx-ink": INKS.find(({ id }) => id === preferences.ink)?.color ?? INKS[0].color,
    "--nx-size": `${preferences.size}px`,
    "--nx-line": String(preferences.spacing),
  };
}
