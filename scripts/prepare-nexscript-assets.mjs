import { copyFile, mkdir, readdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const assets = fileURLToPath(new URL("../public/nexscript-assets/", import.meta.url));
const ocrWorker = require.resolve("tesseract.js/dist/worker.min.js");
const core = dirname(createRequire(ocrWorker).resolve("tesseract.js-core"));
const pdfWorker = require.resolve("pdfjs-dist/build/pdf.worker.min.mjs");
const trainingData = require.resolve("@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz");
const coreFiles = (await readdir(core)).filter((name) => /-lstm\.wasm(\.js)?$/.test(name));

await mkdir(join(assets, "ocr"), { recursive: true });
await Promise.all([
  copyFile(ocrWorker, join(assets, "ocr", "worker.min.js")),
  copyFile(trainingData, join(assets, "ocr", "eng.traineddata.gz")),
  copyFile(pdfWorker, join(assets, "pdf.worker.min.mjs")),
  ...coreFiles.map((name) => copyFile(join(core, name), join(assets, "ocr", name))),
]);
