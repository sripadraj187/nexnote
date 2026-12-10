const FONT_PROPERTIES = [
  "font-family", "font-size", "font-weight", "font-style", "font-stretch",
  "font-optical-sizing", "font-variation-settings", "line-height",
] as const;

export function alignPaperRules(paper: HTMLElement) {
  const style = paper.closest<HTMLElement>("[data-paper-style]")?.dataset.paperStyle;
  if (!style || style === "plain") return;

  const document = paper.ownerDocument;
  const view = document.defaultView;
  const writing = [...paper.querySelectorAll<HTMLElement>("[data-paper-line]")];
  if (!view || !writing.length) return;

  const samples = document.createElement("div");
  samples.style.cssText = "position:fixed; inset:0 auto auto 0; visibility:hidden; pointer-events:none; white-space:nowrap";
  const probes = new Map<string, { line: HTMLElement; marker: HTMLElement }>();
  const rows = writing.map((element) => {
    const css = view.getComputedStyle(element);
    const properties = FONT_PROPERTIES.map((property) => css.getPropertyValue(property));
    const key = properties.join("\n");
    if (!probes.has(key)) {
      const line = document.createElement("div");
      FONT_PROPERTIES.forEach((property, index) => line.style.setProperty(property, properties[index]));
      const marker = document.createElement("span");
      marker.style.cssText = "display:inline-block; width:0; height:0; vertical-align:baseline";
      line.append("Hg", marker);
      samples.append(line);
      probes.set(key, { line, marker });
    }
    return { element, key };
  });

  // The zero-height marker sits on the same baseline as the browser's text.
  document.body.append(samples);
  const baselines = new Map<string, number>();
  for (const [key, { line, marker }] of probes) {
    baselines.set(key, marker.getBoundingClientRect().top - line.getBoundingClientRect().top);
  }
  samples.remove();

  for (const { element, key } of rows) {
    const baseline = baselines.get(key);
    if (baseline !== undefined) element.style.setProperty("--paper-baseline", `${baseline}px`);
  }
}
