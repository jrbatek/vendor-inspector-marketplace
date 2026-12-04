import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";
import {INSPECTOR_DEMO_WORK_HISTORY} from "../lib/inspectorWorkHistoryDemo";

const source=readFileSync("app/demo/inspector-work-history/page.tsx","utf8");

test("repeated work history actions include project and record context without changing visible action labels",()=>{
  const description='aria-describedby={"history-project-" + row.id + " history-record-" + row.id}';
  assert.ok(source.includes('<h2 id={"history-project-" + row.id}>{row.project}</h2>'));
  assert.ok(source.includes('<p id={"history-record-" + row.id} className="eyebrow">{view === "assignments" ? row.id : row.reportId}'));
  assert.equal(source.split(description).length-1,5);
  assert.ok(source.includes('<button type="button" '+description+' aria-expanded={open === row.id}'));
  assert.equal(source.split('<a className="pdfLink" '+description+' href={inspectorWorkReportHref(row)}').length-1,2);
  assert.equal(source.split('<a className="pdfLink secondary" '+description+' href={inspectorWorkReportHref(row,true)}').length-1,2);
  assert.ok(source.includes('>View sample PDF</a>'));
  assert.ok(source.includes('>Open sample PDF</a>'));
  assert.equal(source.split('>Download sample PDF</a>').length-1,2);
});

test("all ten fictional records have distinct valid ID targets even when projects repeat",()=>{
  const rows=INSPECTOR_DEMO_WORK_HISTORY;
  assert.equal(rows.length,10);
  assert.equal(new Set(rows.map(row=>row.id)).size,10);
  assert.ok(new Set(rows.map(row=>row.project)).size<rows.length);
  for(const row of rows)assert.match(row.id,/^[A-Za-z0-9-]+$/);
  assert.equal(new Set(rows.flatMap(row=>["history-project-"+row.id,"history-record-"+row.id])).size,20);
});
