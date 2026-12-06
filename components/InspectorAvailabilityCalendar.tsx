"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { clearInspectorAddedDemoAvailability, countProtectedDemoAvailabilityDays, overlapsPrivateDemoEvent } from "@/lib/demoCalendarConflict";
import { adjacentDemoAssignmentDate } from "@/lib/demoAssignmentNavigation";
import { demoCalendarDateRange as dateRange, demoCalendarSelectionAnchor } from "@/lib/demoCalendarDateRange";

type View = "Month" | "Week" | "List";
type AvailabilityState = "Available" | "Tentative / Hold" | "Assigned" | "Unavailable" | "Busy";
type CalendarProvider = "Google Calendar" | "Outlook Calendar" | "Other Calendar";
type CalendarEvent = { date: string; state: AvailabilityState; label: string; external?: boolean; project?: string; manuallySet?: boolean };

const DEMO_TODAY = "2026-11-09";
const DEMO_EVENTS: CalendarEvent[] = [
  { date: "2026-11-26", state: "Assigned", label: "Orion Deepwater Platform · FAT", project: "Orion Deepwater Platform" },
  { date: "2026-11-27", state: "Assigned", label: "Orion Deepwater Platform · FAT", project: "Orion Deepwater Platform" },
  { date: "2026-10-09", state: "Busy", label: "Doctor Appointment · 10:00–11:00", external: true },
  { date: "2026-10-18", state: "Busy", label: "Our Anniversary · All day", external: true },
  { date: "2026-10-12", state: "Tentative / Hold", label: "Client hold" },
  { date: "2026-10-20", state: "Available", label: "Available" },
  { date: "2026-10-21", state: "Available", label: "Available" },
  { date: "2026-10-26", state: "Unavailable", label: "Blocked by inspector" },
  { date: "2026-11-09", state: "Assigned", label: "Gulf Horizon Refinery Upgrade · Piping surveillance", project: "Gulf Horizon Refinery Upgrade" },
  { date: "2026-11-10", state: "Assigned", label: "Gulf Horizon Refinery Upgrade · Piping surveillance", project: "Gulf Horizon Refinery Upgrade" },
  { date: "2026-11-12", state: "Assigned", label: "LNG Compressor Package · Factory acceptance test", project: "LNG Compressor Package" },
  { date: "2026-11-13", state: "Assigned", label: "LNG Compressor Package · Factory acceptance test", project: "LNG Compressor Package" },
  { date: "2026-11-16", state: "Tentative / Hold", label: "Client request · Hold" },
  { date: "2026-11-18", state: "Busy", label: "Our Anniversary · All day", external: true },
  { date: "2026-11-20", state: "Busy", label: "Doctor Appointment · 10:00–11:00", external: true },
  { date: "2026-11-23", state: "Available", label: "Available" },
  { date: "2026-11-24", state: "Unavailable", label: "Blocked by inspector" },
];

// Use UTC date arithmetic to avoid locale/DST shifts in the static demo.
const monthDays = (month: string) => {
  const [year,number]=month.split("-").map(Number);
  return Array.from({length:new Date(Date.UTC(year,number,0)).getUTCDate()},(_,index)=>index+1);
};
const shiftIsoDate = (date: string, offset: number) => {
  const next=new Date(date+"T00:00:00Z");
  next.setUTCDate(next.getUTCDate()+offset);
  return next.toISOString().slice(0,10);
};
// Calendar keyboard PageUp/PageDown keep the day when possible and clamp at month end.
const shiftCalendarMonth = (iso: string, offset: number) => {
  const [year,month,day]=iso.split("-").map(Number);
  const first=new Date(Date.UTC(year,month-1+offset,1));
  const lastDay=new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+1,0)).getUTCDate();
  first.setUTCDate(Math.min(day,lastDay));
  return first.toISOString().slice(0,10);
};
const weekDates = (anchor: string) => {
  const date = new Date(anchor+"T00:00:00Z");
  return Array.from({length:7},(_,index)=>shiftIsoDate(anchor,index-date.getUTCDay()));
};
// Shared UTC validator rejects impossible dates before availability ranges are simulated.
const stateClass = (state: AvailabilityState) => state.toLowerCase().replaceAll(" / ", "-").replaceAll(" ", "-");
// Use a plain-language label without changing the internal Busy status or privacy rules.
const availabilityLabel = (state: AvailabilityState) => state === "Busy" ? "Personal Busy" : state;
// Unscheduled is not equivalent to an inspector declaring the day Available.


