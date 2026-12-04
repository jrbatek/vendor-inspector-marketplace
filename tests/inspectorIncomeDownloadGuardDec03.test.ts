import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";

const source=readFileSync("app/demo/inspector-income/page.tsx","utf8");

test("synthetic income PDF requests synchronously reject duplicate starts and release on all outcomes",()=>{
  const handler=source.slice(source.indexOf("const downloadSyntheticPdf=async()=>{"),source.indexOf(" return <section"));
  assert.ok(source.includes("const pdfInFlight=useRef(false)"));
  assert.ok(handler.includes("if(pdfInFlight.current)return;"));
  assert.ok(handler.indexOf("if(pdfInFlight.current)return;")<handler.indexOf("pdfInFlight.current=true;"));
  assert.ok(handler.indexOf("pdfInFlight.current=true;")<handler.indexOf("await import("));
  assert.match(handler,/finally \{\s*pdfInFlight.current=false;\s*setPdfBusy\(false\)/);
  assert.match(handler,/setPdfStatus\(\{year,phase:"failed"\}\)/);
  assert.match(handler,/setPdfStatus\(\{year,phase:"requested"\}\)/);
  assert.match(source,/disabled=\{pdfBusy\} onClick=\{downloadSyntheticPdf\}/);
  assert.match(handler,/createSyntheticIncomeReportPdf\(ACTIVITIES,year,DATA_THROUGH\)/);
  assert.doesNotMatch(handler,/fetch\(|supabase|\.insert\(|\.update\(/);
});
