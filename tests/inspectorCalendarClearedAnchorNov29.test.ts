import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { demoCalendarDateRange, demoCalendarSelectionAnchor } from "../lib/demoCalendarDateRange";

test("cleared or invalid range anchor recovers to the actual selected day",()=>{
  assert.equal(demoCalendarSelectionAnchor("", "2026-11-17"),"2026-11-17");
  assert.equal(demoCalendarSelectionAnchor("2026-02-30", "2026-11-17"),"2026-11-17");
  assert.equal(demoCalendarSelectionAnchor("2027-02-29", "2026-11-17"),"2026-11-17");
  assert.deepEqual(demoCalendarDateRange(demoCalendarSelectionAnchor("", "2026-11-17"),"2026-11-17"),["2026-11-17"]);
  assert.deepEqual(demoCalendarDateRange(demoCalendarSelectionAnchor("", "2026-11-17"),"2026-11-18"),["2026-11-17","2026-11-18"]);
  assert.deepEqual(demoCalendarDateRange("2026-11-17",demoCalendarSelectionAnchor("", "2026-11-18")),["2026-11-17","2026-11-18"]);
});

test("real prior anchor is retained, including valid leap day and 62-day cap",()=>{
  assert.equal(demoCalendarSelectionAnchor("2026-11-18", "2026-11-17"),"2026-11-18");
  assert.equal(demoCalendarSelectionAnchor("2028-02-29", "2026-11-17"),"2028-02-29");
  assert.deepEqual(demoCalendarDateRange(demoCalendarSelectionAnchor("2026-11-09","2026-11-17"),"2027-01-10"),[]);
  assert.equal(demoCalendarDateRange("2026-11-09","2027-01-09").length,62);
});

test("calendar mouse, grid and list keyboard handlers recover from invalid anchor without writing availability",()=>{
  const source=readFileSync("components/InspectorAvailabilityCalendar.tsx","utf8");
  const handlers=["const extendSelection","const onDateArrow","const onListDateKey"];
  const limits=["const onDateArrow","const onListDateKey","const rangeDates"];
  for(let i=0;i<handlers.length;i++){
    const a=source.indexOf(handlers[i]),b=source.indexOf(limits[i],a+1);
    assert.ok(a>=0&&b>a);
    const handler=source.slice(a,b);
    assert.ok(handler.includes("selectionAnchor.current=demoCalendarSelectionAnchor(selectionAnchor.current,date);"),handlers[i]);
    assert.doesNotMatch(handler,/setEvents\(|supabase|fetch\(|localStorage/);
  }
});
