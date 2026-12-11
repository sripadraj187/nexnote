import { z } from "zod";
import { DIAGRAM_HEIGHT, DIAGRAM_WIDTH } from "@/lib/notebook/diagramGeometry";

const xCoordinate = z.number().min(0).max(DIAGRAM_WIDTH);
const yCoordinate = z.number().min(0).max(DIAGRAM_HEIGHT);
const point = z.tuple([xCoordinate, yCoordinate]);
const style = { tone: z.enum(["neutral", "accent", "secondary"]).optional() };
const closedStyle = { ...style, fill: z.boolean().optional() };
const lineStyle = { ...style, arrow: z.boolean().optional(), dashed: z.boolean().optional() };

const DiagramElementSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("rect"),
    x: xCoordinate,
    y: yCoordinate,
    width: z.number().positive().max(DIAGRAM_WIDTH),
    height: z.number().positive().max(DIAGRAM_HEIGHT),
    ...closedStyle,
  }),
  z.object({
    type: z.literal("ellipse"),
    cx: xCoordinate,
    cy: yCoordinate,
    rx: z.number().positive().max(DIAGRAM_WIDTH / 2),
    ry: z.number().positive().max(DIAGRAM_HEIGHT / 2),
    ...closedStyle,
  }),
  z.object({ type: z.literal("polyline"), points: z.array(point).min(2).max(24), ...lineStyle }),
  z.object({ type: z.literal("polygon"), points: z.array(point).min(3).max(24), ...closedStyle }),
  z.object({ type: z.literal("curve"), from: point, control: point, to: point, ...lineStyle }),
  z.object({
    type: z.literal("label"),
    x: xCoordinate,
    y: yCoordinate,
    text: z.string().trim().min(1).max(80),
    anchor: z.enum(["start", "middle", "end"]).optional(),
    ...style,
  }),
]);

export const DiagramDrawingSchema = z.object({
  elements: z.array(DiagramElementSchema).min(2).max(60),
}).superRefine(({ elements }, context) => {
  let labels = 0;
  elements.forEach((element, index) => {
    if (element.type === "label") labels++;

    const rectOverflows = element.type === "rect" &&
      (element.x + element.width > DIAGRAM_WIDTH || element.y + element.height > DIAGRAM_HEIGHT);
    const ellipseOverflows = element.type === "ellipse" &&
      (element.cx - element.rx < 0 || element.cy - element.ry < 0 ||
        element.cx + element.rx > DIAGRAM_WIDTH || element.cy + element.ry > DIAGRAM_HEIGHT);
    if (rectOverflows || ellipseOverflows) {
      context.addIssue({ code: "custom", path: ["elements", index], message: "Shape exceeds the diagram bounds" });
    }
  });
  if (labels === 0 || labels === elements.length) {
    context.addIssue({ code: "custom", path: ["elements"], message: "A diagram needs geometry and a label" });
  }
});

export type DiagramElement = z.infer<typeof DiagramElementSchema>;
export type DiagramDrawing = z.infer<typeof DiagramDrawingSchema>;
