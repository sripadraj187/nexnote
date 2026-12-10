import assert from "node:assert/strict";
import { test } from "node:test";
import { DEFAULT_HANDWRITING, parseNewPageStyle } from "../src/lib/handwriting/preferences";
import { parseNewPageLayout, resolvePaperLayout } from "../src/lib/notebook/paperLayout";

test("older notebook and default styles keep their saved paper choices", () => {
  const writing = parseNewPageStyle(JSON.stringify({ ...DEFAULT_HANDWRITING, paper: "dotted" }));
  assert.equal(writing?.paper, "dotted");
  assert.deepEqual(parseNewPageLayout("", writing?.paper), { style: "dotted", margin: false });
  assert.deepEqual(resolvePaperLayout(undefined, "grid"), { style: "grid", margin: false });
  assert.deepEqual(resolvePaperLayout(undefined), { style: "ruled", margin: true });
});

test("saved page layouts override legacy choices and retain custom margins", () => {
  assert.deepEqual(parseNewPageLayout('{"style":"wide-ruled","margin":false}', "plain"),
    { style: "wide-ruled", margin: false });
  assert.deepEqual(parseNewPageLayout('{"style":"plain","margin":true}', "grid"),
    { style: "plain", margin: true });
  assert.deepEqual(parseNewPageLayout('{"style":"unknown"}', "grid"), { style: "grid", margin: false });
});
