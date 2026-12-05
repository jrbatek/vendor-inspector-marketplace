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

test("additional canonical demo routes reject live workspace shells and unexpected redirects",()=>{
 const smoke=readFileSync("scripts/smoke-local.mjs","utf8");
 const start=smoke.indexOf("function assertDemoEntrySmoke(");
 const end=smoke.indexOf("\nconst child = spawn",start);
 const [verify,verifyStatus]=new Function(smoke.slice(start,end)+"\nreturn [assertDemoEntrySmoke,assertPublicDemoResponse];")() as [(route:string,html:string)=>void,(route:string,status:number)=>void];
 const valid='<button tabindex="-1" aria-hidden="true" aria-label="Back to top"></button>';
 for(const route of ["/demo/agency-opportunities","/demo/agency-affiliations","/demo/agency-commercials","/demo/inspector-affiliations"]){
  assert.ok(smoke.includes(JSON.stringify(route)));
  assert.doesNotThrow(()=>verify(route,valid));
  assert.doesNotThrow(()=>verifyStatus(route,200));
  for(const audience of ["client","inspector","agency"]) assert.throws(()=>verify(route,valid+"Log in to view the "+audience+" workspace"));
  for(const status of [204,301,302,303,307,308,401,403,404,500]) assert.throws(()=>verifyStatus(route,status));
  assert.throws(()=>verify(route,valid+valid));
 }
});

test("retired Inspector Reports bookmark must resolve in Chromium to same-origin synthetic Work History",()=>{
 const browser=readFileSync("scripts/smoke-inspector-demo.mjs","utf8");
 const start=browser.indexOf("function isLegacyReportsDestination(");
 const end=browser.indexOf("\nasync function ready()",start);
 assert.ok(start>=0 && end>start);
 const verify=new Function(browser.slice(start,end)+"\nreturn isLegacyReportsDestination;")() as (url:URL,origin:string)=>boolean;
 const origin="http://127.0.0.1:3104";
 assert.equal(verify(new URL("/demo/inspector#work",origin),origin),true);
 for(const target of ["/login","/inspectorhub","/demo/inspector","/demo/inspector#profile","/demo/inspector?live=1#work","https://example.com/demo/inspector#work"]) assert.equal(verify(new URL(target,origin),origin),false);
 assert.ok(browser.includes("await page.waitForURL(url => isLegacyReportsDestination(url, new URL(base).origin)"));
 assert.ok(browser.includes("Legacy Reports redirect lost synthetic demo disclosure"));
});

test("action register links distinguish fictional inspection, project and task for assistive technology",()=>{
 const page=readFileSync("app/demo/client-inspections/page.tsx","utf8");
 const smoke=readFileSync("scripts/smoke-client-inspections.mjs","utf8");
 assert.ok(page.includes('aria-label={`Open inspection ${action.inspectionId} · ${action.project} · ${action.task}`}'));
 const actions=activeInspectionActionRegister(ACTIVE_DEMO_INSPECTIONS);
 const names=actions.map(action=>`Open inspection ${action.inspectionId} · ${action.project} · ${action.task}`);
 assert.equal(new Set(names).size,7);
 assert.ok(names.every(name=>name.startsWith("Open inspection DEMO-ACT-")));
 assert.ok(smoke.includes("Action register needs distinct accessible inspection link names"));
 assert.ok(smoke.includes("Action register accessible names must identify the matching fictional inspection"));
});
