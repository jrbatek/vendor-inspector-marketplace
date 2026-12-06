import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
const page = readFileSync("app/demo/client-inspections/page.tsx", "utf8");
const smoke = readFileSync("scripts/smoke-client-inspections.mjs", "utf8");

test("fictional action register exposes a named keyboard-scrollable region only when populated", () => {
  assert.ok(page.includes('{actionRegister.length > 0 ? <><p id="action-table-scroll-help"'));
  assert.ok(page.includes('role="region" aria-label="Synthetic action table" aria-describedby="action-table-scroll-help" tabIndex={0}'));
  assert.ok(page.includes('Keyboard: focus the table area and use the arrow keys.'));
  assert.ok(page.includes('.actionTableWrap{max-width:100%;overflow-x:auto}'));
  assert.ok(page.includes('.actionTableWrap:focus-visible{outline:3px solid #0f766e;outline-offset:-3px}'));
  assert.ok(page.includes('</tbody></table></div></> : <p className="actionEmpty">'));
  assert.ok(page.includes('actionRegister.map((action,index)'));
  assert.ok(page.includes('exportActiveDemoActionRegisterCsv(actionRegister)'));
  assert.ok(smoke.includes('await actionTable.press("ArrowRight")'));
  assert.ok(smoke.includes('Action table must have a visible keyboard focus target'));
});
