import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";

const source=readFileSync("app/demo/inspector/page.tsx","utf8");
test("opportunity feedback stays scoped and clears when scrollspy or navigation leaves the section",()=>{
  assert.ok(source.includes("// Clear opportunity feedback when manual scrolling changes the active section.\n useEffect(()=>{\n   if(section!==\"opportunities\"){setNotice(\"\");setNoticeSection(null);}\n },[section]);"));
  assert.ok(source.includes("notice&&noticeSection===\"opportunities\"&&<div className=\"notice\" role=\"status\">{notice}</div>"));
  assert.ok(source.includes("setSection(current);"));
  assert.ok(source.includes("window.addEventListener(\"scroll\",schedule,{passive:true});"));
  assert.ok(source.includes("setNoticeSection(\"opportunities\");"));
  assert.ok(source.includes("demoAction(\"Opportunity declined\");closeOpportunity()"));
  assert.ok(source.includes("demoAction(\"More information requested\");closeOpportunity()"));
  assert.ok(source.includes("demoAction(`Opportunity accepted at ${opp.rate} for ${opp.project}`);closeOpportunity()"));
  assert.ok(source.includes("setNotice(\"\");setNoticeSection(null);setOpp(null);setAssignment(null);setSection(s)"));
  assert.ok(source.includes("setSection(next);setAssignment(null);setOpp(null);setNotice(\"\");setNoticeSection(null);"));
});
