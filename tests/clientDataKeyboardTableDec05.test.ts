import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
const page = readFileSync("app/demo/client-data/page.tsx","utf8");
const smoke = readFileSync("scripts/smoke-demo-control-visibility.mjs","utf8");
test("synthetic data table is reachable, labelled and visibly focused for keyboard scrolling", () => {
  assert.ok(page.includes('role="region" aria-label="Synthetic inspection records table" aria-describedby="client-data-scroll-help" tabIndex={0}'));
  assert.ok(page.includes('id="client-data-scroll-help"'));
  assert.ok(page.includes('Keyboard: focus the table area and use the arrow keys.'));
  assert.ok(page.includes('.tableWrap{overflow-x:auto}'));
  assert.ok(page.includes('.tableWrap:focus-visible{outline:3px solid #0f766e;outline-offset:-3px}'));
  assert.ok(page.includes('filteredRows.map(row=><tr'));
  assert.ok(smoke.includes('await tableRegion.press("ArrowRight")'));
  assert.ok(smoke.includes('Client data table must have a visible keyboard focus target'));
});
