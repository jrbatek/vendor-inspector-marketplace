import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const source=readFileSync("app/demo/agency/page.tsx","utf8");
test("a replacement roster clears stale aggregate results before validation or async reading",()=>{
  const start=source.indexOf("const previewRoster=async");
  const handler=source.slice(start,source.indexOf("const [reportFocus",start));
  const ordered=["if(!file)return;","const selection=++latestRosterSelection.current;","setRosterPreview(null);","if(!/\\.csv$/i.test(file.name))","if(file.size>512_000)","const content=await file.text();","if(selection!==latestRosterSelection.current)return;","if(!content.trim())","setRosterPreview(previewAgencyRosterCsv(content));"];
  let previous=-1;
  for(const expected of ordered){
    const index=handler.indexOf(expected);
    assert.ok(index>previous,expected);
    previous=index;
  }
  assert.ok(handler.includes("if(selection===latestRosterSelection.current)setRosterError"));
  assert.ok(handler.includes("finally{if(selection===latestRosterSelection.current)setRosterPending(false);}"));
  assert.ok(source.includes("(rosterPreview||rosterPending)&&<button"));
  assert.ok(source.includes("setRosterCleared(true);setRosterPending(false);"));
  assert.doesNotMatch(handler,/fetch\(|supabase/);
});
