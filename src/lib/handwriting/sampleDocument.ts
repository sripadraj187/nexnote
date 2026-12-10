import { makeCanvas, photoCanvas } from "./photo";

const ASSETS = "/nexscript-assets";
export const MAX_SAMPLE_BYTES = 20 * 1024 * 1024;

export function isSamplePdf(file: File) {
  return file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
}

export async function renderSample(file: File, pageNumber = 1) {
  if (file.size > MAX_SAMPLE_BYTES) throw new Error("Choose a PDF under 20 MB or a JPG or PNG under 15 MB.");
  if (!isSamplePdf(file)) return { canvas: await photoCanvas(file, 2000), pageCount: 1 };

  const pdf = await import("pdfjs-dist");
  pdf.GlobalWorkerOptions.workerSrc = `${ASSETS}/pdf.worker.min.mjs`;
  const task = pdf.getDocument({
    data: new Uint8Array(await file.arrayBuffer()),
    enableXfa: false,
    maxImageSize: 30_000_000,
    useSystemFonts: true,
  });
  try {
    const document = await task.promise;
    if (pageNumber > document.numPages || pageNumber < 1) throw new Error("Choose a page within the PDF.");
    const page = await document.getPage(pageNumber);
    const initial = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({ scale: Math.min(4, 2000 / Math.max(initial.height, initial.width)) });
    const { canvas, context } = makeCanvas(Math.ceil(viewport.width), Math.ceil(viewport.height));
    await page.render({ canvas, canvasContext: context, viewport }).promise;
    return { canvas, pageCount: document.numPages };
  } catch (error) {
    if (error instanceof Error && error.name === "PasswordException") {
      throw new Error("Unlock the PDF and upload the unlocked copy.");
    }
    throw new Error("This PDF page could not be opened. Try a scanned PDF or export the page as a JPG or PNG.");
  } finally {
    await task.destroy();
  }
}
