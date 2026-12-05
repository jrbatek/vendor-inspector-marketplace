import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const workflow = fs.readFileSync(
  path.join(process.cwd(), ".github/workflows/production-smoke.yml"),
  "utf8",
);

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

test("production smoke continuously covers the complete synthetic client and inspector demo surfaces", () => {
  for (const route of [
    "/demo/client",
    "/demo/client-inspections",
    "/demo/inspector-work-history",
    "/demo/client-analytics",
    "/demo/client-history",
    "/demo/client-operations",
    "/demo/client-data",
    "/demo/inspector",
    "/demo/inspector-selection-outcomes",
    "/demo/inspector-documents",
    "/demo/inspector-income",
    "/email-requirements?demo=1",
  ]) {
    assert.match(workflow, new RegExp(escapeRegex(route)));
  }
});

test("production smoke protects server-rendered demo boundaries without misreading hydrated query state", () => {
  assert.match(workflow, /grep -Fqi 'Demo Mode'/);
  assert.match(workflow, /route" == \/demo\/\*/);
  assert.doesNotMatch(workflow, /route" == \/demo\/\* \|\| "\$route" == \*"demo=1"\*/);
});

test("production smoke verifies stable route-specific client and inspector experience markers", () => {
  for (const marker of [
    "Client Demo",
    "Inspections in Progress",
    "Choose how to source inspectors",
    "Client contracts",
    "Work History",
    "Analytics",
    "Commercial and account management",
    "InspectSource API",
    "Inspector Demo",
    "Selection Insights",
    "Qualification Documents",
    "Assignment earnings",
    "Email Requirements",
  ]) {
    assert.match(workflow, new RegExp(escapeRegex(marker)));
  }
});

test("production smoke uses stable rendered client/agency headings, not stale or HTML-escaped markers",()=>{
  assert.doesNotMatch(workflow,/Contracted Agency Sourcing/);
  assert.doesNotMatch(workflow,/Contracts, Commercials & Analytics/);
  assert.match(workflow,/Choose how to source inspectors/);
  assert.match(workflow,/Client contracts/);
  assert.match(workflow,/Inspections in Progress/);
  assert.match(workflow,/Work History/);
});

test("production smoke also checks synthetic Inspector financial, qualifications and insights entry routes",()=>{
 for(const route of ["/demo/inspector-income","/demo/inspector-documents","/demo/inspector-selection-outcomes"])
  assert.ok(workflow.includes('"' + route + '"'),route);
});

test("dispatch smoke refuses an unexpected merged-main SHA and preserves legacy push tests",()=>{
 assert.match(workflow,/workflow_dispatch:/);
 assert.match(workflow,/expected_sha:/);
 assert.match(workflow,/EXPECTED_SHA:.*inputs\.expected_sha/);
 assert.match(workflow,/GITHUB_SHA.*EXPECTED_SHA/);
 assert.match(workflow,/\[a-f0-9\]\{40\}/);
 assert.match(workflow,/branches: \[main\]/);
});

test("Agency Affiliations production smoke marker matches the meaningful first server-rendered heading", () => {
  const agencyPage = fs.readFileSync(path.join(process.cwd(), "app/demo/agency-affiliations/page.tsx"), "utf8");
  const routesBlock = workflow.match(/routes=\(\s*([\s\S]*?)\s*\)/)?.[1] ?? "";
  const expectedBlock = workflow.match(/expected=\(\s*([\s\S]*?)\s*\)/)?.[1] ?? "";
  const routes = Array.from(routesBlock.matchAll(/"([^"]+)"/g), match => match[1]);
  const markers = Array.from(expectedBlock.matchAll(/"([^"]+)"/g), match => match[1]);
  const index = routes.indexOf("/demo/agency-affiliations");
  assert.ok(index >= 0, "Agency Affiliation demo must be covered by production smoke");
  assert.equal(routes.length, markers.length, "One marker is required for every tested production route");
  assert.equal(markers[index], "Resource Affiliations", "Do not use stale Agency Resource Affiliations marker");
  assert.match(agencyPage, /if\(!hydrated\) return <main[^;]*<h1>Resource Affiliations<\/h1>/);
  assert.match(agencyPage, /No login is required/);
});


test("production smoke refuses to pass against an older production alias while main is still building", () => {
  assert.match(workflow, /GH_TOKEN:\s*\$\{\{ github\.token \}\}/);
  assert.match(workflow, /gh api "repos\/\$GITHUB_REPOSITORY\/git\/ref\/heads\/main"/);
  assert.match(workflow, /current_main.*GITHUB_SHA/);
  assert.match(workflow, /gh api "repos\/\$GITHUB_REPOSITORY\/commits\/\$GITHUB_SHA\/status"/);
  assert.match(workflow, /\.context == "Vercel"/);
  assert.match(workflow, /if \[ "\$vercel_state" = "success" \]/);
  assert.match(workflow, /if \[ "\$vercel_state" = "failure" \]/);
  assert.match(workflow, /if \[ "\$production_ready" != true \]/);
  assert.ok(workflow.indexOf("production_ready=false") > 0);
  assert.ok(workflow.indexOf("production_ready=false") < workflow.indexOf("routes=("),
    "Exact-main READY must precede every HTTP route probe");
  assert.match(workflow, /timeout-minutes: 14/);
});

test("legacy demo routes verify the canonical embedded destinations after redirects", () => {
  const routesBlock = workflow.match(/routes=\(\s*([\s\S]*?)\s*\)/)?.[1] ?? "";
  const expectedBlock = workflow.match(/expected=\(\s*([\s\S]*?)\s*\)/)?.[1] ?? "";
  const routes = Array.from(routesBlock.matchAll(/"([^"]+)"/g), match => match[1]);
  const markers = Array.from(expectedBlock.matchAll(/"([^"]+)"/g), match => match[1]);
  assert.equal(routes.length, markers.length, "All production routes must retain their own expected heading");
  assert.equal(markers[routes.indexOf("/demo/client-history")], "Analytics", "Legacy Client History must redirect to Analytics");
  assert.equal(markers[routes.indexOf("/demo/inspector")], "Inspector Demo", "Canonical InspectorHub must remain probed");
  assert.ok(!routes.includes("/demo/inspector-reports"), "Next.js hash redirects are browser-verified instead of requiring final curl HTTP 200");
  const legacyInspector = fs.readFileSync("app/demo/inspector-reports/page.tsx", "utf8");
  const inspectorBrowser = fs.readFileSync("scripts/smoke-inspector-demo.mjs", "utf8");
  assert.ok(legacyInspector.includes('redirect("/demo/inspector#work")'), "Legacy reports must target Work History");
  assert.ok(inspectorBrowser.includes('url.pathname === "/demo/inspector" && url.hash === "#work"'), "Chromium must verify legacy route destination");
  assert.doesNotMatch(workflow, /"Inspection History"/, "Do not restore obsolete Client Inspection History route marker");
});


test("production smoke probes both nested synthetic Agency search surfaces with rendered markers",()=>{
  const routesBlock = workflow.match(/routes=\(\s*([\s\S]*?)\s*\)/)?.[1] ?? "";
  const expectedBlock = workflow.match(/expected=\(\s*([\s\S]*?)\s*\)/)?.[1] ?? "";
  const routes = Array.from(routesBlock.matchAll(/"([^"]+)"/g), match => match[1]);
  const markers = Array.from(expectedBlock.matchAll(/"([^"]+)"/g), match => match[1]);
  assert.equal(routes.length,markers.length);
  assert.equal(new Set(routes).size,routes.length);
  for(const [route,marker,file] of [["/demo/agency-resources","Synthetic sample pool.","app/demo/agency-resources/page.tsx"],["/demo/agency-opportunities","Search all synthetic opportunities","app/demo/agency-opportunities/page.tsx"]]){
    const index=routes.indexOf(route);
    assert.ok(index>=0,route);
    assert.equal(markers[index],marker);
    assert.ok(fs.readFileSync(file,"utf8").includes(marker),file);
  }
});

test("production smoke shell arrays preserve YAML literal-block indentation",()=>{
  for(const name of ["routes","expected"]){
    const block=workflow.match(new RegExp("^ {10}"+name+"=\\(\\n([\\s\\S]*?)^ {10}\\)","m"))?.[1];
    assert.ok(block,name);
    for(const line of block.split("\n").filter(Boolean))assert.match(line,/^ {12}"[^"]+"$/);
  }
});