export default function InspectorAvailabilityCalendar({ onOpenAssignment }: { onOpenAssignment?: (project: string) => void }) {
  const [view, setView] = useState<View>("Month");
  const monthViewButton = useRef<HTMLButtonElement>(null);
  const [month,setMonth] = useState("2026-11");
  const [weekAnchor,setWeekAnchor]=useState("2026-11-09");
  const days=monthDays(month);
  const [year,monthNumber]=month.split("-").map(Number);
  const monthLabel=new Date(Date.UTC(year,monthNumber-1,1)).toLocaleDateString("en-US",{timeZone:"UTC",month:"long",year:"numeric"});
  const monthOffset=new Date(Date.UTC(year,monthNumber-1,1)).getUTCDay();
  const dateForDay=(day:number)=>month+"-"+String(day).padStart(2,"0");
  const stepMonth=(delta:number)=>{
    const next=new Date(Date.UTC(year,monthNumber-1+delta,1)).toISOString().slice(0,10);
    setMonth(next.slice(0,7));
    setWeekAnchor(next);
    setView("Month");
    // Browsing a month should prefill one date, not silently select two dates.
    // Availability is still changed only by the explicit Block dates action.
    setStart(next);
    setEnd(next);
    selectionAnchor.current=next;
    // A warning about an old range must not follow the inspector to a new month.
    setNotice("");
  };
  // Native month selection is a synthetic view change, never an availability write.
  const jumpToMonth=(value:string)=>{
    if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(value))return;
    const firstDay=value+"-01";
    setMonth(value);
    setWeekAnchor(firstDay);
    setView("Month");
    setStart(firstDay);
    setEnd(firstDay);
    selectionAnchor.current=firstDay;
    setNotice("");
  };
  const selectWeek=(anchor:string)=>{
    if(!/^\d{4}-\d{2}-\d{2}$/.test(anchor))return;
    setWeekAnchor(anchor);
    setMonth(anchor.slice(0,7));
    // The visible week's anchor is the only selected date until changed by the inspector.
    // Browsing never writes availability; Block dates remains the explicit update.
    setStart(anchor);
    setEnd(anchor);
    selectionAnchor.current=anchor;
    // Navigating the week dismisses warnings tied to an earlier date range.
    setNotice("");
  };
  // View changes follow the date selected in the calendar or date-range form.
  // The change only affects visible dates, never underlying availability events.
  const switchView=(nextView:View)=>{
    const selectedDay=/^\d{4}-\d{2}-\d{2}$/.test(start)?start:weekAnchor;
    if(nextView==="Week")setWeekAnchor(selectedDay);
    else setMonth(selectedDay.slice(0,7));
    setView(nextView);
  };
  const stepWeek=(delta:number)=>selectWeek(shiftIsoDate(weekAnchor,delta*7));
  const [events, setEvents] = useState(DEMO_EVENTS);
  const [start, setStart] = useState("2026-11-22");
  const [end, setEnd] = useState("2026-11-23");
  // Range extension starts from the most recently clicked day, not a prior range edge.
  const selectionAnchor = useRef(start);
  // Move focus to the corresponding date after the visible month or week changes.
  const pendingKeyboardFocus=useRef<string|null>(null);
  useEffect(()=>{
    const next=pendingKeyboardFocus.current;
    if(!next)return;
    const target=document.querySelector<HTMLButtonElement>(`.calendarShell button[data-calendar-date="${next}"]`);
    pendingKeyboardFocus.current=null;
    target?.focus();
  },[month,weekAnchor,start,end,view]);
  // A boundary key can leave all React state unchanged (for example End on the
  // last selected List date). Focus an already-rendered target immediately;
  // defer only when navigating to a date outside the current visible grid.
  const focusCalendarDate=(date:string,origin:HTMLButtonElement)=>{
    const target=origin.closest(".calendarShell")?.querySelector<HTMLButtonElement>(`button[data-calendar-date="${date}"]`);
    pendingKeyboardFocus.current=target?null:date;
    target?.focus();
  };
  // Editing the Start date should reveal that date in the visible calendar,
  // not leave the inspector looking at an unrelated month or week.
  // This synchronizes only navigation/selection; availability remains untouched.
  const selectRangeStart=(value:string)=>{
    setStart(value);
    selectionAnchor.current=value;
    if(/^\d{4}-\d{2}-\d{2}$/.test(value)){
      setMonth(value.slice(0,7));
      setWeekAnchor(value);
    }
    setNotice("");
  };
  // The End field can move the visible calendar to its chosen month/week
  // without changing Start, the selection anchor, or any availability records.
  const selectRangeEnd=(value:string)=>{
    setEnd(value);
    if(/^\d{4}-\d{2}-\d{2}$/.test(value)){
      setMonth(value.slice(0,7));
      setWeekAnchor(value);
    }
    setNotice("");
  };
  const extendSelection = (date: string) => {
    // Shift-click after clearing Start begins a fresh selection on the clicked date.
    selectionAnchor.current=demoCalendarSelectionAnchor(selectionAnchor.current,date);
    const first=selectionAnchor.current<date?selectionAnchor.current:date;
    const last=selectionAnchor.current>date?selectionAnchor.current:date;
    if(dateRange(first,last).length===0){
      setNotice("Choose an availability range of no more than 62 days. Your existing selection was preserved.");
      return;
    }
    setStart(first);
    setEnd(last);
    setNotice("");
    return true;
  };
  // Calendar keyboard controls follow familiar date-grid behavior: arrows move by a
  // day/week, Home/End jump to Sunday/Saturday, and PageUp/Down jump a month.
  // Shift extends the same range anchor; none of these keys writes availability.
  const onDateArrow=(event:KeyboardEvent<HTMLButtonElement>,date:string)=>{
    const delta:Record<string,number>={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7};
    const offset=delta[event.key];
    if(offset===undefined && !["Home","End","PageUp","PageDown"].includes(event.key))return;
    if(event.altKey||event.ctrlKey||event.metaKey)return;
    event.preventDefault();
    const weekday=new Date(date+"T00:00:00Z").getUTCDay();
    const next=offset!==undefined?shiftIsoDate(date,offset):
      event.key==="Home"?shiftIsoDate(date,-weekday):
      event.key==="End"?shiftIsoDate(date,6-weekday):
      shiftCalendarMonth(date,event.key==="PageUp"?-1:1);
    if(event.shiftKey){
      selectionAnchor.current=demoCalendarSelectionAnchor(selectionAnchor.current,date);
      // A rejected range must not move focus or browse to an unselected month/week.
      if(!extendSelection(next))return;
    }
    else {selectionAnchor.current=next;setStart(next);setEnd(next);setNotice("");}
    focusCalendarDate(next,event.currentTarget);
    setMonth(next.slice(0,7));
    setWeekAnchor(next);
  };
  // List view has entries only for days with events. Move to the next listed
  // DATE, not the next calendar day, or keyboard focus would disappear into a
  // date that has no List button. Same-date events share a single focus target.
  const onListDateKey=(event:KeyboardEvent<HTMLButtonElement>,date:string)=>{
    if(!["ArrowUp","ArrowDown","Home","End"].includes(event.key) || event.altKey || event.ctrlKey || event.metaKey)return;
    const dates=Array.from(new Set(events.filter(item=>item.date.startsWith(month)).map(item=>item.date))).sort();
    const current=dates.indexOf(date);
    if(current<0)return;
    const index=event.key==="Home"?0:event.key==="End"?dates.length-1:
      Math.max(0,Math.min(dates.length-1,current+(event.key==="ArrowUp"?-1:1)));
    const next=dates[index];
    event.preventDefault();
    if(event.shiftKey){
      selectionAnchor.current=demoCalendarSelectionAnchor(selectionAnchor.current,date);
      const first=selectionAnchor.current<next?selectionAnchor.current:next;
      const last=selectionAnchor.current>next?selectionAnchor.current:next;
      if(dateRange(first,last).length===0){
        setNotice("Choose an availability range of no more than 62 days. Your existing selection was preserved.");
        return;
      }
      extendSelection(next);
    }else{
      selectionAnchor.current=next;setStart(next);setEnd(next);setNotice("");
    }
    focusCalendarDate(next,event.currentTarget);
    setWeekAnchor(next);
  };
  const rangeDates = dateRange(start,end);
  const invalidRange = !start || !end || rangeDates.length === 0;
  // Read-only selected-range impact helps avoid overwriting protected inspections or
  // imported private events. Titles never enter the aggregate preview.
  const assignedRangeDays = rangeDates.filter(date=>events.some(event=>event.date===date && event.state==="Assigned")).length;
  const privateRangeDays = rangeDates.filter(date=>events.some(event=>event.date===date && event.external && event.state==="Busy")).length;
  const manualRangeDays = rangeDates.filter(date=>events.some(event=>event.date===date && event.manuallySet)).length;
  const protectedRangeDays = countProtectedDemoAvailabilityDays(events,rangeDates);
  // Visually select every day of a chosen range, without writing availability.
  // Only a validated range is selected: blank, reversed, impossible or oversized inputs select none.
  const isDateSelected = (date: string) => rangeDates.includes(date);
  const [blockState, setBlockState] = useState<AvailabilityState>("Unavailable");
  const [notice, setNotice] = useState("");
  // Synthetic session state only: no OAuth, API credentials, external requests or storage.
  const [calendarConnections, setCalendarConnections] = useState<Record<CalendarProvider, boolean>>({
    "Google Calendar": true, "Outlook Calendar": false, "Other Calendar": false,
  });
  const noticeIsWarning = /^(Choose |This range )/.test(notice);
  const jumpToDemoToday = () => {
    setMonth(DEMO_TODAY.slice(0, 7));
    setWeekAnchor(DEMO_TODAY);
    setStart(DEMO_TODAY);
    setEnd(DEMO_TODAY);
    selectionAnchor.current=DEMO_TODAY;
    setNotice("");
  };
  // Navigating never writes availability or exposes private events.
  const jumpToNextAssignment=()=>{
    const nextDate=adjacentDemoAssignmentDate(events,start,"next");
    if(!nextDate){setNotice("No later assigned demo inspections remain after the selected date.");return;}
    selectWeek(nextDate);
    setView("Month");
    setNotice(`Showing next distinct demo assignment on ${nextDate}. Select Open assignment on its calendar block to view details.`);
  };
  // Navigate to an earlier *project*, not the previous day of the same assignment.
  const jumpToPreviousAssignment=()=>{
    const previousDate=adjacentDemoAssignmentDate(events,start,"previous");
    if(!previousDate){setNotice("No earlier assigned demo inspections remain before the selected date.");return;}
    selectWeek(previousDate);
    setView("Month");
    setNotice(`Showing previous distinct demo assignment on ${previousDate}. Select Open assignment on its calendar block to view details.`);
  };
  // Only clear dates added through this inspector demo session. Never erase imported private
  // appointments, assigned work, or the seeded fictional baseline calendar.
  const clearManualAvailability=()=>{
    if(start>end){setNotice("Choose an ordered date range.");return;}
    const dates=dateRange(start,end);
    if(dates.length===0){setNotice("Choose a valid date range of no more than 62 days.");return;}
    if(events.some(event=>dates.includes(event.date)&&event.state==="Assigned")){
      setNotice("This range includes an assignment. Open the assignment to resolve the conflict first.");return;
    }
    if(overlapsPrivateDemoEvent(events,dates)){
      setNotice("This range overlaps a linked personal Busy event. Private events cannot be cleared.");return;
    }
    const result=clearInspectorAddedDemoAvailability(events,DEMO_EVENTS,dates);
    if(result.cleared===0){setNotice("No inspector-added demo availability exists in this range. Sample events are unchanged.");return;}
    setEvents(result.events);
    setNotice(`${result.cleared} inspector-added demo date${result.cleared===1?"":"s"} cleared. Original fictional sample events restored where applicable.`);
  };
  const eventFor = (day: number) => events.filter((event) => event.date === dateForDay(day));
  const listEvents=events.filter(event=>event.date.startsWith(month)).sort((a,b)=>a.date.localeCompare(b.date));
  const connect = (provider: CalendarProvider) => {
    const nowLinked = !calendarConnections[provider];
    setCalendarConnections(previous => ({ ...previous, [provider]: !previous[provider] }));
    setNotice(`${provider} ${nowLinked ? "linked" : "unlinked"} in this synthetic demo only, during this browser session. OAuth/sync is not enabled. Private sample calendar events remain unchanged.`);
  };

  return <section className="calendarShell" aria-label="Inspector availability calendar">
    <div className="calendarHeader">
      <div><p className="eyebrow">Availability & Calendar</p><h2>{monthLabel}</h2><p>Calendar View is the default. The fictional calendar uses a fixed November 9, 2026 snapshot, not today's actual date. Private titles below are visible only in this inspector demo. Client availability shows Busy, never private event details. Unmarked dates are not confirmed available.</p><div className="monthControls"><button type="button" aria-label="Previous month" onClick={()=>stepMonth(-1)}>Previous month</button><button type="button" aria-label="Next month" onClick={()=>stepMonth(1)}>Next month</button><label className="monthJump">Jump to month<input aria-label="Jump to month" type="month" value={month} onChange={e=>jumpToMonth(e.target.value)}/></label><label className="monthJump">Jump to date<input aria-label="Jump to date" type="date" value={start} onChange={e=>{if(e.target.value){selectWeek(e.target.value);setView("Month");}}}/></label><button type="button" aria-label="Return to fictional demo snapshot, November 9 2026" onClick={jumpToDemoToday}>Demo snapshot · Nov 9</button><button type="button" aria-label="Previous assigned inspection" onClick={jumpToPreviousAssignment}>Previous assignment</button><button type="button" aria-label="Next assigned inspection" onClick={jumpToNextAssignment}>Next assignment</button></div></div>
    </div>
    <section className="calendarConnections" aria-label="Calendar connections">
      <div><h3>Calendar connections</h3><p>Simulated connections only · No real calendar account access</p></div>
      <div className="connectors">
        <button type="button" aria-pressed={calendarConnections["Google Calendar"]} onClick={() => connect("Google Calendar")}>{calendarConnections["Google Calendar"] ? "Google Calendar · Connected (demo)" : "Link Google Calendar"}</button>
        <button type="button" aria-pressed={calendarConnections["Outlook Calendar"]} onClick={() => connect("Outlook Calendar")}>{calendarConnections["Outlook Calendar"] ? "Outlook Calendar · Connected (demo)" : "Connect Outlook Calendar"}</button>
        <button type="button" aria-pressed={calendarConnections["Other Calendar"]} onClick={() => connect("Other Calendar")}>{calendarConnections["Other Calendar"] ? "Other Calendar · Connected (demo)" : "Link Other Calendar"}</button>
      </div>
      <p className="connectionStatus" role="status">Linked in this demo: {Object.entries(calendarConnections).filter(([,linked]) => linked).map(([provider]) => provider).join(", ") || "None"}. Session-only preview; no OAuth or calendar sync.</p>
    </section>
    {notice && <p role={noticeIsWarning ? "alert" : "status"} className={noticeIsWarning ? "notice warning" : "notice"}>{notice}</p>}
    <p className="rangeTip">Choose a date, then hold Shift and choose another date to select up to 62 days. You can also edit the Start and End dates below. Selection alone never blocks dates. Use arrow keys to move by day or week, Home/End for Sunday/Saturday, and PageUp/PageDown for the adjacent month. Hold Shift with a navigation key to extend the selection. In List view, Up/Down moves between listed event dates and Home/End jumps to the first/last listed date.</p>
    <div className="viewTabs" role="group" aria-label="Calendar view">
      {(["Month", "Week", "List"] as View[]).map((item) => <button key={item} ref={item === "Month" ? monthViewButton : undefined} aria-pressed={view === item} className={view === item ? "selected" : ""} onClick={() => switchView(item)}>{item}</button>)}
    </div>
    <div className="legend" aria-label="Availability states">{["Available", "Tentative / Hold", "Assigned", "Unavailable", "Busy"].map((state) => <span key={state} className={stateClass(state as AvailabilityState)}>{availabilityLabel(state as AvailabilityState)}</span>)}<span className="not-set">Not set</span></div>
    {view === "Month" && <div className="month" aria-label={monthLabel+" month view"}>
      {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => <strong className="weekday" key={d}>{d}</strong>)}
      {Array.from({ length: monthOffset }, (_, i) => <span key={`blank-${i}`} aria-hidden="true" />)}
      {days.map((day) => { const dayEvents = eventFor(day); return <article key={day} className="day"><button type="button" className="dayPicker" data-calendar-date={dateForDay(day)} onKeyDown={e=>onDateArrow(e,dateForDay(day))} aria-label={`Choose ${dateForDay(day)} for availability`} aria-current={dateForDay(day)===DEMO_TODAY?"date":undefined} aria-pressed={isDateSelected(dateForDay(day))} onClick={e=>{if(e.shiftKey){extendSelection(dateForDay(day));return;}selectionAnchor.current=dateForDay(day);setStart(dateForDay(day));setEnd(dateForDay(day));setNotice("");}}>{day}</button>{dayEvents.map((event, i) => <span key={i} className={stateClass(event.state)} title={event.external ? "Inspector only; client view: Busy · private details hidden" : event.label}>{event.label}{event.state === "Assigned" && event.project && <button type="button" className="assignmentAction" title={`Open ${event.project} assignment details`} onClick={() => onOpenAssignment?.(event.project!)}>Open assignment</button>}</span>)}{dayEvents.length === 0 && <span className="not-set" title="No inspector availability confirmed for this date">Not set</span>}</article>; })}
    </div>}
    {view === "Week" && <><div className="weekControls"><button type="button" onClick={()=>stepWeek(-1)}>Previous week</button><label>Week containing<input type="date" value={weekAnchor} onChange={e=>selectWeek(e.target.value)}/></label><button type="button" onClick={()=>stepWeek(1)}>Next week</button></div><div className="week" aria-label="Week view">{weekDates(weekAnchor).map(date=>{
      const dayEvents=events.filter(event=>event.date===date);
      return <article key={date}><button type="button" className="weekPicker" data-calendar-date={date} onKeyDown={e=>onDateArrow(e,date)} aria-label={`Choose ${date} for availability`} aria-current={date===DEMO_TODAY?"date":undefined} aria-pressed={isDateSelected(date)} onClick={e=>{if(e.shiftKey){extendSelection(date);return;}selectionAnchor.current=date;setStart(date);setEnd(date);setNotice("");}}>{date}</button>{dayEvents.length?dayEvents.map((event,i)=><span key={date+"-"+i} className={stateClass(event.state)}>{event.label}{event.state==="Assigned"&&event.project&&<button type="button" className="assignmentAction" title={`Open ${event.project} assignment details`} onClick={()=>onOpenAssignment?.(event.project!)}>Open assignment</button>}</span>):<span className="not-set" title="No inspector availability confirmed for this date">Not set</span>}</article>;
    })}</div></>}
    {view === "List" && <div className="list" aria-label="List view">{listEvents.length===0 ? <section className="emptyList" role="status"><strong>No scheduled demo events in {monthLabel}</strong><p>This fictional month has no scheduled inspections, holds or personal Busy blocks. Unmarked days are Not set, not confirmed available. Use Month view to select dates or Block dates to simulate availability.</p><button type="button" onClick={()=>{setView("Month");monthViewButton.current?.focus();}}>Open Month calendar</button></section> : listEvents.map((event, i) => <article key={`${event.date}-${i}`}><button type="button" className="listPicker" data-calendar-date={event.date} onKeyDown={e=>onListDateKey(e,event.date)} aria-label={`Choose ${event.date} from list for availability`} aria-current={event.date===DEMO_TODAY?"date":undefined} aria-pressed={isDateSelected(event.date)} onClick={e=>{if(e.shiftKey){extendSelection(event.date);return;}selectionAnchor.current=event.date;setStart(event.date);setEnd(event.date);setNotice("");}}>{event.date}</button><span className={stateClass(event.state)}>{`${availabilityLabel(event.state)} · ${event.label}`}{event.external && <small>Inspector only · client view: Busy</small>}{event.state === "Assigned" && event.project && <button type="button" className="assignmentAction" title={`Open ${event.project} assignment details`} onClick={() => onOpenAssignment?.(event.project!)}>Open assignment</button>}</span></article>)}</div>}
    <form onSubmit={e => {
      e.preventDefault();
      if (start > end) { setNotice("Choose an ordered date range."); return; }
      const dates=dateRange(start,end);
      if(dates.length===0){setNotice("Choose a valid date range of no more than 62 days.");return;}
      if (events.some(event => dates.includes(event.date) && event.state === "Assigned")) { setNotice("This range includes an assignment. Open the assignment to resolve the conflict first."); return; }
      if (overlapsPrivateDemoEvent(events, dates)) { setNotice("This range overlaps a linked personal Busy event. Choose other dates; private calendar events cannot be overridden in this demo."); return; }
      setEvents(previous => [...previous.filter(event => !dates.includes(event.date) || event.external), ...dates.map(date => ({ date, state: blockState, label: blockState === "Busy" ? "Personal Busy · Inspector only" : blockState, manuallySet: true }))]);
      setNotice(`${dates.length} dates updated in this synthetic session only.`);
    }}><div className="availabilityActions"><label>Start date<input type="date" required value={start} aria-invalid={invalidRange} aria-describedby={invalidRange ? "calendar-range-warning" : undefined} onChange={e => selectRangeStart(e.target.value)}/></label><label>End date<input type="date" required value={end} aria-invalid={invalidRange} aria-describedby={invalidRange ? "calendar-range-warning" : undefined} onChange={e => selectRangeEnd(e.target.value)}/></label><label>Availability<select value={blockState} onChange={e => setBlockState(e.target.value as AvailabilityState)}>{["Available", "Tentative / Hold", "Busy", "Unavailable"].map(state => <option key={state} value={state}>{availabilityLabel(state as AvailabilityState)}</option>)}</select></label><button>Block dates / Update availability</button><button type="button" className="clearManual" onClick={clearManualAvailability}>Clear inspector-added demo dates</button></div></form>
    <p className={protectedRangeDays ? "rangePreview conflict" : "rangePreview"} role="status" aria-live="polite">
      <strong>Selected range impact: </strong>
      {invalidRange ? "Choose an ordered range of 1–62 valid dates." : `${rangeDates.length} selected date${rangeDates.length===1?"":"s"} · ${assignedRangeDays} assigned inspection day${assignedRangeDays===1?"":"s"} · ${privateRangeDays} linked private Busy day${privateRangeDays===1?"":"s"} · ${manualRangeDays} inspector-added day${manualRangeDays===1?"":"s"} · ${protectedRangeDays} protected day${protectedRangeDays===1?"":"s"}.`}
      {!invalidRange && <span>{protectedRangeDays ? " Protected dates cannot be overwritten or cleared. Choose other dates or open the assignment." : " No protected conflicts. Nothing changes until an update or clear action is selected."}</span>}
    </p>
    {invalidRange && <p id="calendar-range-warning" className="rangeWarning" role="alert">Choose a valid date range of no more than 62 days, with the start on or before the end.</p>}
    <p className="safety"><strong>Synthetic demo:</strong> Google connection and imported Busy blocks are simulated. Real Google/Outlook OAuth, calendar permissions and synchronization require reviewed production integration work.</p>
    <style jsx>{`.calendarShell{display:grid;gap:14px}.rangeTip{margin:0;font-size:.85rem;line-height:1.5;color:#334155}.calendarHeader{display:flex;justify-content:space-between;gap:18px}.calendarHeader h2{margin:3px 0}.calendarHeader p{color:#64748b}.eyebrow{margin:0!important;font-size:.72rem;letter-spacing:.12em;text-transform:uppercase;font-weight:900;color:#0f766e!important}.availabilityActions,.viewTabs,.legend,.monthControls,.weekControls{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.calendarConnections{display:grid;gap:10px;padding:14px;border:1px solid #99f6e4;border-radius:12px;background:#f0fdfa}.calendarConnections h3{margin:0;font-size:1rem;color:#115e59}.calendarConnections p{margin:3px 0 0;color:#334155;font-size:.82rem}.connectors{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;align-items:stretch}.connectors button{width:100%;min-width:0;min-height:44px;height:100%;padding:10px 12px}.calendarConnections .connectionStatus{margin:0;color:#334155;font-weight:700}.calendarShell .connectors button[aria-pressed=false]{background:#fff;color:#115e59;border:2px solid #0f766e}.calendarShell .connectors button[aria-pressed=false]:hover{background:#ccfbf1;color:#064e3b}.calendarShell .connectors button[aria-pressed=true]{box-shadow:inset 0 0 0 2px #99f6e4}@media(max-width:760px){.connectors{grid-template-columns:1fr}}.monthControls{margin-top:10px}.monthJump{display:grid;gap:4px;color:#0f172a;font-weight:800;font-size:.82rem}.monthJump input{background:#fff;color:#0f172a;border:1px solid #64748b;border-radius:8px;padding:9px 11px;font:inherit;min-height:44px}.monthJump input:hover{border-color:#0f766e}.monthJump input:focus-visible{outline:3px solid #0d9488;outline-offset:2px}.monthJump input:disabled{background:#f1f5f9;color:#334155;border-color:#94a3b8;opacity:1;cursor:not-allowed}.weekControls label{display:grid;gap:5px;color:#0f172a;font-weight:800}.weekControls input,.availabilityActions input,.availabilityActions select{min-height:44px;background:#fff;color:#0f172a;border:1px solid #64748b;border-radius:8px;padding:9px 11px;font:inherit}.weekControls input:hover,.availabilityActions input:hover,.availabilityActions select:hover{border-color:#0f766e}.weekControls input:focus-visible,.availabilityActions input:focus-visible,.availabilityActions select:focus-visible{outline:3px solid #0d9488;outline-offset:2px}.weekControls input:disabled,.availabilityActions input:disabled,.availabilityActions select:disabled{background:#f1f5f9;color:#334155;border-color:#94a3b8;opacity:1;cursor:not-allowed}.calendarShell button{min-height:44px;border:1px solid #0f766e;background:#0f766e;color:#fff;border-radius:9px;padding:9px 11px;font-weight:800;cursor:pointer}.calendarShell button:hover{background:#115e59;color:#fff}.calendarShell .assignmentAction{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;min-height:44px;max-width:100%;white-space:normal;overflow-wrap:anywhere;line-height:1.25;text-align:center}.calendarShell .clearManual{background:#fff;color:#115e59;border:2px solid #0f766e}.calendarShell .clearManual:hover{background:#ccfbf1;color:#064e3b}.calendarShell button:focus-visible{outline:3px solid #115e59;outline-offset:3px;box-shadow:0 0 0 1px #fff}.viewTabs button{background:#fff;color:#0f766e}.viewTabs button.selected{background:#0f766e;color:#fff}.availabilityActions .secondary{background:#fff;color:#0f766e}.notice,.safety{padding:10px 12px;border-radius:10px;background:#f0fdfa;color:#115e59}.rangePreview{margin:0;padding:12px;border:1px solid #94a3b8;border-radius:10px;background:#f8fafc;color:#0f172a;line-height:1.5}.rangePreview.conflict{background:#fff7f7;color:#7f1d1d;border-color:#b91c1c}.notice.warning,.rangeWarning{padding:10px 12px;border:1px solid #fca5a5;border-radius:10px;background:#fff7f7;color:#7f1d1d;font-weight:800}.availabilityActions input[aria-invalid=true]{background:#fff7f7;color:#7f1d1d;border:2px solid #b91c1c}.legend span,.day span,.week span,.list span{padding:5px 7px;border-radius:7px;font-size:.76rem;font-weight:800}.available{background:#dcfce7;color:#166534}.tentative-hold{background:#fef3c7;color:#92400e}.assigned{background:#dbeafe;color:#1e40af}.unavailable{background:#fee2e2;color:#991b1b}.busy{background:#e2e8f0;color:#334155}.not-set{background:#f1f5f9;color:#475569}.month{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));border:1px solid #cbd5e1;border-radius:12px;overflow:auto}.weekday{padding:8px;text-align:center;background:#f8fafc}.day{min-height:92px;padding:8px;border-top:1px solid #e2e8f0;border-right:1px solid #e2e8f0;display:grid;align-content:start;gap:7px}.calendarShell .dayPicker{width:44px;min-height:44px;padding:6px;border:1px solid #0f766e;border-radius:8px;background:#fff;color:#115e59;font-weight:900}.calendarShell .dayPicker:hover{background:#ccfbf1;color:#115e59}.calendarShell .dayPicker[aria-pressed=true]{background:#0f766e;color:#fff}.calendarShell .dayPicker:focus-visible{outline:3px solid #0d9488;outline-offset:3px}.calendarShell .dayPicker:disabled,.calendarShell .weekPicker:disabled,.calendarShell .listPicker:disabled{background:#f1f5f9;color:#334155;border-color:#94a3b8;opacity:1;cursor:not-allowed}.calendarShell .dayPicker[aria-current=date],.calendarShell .weekPicker[aria-current=date],.calendarShell .listPicker[aria-current=date]{box-shadow:0 0 0 3px #d97706}.calendarShell .weekPicker{width:100%;min-height:44px;padding:8px;border:1px solid #0f766e;border-radius:8px;background:#fff;color:#115e59;font-weight:900;cursor:pointer}.calendarShell .weekPicker:hover{background:#ccfbf1;color:#115e59}.calendarShell .weekPicker[aria-pressed=true]{background:#0f766e;color:#fff}.calendarShell .weekPicker:focus-visible{outline:3px solid #0d9488;outline-offset:3px}.calendarShell .listPicker{width:max-content;min-width:152px;min-height:44px;padding:8px;border:1px solid #0f766e;border-radius:8px;background:#fff;color:#115e59;font-weight:900;cursor:pointer}.calendarShell .listPicker:hover{background:#ccfbf1;color:#115e59}.calendarShell .listPicker[aria-pressed=true]{background:#0f766e;color:#fff}.calendarShell .listPicker:focus-visible{outline:3px solid #0d9488;outline-offset:3px}.emptyList{padding:18px;border:1px solid #94a3b8;border-radius:10px;background:#f8fafc;color:#0f172a}.emptyList strong{font-size:1rem}.emptyList p{color:#334155;line-height:1.5}.week,.list{display:grid;gap:8px}.week{grid-template-columns:repeat(7,minmax(0,1fr))}.week article,.list article{border:1px solid #e2e8f0;border-radius:10px;padding:10px;display:grid;gap:8px}@media(max-width:760px){.calendarHeader{display:grid}.month{grid-template-columns:repeat(7,minmax(110px,1fr));overflow:auto}.day{min-height:74px}.day span{font-size:.65rem}.week{grid-template-columns:1fr}}`}</style>
  </section>;
}
