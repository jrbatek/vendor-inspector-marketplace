import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { demoAssignmentReportParams, demoReportNarrative } from "../lib/demoAssignmentReport";

test("fictional planned FAT checklist never represents unperformed inspection as accepted",()=>{
  assert.deepEqual(demoAssignmentReportParams("planned"),{assignmentState:"planned",ncr:"0"});
  const report=demoReportNarrative(false,"planned");
  assert.equal(report.title,"PLANNED INSPECTION CHECKLIST");
  assert.match(report.scope,/has not yet been performed/);
  assert.match(report.result,/No inspection result/);
  assert.match(report.finding,/Not yet inspected/);
});
test("fictional punch item and NCR remain distinct and block final release",()=>{
  assert.deepEqual(demoAssignmentReportParams("punch"),{assignmentState:"punch",ncr:"0"});
  assert.deepEqual(demoAssignmentReportParams("ncr"),{assignmentState:"ncr",ncr:"1"});
  assert.match(demoReportNarrative(false,"punch").finding,/DEMO-PUNCH-4102.*not a formal NCR/);
  assert.match(demoReportNarrative(false,"punch").result,/pending verification/);
  assert.match(demoReportNarrative(true,"ncr").finding,/DEMO-NCR-4118/);
  assert.match(demoReportNarrative(true,"ncr").result,/NCR remains open/);
});
test("legacy fictional work-history and client report requests retain their original default narrative",()=>{
  assert.equal(demoReportNarrative(true,null).attention,true);
  assert.match(demoReportNarrative(true,null).finding,/NCR-001/);
  assert.equal(demoReportNarrative(false,null).attention,false);
  assert.match(demoReportNarrative(false,null).finding,/No NCRs raised/);
  assert.deepEqual(demoReportNarrative(false,"unknown"),demoReportNarrative(false,null));
});
test("assignment fixture state is passed to the existing synthetic PDF route",()=>{
  const assignment=readFileSync("components/InspectorDemoAssignment.tsx","utf8");
  for(const [project,state] of [["LNG Compressor Package","punch"],["Gulf Horizon Refinery Upgrade","ncr"],["Orion Deepwater Platform","planned"]]) assert.ok(assignment.includes('  "'+project+'": {\n    reportState: "'+state+'",'),project);
  assert.ok(assignment.includes("...demoAssignmentReportParams(workflow.reportState)"));
  const route=readFileSync("app/api/demo/report/route.ts","utf8");
  for(const marker of ['demoReportNarrative(ncr,q.get("assignmentState"))','narrative.title','narrative.scopeTitle,narrative.scope','narrative.result','narrative.finding','Synthetic demonstration report - SAMPLE ONLY']) assert.ok(route.includes(marker),marker);
});
