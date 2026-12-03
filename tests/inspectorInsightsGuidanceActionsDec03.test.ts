import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";
import {DEMO_PEER_COHORTS,peerPositioning} from "../lib/inspectorPeerPositioning";

const source=readFileSync("app/demo/inspector-selection-outcomes/page.tsx","utf8");
const hub=readFileSync("app/demo/inspector/page.tsx","utf8");

test("insights guidance links stay in the synthetic single-page workspace",()=>{
  const links=source.match(/<div className="guidanceLinks"[\s\S]*?<\/div>/)?.[0]??"";
  const destinations=Array.from(links.matchAll(/href="([^"]+)"/g),match=>match[1]);
  assert.deepEqual(destinations,["/demo/inspector#qualifications","/demo/inspector#calendar","/demo/inspector#work","/demo/inspector#opportunities"]);
  for(const href of destinations)assert.ok(hub.includes('id="'+href.split("#")[1]+'"'),href);
  assert.match(links,/role="group" aria-label="Review supporting evidence"/);
  assert.match(source,/\.guidanceLinks\{display:flex;flex-wrap:wrap/);
  assert.match(source,/a\{display:inline-flex;align-items:center;min-height:44px/);
});

test("live-region comparison context names selected filters without exposing a small cohort",()=>{
  const status=source.match(/<div role="status" aria-live="polite">[\s\S]*?<\/div>/)?.[0]??"";
  assert.match(status,/summary.available \?/);
  assert.match(status,/Comparison unavailable: at least \$\{MIN_PEER_COHORT\} peers are required/);
  assert.match(status,/\{filters.geography\} · \{filters.expertise\} · \{filters.inspectionType\}/);
  for(const cohort of DEMO_PEER_COHORTS)if(!peerPositioning(cohort).available)assert.deepEqual(peerPositioning(cohort),{available:false});
  assert.doesNotMatch(status,/cohort\.size|DEMO_PEER_COHORTS|individualRate/);
  assert.match(source,/No peer names, profiles, individual rates, individual outcomes/);
});
