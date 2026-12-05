import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";
const source=readFileSync("app/demo/agency-opportunities/page.tsx","utf8");
test("Escape closes only the active fictional opportunity and returns focus to its persistent trigger",()=>{
 for(const expected of ["onKeyDown={e=>{if(e.key!==\"Escape\"||opened!==op.id)return;e.preventDefault();e.stopPropagation();closePreview();e.currentTarget.querySelector<HTMLButtonElement>('button[aria-expanded=\"true\"]')?.focus();}}","const closePreview=()=>{setOpened(null);setInterest(\"\");};","aria-expanded={opened===op.id}","aria-controls={opened===op.id?\"opportunity-details-\"+op.id:undefined}","setQuery(e.target.value);closePreview();","searchRef.current?.focus()"])assert.ok(source.includes(expected),expected);
 assert.doesNotMatch(source,/fetch\(|supabase/);
});
