import test from "node:test";
import assert from "node:assert/strict";
import { describeSyntheticIncomePdfStatus } from "../lib/inspectorIncomePdfFeedback";

test("fictional PDF feedback identifies the requested year in every state without claiming receipt",()=>{
 for(const year of [2024,2025,2026]){
   assert.equal(describeSyntheticIncomePdfStatus(year,"preparing"),`Preparing fictional ${year} income PDF.`);
   assert.equal(describeSyntheticIncomePdfStatus(year,"requested"),`Fictional ${year} PDF download requested. Check your browser downloads.`);
   assert.equal(describeSyntheticIncomePdfStatus(year,"failed"),`The fictional ${year} income PDF could not be prepared. Try again or use the sample text report.`);
 }
});
