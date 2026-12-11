import assert from "node:assert/strict";
import { test } from "node:test";
import { DEFAULT_HANDWRITING, parseNewPageStyle } from "../src/lib/handwriting/preferences";
import { paperLayoutForStyle, parseNewPageLayout, resolvePaperInk, resolvePaperLayout } from "../src/lib/notebook/paperLayout";

test("older notebook and default styles keep their saved paper choices", () => {
  const writing = parseNewPageStyle(JSON.stringify({ ...DEFAULT_HANDWRITING, paper: "dotted" }));
  assert.equal(writing?.paper, "dotted");
  assert.deepEqual(parseNewPageLayout("", writing?.paper), { style: "dotted", margin: false, theme: "cream" });
  assert.deepEqual(resolvePaperLayout(undefined, "grid"), { style: "grid", margin: false, theme: "cream" });
  assert.deepEqual(resolvePaperLayout(undefined), { style: "ruled", margin: true, theme: "cream" });
});

test("saved page layouts override legacy choices and retain custom margins", () => {
  assert.deepEqual(parseNewPageLayout('{"style":"wide-ruled","margin":false}', "plain"),
    { style: "wide-ruled", margin: false, theme: "cream" });
  assert.deepEqual(parseNewPageLayout('{"style":"plain","margin":true}', "grid"),
    { style: "plain", margin: true, theme: "cream" });
  assert.deepEqual(parseNewPageLayout('{"style":"unknown"}', "grid"), { style: "grid", margin: false, theme: "cream" });
});

test("saved paper and pen colors survive a reload and ruling changes", () => {
  const layout = parseNewPageLayout('{"style":"ruled","margin":true,"theme":"white","ink":"blue"}');
  assert.deepEqual(layout, { style: "ruled", margin: true, theme: "white", ink: "blue" });
  assert.deepEqual(paperLayoutForStyle("grid", layout), { style: "grid", margin: false, theme: "white", ink: "blue" });
  assert.equal(resolvePaperInk(layout, "sepia"), "blue");
});

test("white defaults to black and older pen choices remain available", () => {
  const white = resolvePaperLayout({ style: "ruled", theme: "white" });
  assert.equal(resolvePaperInk(white), "black");
  assert.equal(resolvePaperInk(white, "blue"), "blue");
  const legacy = parseNewPageStyle(JSON.stringify({ ...DEFAULT_HANDWRITING, ink: "forest" }));
  assert.equal(resolvePaperInk(resolvePaperLayout(undefined), legacy?.ink), "forest");
  assert.deepEqual(resolvePaperLayout({ style: "plain", theme: "unknown", ink: "unknown" }),
    { style: "plain", margin: false, theme: "cream" });
});
