// ============================================================
// NoteAI — Notebook export (client-only)
// ============================================================

import { isPaperStyle, type PaperStyle } from "@/lib/notebook/paperLayout";
import { alignPaperRules } from "@/lib/notebook/paperRules";

function rasterizePaperTile(element: HTMLElement, style: PaperStyle, view: Window) {
  const css = view.getComputedStyle(element);
  if (css.backgroundImage === "none") return;
  const [width, height] = css.backgroundSize.split(/\s+/).map(parseFloat);
  if (!height) return;
  const ruled = style === "ruled" || style === "wide-ruled";
  const tile = element.ownerDocument.createElement("canvas");
  tile.width = ruled ? 1 : Math.ceil(width * 2);
  tile.height = Math.ceil(height * 2);
  const context = tile.getContext("2d");
  if (!context) return;
  context.fillStyle = css.getPropertyValue(style === "dotted" ? "--paper-dot" : "--paper-guide").trim();
  if (style === "dotted") {
    context.arc(tile.width / 2, tile.height / 2, 2, 0, Math.PI * 2);
    context.fill();
  } else if (ruled) {
    context.fillRect(0, 0, tile.width, 2);
  } else {
    context.fillStyle = css.getPropertyValue("--paper-vertical-guide").trim();
    context.fillRect(0, 0, 2, tile.height);
    context.fillStyle = css.getPropertyValue("--paper-guide").trim();
    context.fillRect(0, 0, tile.width, 2);
  }
  // The canvas exporter repeats image tiles more reliably than CSS gradients.
  element.style.backgroundImage = `url("${tile.toDataURL("image/png")}")`;
}

export async function exportNotebookAsImage(element: HTMLElement, filename: string): Promise<void> {
  await document.fonts?.ready;
  const html2canvas = (await import("html2canvas-pro")).default;
  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: "#ffffff",
    ignoreElements: (node) => node.classList.contains("no-print"),
    onclone: async (clone, paper) => {
      for (const face of document.fonts ?? []) {
        if (face.family.startsWith("NexScript-")) clone.fonts.add(face);
      }
      await clone.fonts.ready;
      alignPaperRules(paper);
      const style = paper.closest<HTMLElement>("[data-paper-style]")?.dataset.paperStyle;
      const view = clone.defaultView;
      if (view && isPaperStyle(style) && style !== "plain") {
        for (const element of paper.querySelectorAll<HTMLElement>("[data-paper-line], .paper-spare-space")) {
          rasterizePaperTile(element, style, view);
        }
      }
    },
  });

  const link = document.createElement("a");
  link.download = filename.endsWith(".png") ? filename : `${filename}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

export async function printNotebook(title: string): Promise<void> {
  await document.fonts?.ready;
  const previousTitle = document.title;
  document.title = title;
  try {
    window.print();
  } finally {
    document.title = previousTitle;
  }
}
