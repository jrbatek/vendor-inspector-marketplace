import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { pendingDemoEvidenceCount } from "../lib/qualificationRecommendationEvidence";
import { recommendDemoQualifications } from "../lib/demoQualificationWorkflow";

test("recommendations distinguish pending samples from held qualifications and preserve ranking", () => {
  const draft={qualificationId:"api-510",issued:"2025-05-01",expires:"2028-05-01",verified:false};
  const baseline=recommendDemoQualifications("US Gulf Coast","Pressure equipment",[]);
  const pending=recommendDemoQualifications("US Gulf Coast","Pressure equipment",[draft,draft,{...draft,qualificationId:"api-653"}]);
  assert.deepEqual(pending.map(item=>[item.id,item.score]),baseline.map(item=>[item.id,item.score]));
  assert.equal(pending.find(item=>item.id==="api-510")?.pendingEvidenceCount,2);
  assert.equal(pending.find(item=>item.id==="api-653")?.pendingEvidenceCount,1);
  assert.equal(pendingDemoEvidenceCount("api-510",[{...draft,verified:true}]),0);
  assert.ok(!recommendDemoQualifications("US Gulf Coast","Pressure equipment",[{...draft,verified:true}]).some(item=>item.id==="api-510"));
  assert.ok(recommendDemoQualifications("US Gulf Coast","Pressure equipment",[{...draft,verified:true,expires:"2026-01-01"}]).some(item=>item.id==="api-510"));
});
test("recommendation cards explain fictional demand, fit, score and pending evidence",()=>{
  const page=readFileSync("app/demo/inspector-documents/page.tsx","utf8");
  for(const marker of ["30-point bonus","not a count of unique jobs","Ranking score {item.score}","in {region}","item.pendingEvidenceCount > 0","verification is still pending","Official requirements"]) assert.ok(page.includes(marker),marker);
});
