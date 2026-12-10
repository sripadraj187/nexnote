declare module "imagetracerjs" {
  type Segment = { x1: number; y1: number; x2: number; y2: number } &
    ({ type: "L" } | { type: "Q"; x3: number; y3: number });
  interface TracedPath { segments: Segment[]; isholepath: boolean }
  interface Color { r: number; g: number; b: number; a: number }

  const tracer: {
    imagedataToTracedata(
      image: { width: number; height: number; data: Uint8ClampedArray },
      options: {
        pal: Color[]; colorquantcycles: number; mincolorratio: number; pathomit: number;
        ltres: number; qtres: number; rightangleenhance: boolean;
      },
    ): { layers: TracedPath[][] };
  };
  export default tracer;
}
