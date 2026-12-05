import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const source=readFileSync("app/demo/agency-resources/page.tsx","utf8");
test("explicit pagination restores focus and visible result summary without stealing search focus",()=>{
  for(const expected of ["if(!paginationFocusPending.current)return;","paginationFocusPending.current=false;","status?.focus({preventScroll:true});","status?.scrollIntoView({block:\"start\",behavior:\"instant\"});","},[safePage]);","if(next<0||next>=totalPages||next===safePage)return;","paginationFocusPending.current=true;\n    setDetail(null);setPage(next);","ref={resultsStatus} tabIndex={-1} role=\"status\" aria-live=\"polite\"","onClick={()=>changePage(safePage-1)}","onClick={()=>changePage(safePage+1)}","disabled={safePage===0}","disabled={safePage>=totalPages-1}","searchInput.current?.focus()"])assert.ok(source.includes(expected),expected);
  assert.equal(source.split("paginationFocusPending.current=true").length-1,1);
  assert.doesNotMatch(source,/fetch\(|supabase/);
});
