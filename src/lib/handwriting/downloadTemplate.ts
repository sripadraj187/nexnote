import { makeCanvas } from "./photo";
import { CHARACTERS, cellFor, registrationCorners, TEMPLATE } from "./template";

export async function downloadTemplate() {
  const { jsPDF } = await import("jspdf");
  const { width, height, markerSize } = TEMPLATE;
  const { canvas, context } = makeCanvas(width * 2, height * 2);
  context.scale(2, 2);
  context.fillStyle = "#000000";
  for (const { x, y } of registrationCorners(width, height)) {
    context.fillRect(x - markerSize / 2, y - markerSize / 2, markerSize, markerSize);
  }
  context.font = "bold 34px Georgia";
  context.fillText("NexScript handwriting template", 55, 87);
  context.font = "16px Arial";
  context.fillText("Write one printed character per box with a dark pen, using the faint baseline.", 55, 118);
  context.fillText("Leave the black squares visible. Use your own handwriting. Do not add a signature.", 55, 143);
  context.font = "15px Arial";
  CHARACTERS.forEach((character, index) => {
    const cell = cellFor(index);
    const left = cell.x - 3;
    const top = cell.y - 21;
    context.strokeStyle = "#e4dfd5";
    context.lineWidth = 1;
    context.strokeRect(left, top, TEMPLATE.cellWidth, TEMPLATE.cellHeight);
    context.fillStyle = "#5b5348";
    context.fillText(character, left + 6, top + 16);
    context.strokeStyle = "#e3ddd1";
    context.beginPath();
    context.setLineDash([4, 4]);
    context.moveTo(cell.x + 4, cell.y + cell.baseline);
    context.lineTo(cell.x + cell.width - 4, cell.y + cell.baseline);
    context.stroke();
    context.setLineDash([]);
  });
  const pdf = new jsPDF({ format: "a4", orientation: "portrait", unit: "mm", precision: 3 });
  const paperWidth = pdf.internal.pageSize.getWidth();
  const imageWidth = paperWidth - 12;
  const imageHeight = imageWidth * height / width;
  pdf.addImage(canvas.toDataURL("image/png"), "PNG", 6, (pdf.internal.pageSize.getHeight() - imageHeight) / 2, imageWidth, imageHeight);
  pdf.save("nexscript-handwriting-template.pdf");
}
