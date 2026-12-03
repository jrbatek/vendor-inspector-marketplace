import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";
import {getInspectorDemoAssignmentCards, getInspectorDemoAssignmentDue} from "../components/InspectorDemoAssignment";

test("fictional assignment cards use the same stage and complete next action as the detail", () => {
  const cards = getInspectorDemoAssignmentCards();
  assert.deepEqual(cards, [
    ["LNG Compressor Package", "FAT evidence review", "Verify missing test-bay calibration certificates and submit the November 12–13 FAT witness report."],
    ["Gulf Horizon Refinery Upgrade", "NCR follow-up", "Verify corrected material-traceability evidence and hydrotest witness records; finalize the piping inspection report."],
    ["Orion Deepwater Platform", "Travel pending", "Confirm itinerary and site access; vendor to supply final FAT procedure."],
  ]);
  assert.equal(new Set(cards.map(card => card[0])).size, 3);
  assert.notEqual(cards, getInspectorDemoAssignmentCards());
  for (const [project] of cards) assert.notEqual(getInspectorDemoAssignmentDue(project), "Due date to be confirmed");
  const page = readFileSync("app/demo/inspector/page.tsx", "utf8");
  const detail = readFileSync("components/InspectorDemoAssignment.tsx", "utf8");
  assert.ok(page.includes("getInspectorDemoAssignmentCards().map(a=>"));
  assert.ok(page.includes("getInspectorDemoAssignmentDue(a[0])"));
  assert.ok(page.includes("onClick={()=>setAssignment(a[0])}"));
  assert.ok(detail.includes("Object.entries(DETAILS).map(([project, detail]) => [project, detail.status, detail.next])"));
  assert.ok(detail.includes("Stage · {detail.status}"));
  assert.ok(detail.includes("<p>{detail.next}</p>"));
});
