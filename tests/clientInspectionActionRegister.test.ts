import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {ACTIVE_DEMO_INSPECTIONS,activeInspectionActionRegister,filterActiveInspections,EMPTY_INSPECTION_FILTERS} from "../lib/clientActiveInspections";

test("action register orders and labels all seven fictional assignments without mutating source records",()=>{
 const original=JSON.stringify(ACTIVE_DEMO_INSPECTIONS);
 const actions=activeInspectionActionRegister(ACTIVE_DEMO_INSPECTIONS);
 assert.equal(actions.length,7);
 assert.deepEqual(actions.map(row=>row.due),[...actions.map(row=>row.due)].sort());
 assert.equal(actions[0].project,"Pacific Hydrogen Hub");
 assert.equal(actions[0].urgency,"Overdue");
 assert.equal(actions[1].urgency,"Due today");
 assert.equal(actions.filter(row=>row.urgency==="Upcoming").length,5);
 assert.equal(new Set(actions.map(row=>row.inspectionId)).size,7);
 assert.equal(JSON.stringify(ACTIVE_DEMO_INSPECTIONS),original);
});
test("action register respects inspection filter subsets and empty states",()=>{
 const first=ACTIVE_DEMO_INSPECTIONS[0];
 const selected=filterActiveInspections(ACTIVE_DEMO_INSPECTIONS,{...EMPTY_INSPECTION_FILTERS,project:first.project});
 assert.deepEqual(activeInspectionActionRegister(selected).map(row=>row.inspectionId),[first.id]);
 assert.deepEqual(activeInspectionActionRegister([]),[]);
 assert.equal(activeInspectionActionRegister(selected,"2026-11-20")[0].urgency,"Overdue");
});
test("fictional action register is accessible, links to matching detail and has legible control states",()=>{
 const page=readFileSync("app/demo/client-inspections/page.tsx","utf8");
 const smoke=readFileSync("scripts/smoke-client-inspections.mjs","utf8");
 assert.match(page,/aria-labelledby="action-register-title"/);
 assert.match(page,/activeInspectionActionRegister\(rows\)/);
 assert.match(page,/href=\{\x60#inspection-\$\{action.inspectionId\}\x60\}/);
 assert.match(page,/id=\{\x60inspection-\$\{row.id\}\x60\}/);
 assert.match(page,/event\.preventDefault\(\);openInspection\(action\.inspectionId\)/);
 assert.match(page,/actionRegister td a:focus-visible/);
 assert.match(page,/\.urgencyOverdue\{background:#fee2e2;color:#991b1b\}/);
 assert.match(smoke,/Action register must show all seven fictional outstanding actions/);
 assert.doesNotMatch(page,/supabase|createClient|fetch\(/);
});

test("server-rendered seven-inspection smoke tolerates React attribute ordering",()=>{
 const smoke=readFileSync("scripts/smoke-local.mjs","utf8");
 const start=smoke.indexOf("function assertDemoEntrySmoke(");
 const end=smoke.indexOf("\nconst child = spawn",start);
 assert.ok(start>=0 && end>start);
 const verify=new Function(smoke.slice(start,end)+"\nreturn assertDemoEntrySmoke;")() as (route:string,html:string)=>void;
 const back='<button tabindex="-1" aria-hidden="true" aria-label="Back to top"></button>';
 const card='<article id="inspection-example" class="inspection"><button type="button">Open Inspection +</button></article>';
 const valid=back+"Seven fictional inspections"+card.repeat(7);
 for(const route of ["/demo/client","/demo/client-inspections"]){
  assert.doesNotThrow(()=>verify(route,valid));
  for(const bad of [valid.replace(card,""),valid.replace("Open Inspection +","Open"),valid+back,valid.replace('aria-hidden="true"','aria-hidden="false"'),valid+"Log in to view the client workspace",valid.replace("Seven fictional inspections","")]) assert.throws(()=>verify(route,bad));
 }
});

test("public demo route smoke rejects redirects and other non-200 responses",()=>{
 const smoke=readFileSync("scripts/smoke-local.mjs","utf8");
 const start=smoke.indexOf("function assertPublicDemoResponse(");
 const end=smoke.indexOf("\nconst child = spawn",start);
 assert.ok(start>=0 && end>start);
 const verify=new Function(smoke.slice(start,end)+"\nreturn assertPublicDemoResponse;")() as (route:string,status:number)=>void;
 for(const route of ["/demo/client","/demo/client-inspections","/demo/inspector","/demo/agency","/demo/client-agency-sourcing","/demo/client-data","/demo/agency-resources","/demo/client-analytics","/demo/client-operations"]){
  assert.ok(smoke.includes(JSON.stringify(route)));
  assert.doesNotThrow(()=>verify(route,200));
  for(const status of [204,301,302,303,307,308,401,403,404,500]) assert.throws(()=>verify(route,status));
 }
 // Live routes retain existing behavior, including legitimate auth redirects.
 assert.doesNotThrow(()=>verify("/client-dashboard",307));
 assert.match(smoke,/assertPublicDemoResponse\(route, response\.status\)/);
});
