"use client";

import { useContext, useEffect, useRef, useState } from "react";
import { ClientDemoEmbeddedContext } from "@/components/ClientDemoEmbeddedContext";
import ClientWorkspaceSidebar from "@/components/ClientWorkspaceSidebar";
import { parseDemoInspectionListState, type DemoInspectionListState } from "@/lib/demoClientInspectionListState";
import { ACTIVE_DEMO_INSPECTIONS, EMPTY_INSPECTION_FILTERS, filterActiveInspections, activeInspectionReportHref, exportActiveDemoInspectionsCsv, sortActiveInspections, filterActiveInspectionsByActionDue, searchActiveInspections, activeInspectionActionRegister, nextActiveInspectionAction, exportActiveDemoActionRegisterCsv, type ActiveInspectionSort, type InspectionFilters } from "@/lib/clientActiveInspections";

type StoredInspectionList = DemoInspectionListState;
const inspectionListHistoryKey = "__inspectSourceClientInspectionList";

export default function ClientInspectionsDemo() {
  const embedded = useContext(ClientDemoEmbeddedContext);
  const inspectionShellRef = useRef<HTMLDivElement>(null);
  const [filters, setFilters] = useState<InspectionFilters>(EMPTY_INSPECTION_FILTERS);
  const [expanded, setExpanded] = useState<string | null>(null);
  // Do not overwrite a saved filtered-list entry before the initial mount restore.
  const [historyReady, setHistoryReady] = useState(false);
  const [sort, setSort] = useState<ActiveInspectionSort>("due");
  const [dueOnly, setDueOnly] = useState(false);
  const [ncrOnly, setNcrOnly] = useState(false);
  const [actionOwner, setActionOwner] = useState("");
  const [keyword, setKeyword] = useState("");
  const [expandedNcr, setExpandedNcr] = useState<string | null>(null);
  // Shareable inspection links reference fictional demo IDs only, never live records.
  useEffect(() => {
    type EarlyHash = Window & {__inspectSourceEarlyInspectionHash?: {value:string;at:number}|null};
    const syncFromHash=()=>{
      const earlyWindow=window as EarlyHash;
      const early=earlyWindow.__inspectSourceEarlyInspectionHash;
      // A rapid hash-only navigation can be canonicalized away by Next.js while
      // the page is hydrating. Restore only a freshly captured fictional hash.
      if(!window.location.hash && (window.location.pathname==="/demo/client-inspections" || window.location.pathname==="/demo/client") &&
         early && /^#inspection-DEMO-ACT-[1-7]$/.test(early.value) && Date.now()-early.at < 30000){
        window.history.replaceState(window.history.state,"",window.location.pathname+window.location.search+early.value);
      }
      earlyWindow.__inspectSourceEarlyInspectionHash=null;
      const matched=window.location.hash.match(/^#inspection-(DEMO-ACT-[1-7])$/);
      const id=matched?.[1]??null;
      const found=id&&ACTIVE_DEMO_INSPECTIONS.some(row=>row.id===id);
      // Restore a bookmark even when an unrelated filter previously hid it.
      if(found){
        setFilters(EMPTY_INSPECTION_FILTERS);setDueOnly(false);setNcrOnly(false);
        setActionOwner("");setKeyword("");setSort("due");
      } else {
        // Restore a list entry when browser Forward/Back returns from inspection details.
        // Namespaced state contains fictional UI filters only, never client/live records.
        // An older or partially written history entry must not inherit stale
        // detail-page filters. Restore a bounded fictional snapshot or defaults.
        const saved = parseDemoInspectionListState(window.history.state?.[inspectionListHistoryKey]);
        setFilters(saved.filters);setDueOnly(saved.dueOnly);setNcrOnly(saved.ncrOnly);
        setActionOwner(saved.actionOwner);setKeyword(saved.keyword);setSort(saved.sort);
      }
      setExpanded(found?id:null);
      setExpandedNcr(null);
      if(found) requestAnimationFrame(()=>document.getElementById("inspection-"+id)?.scrollIntoView({block:"start"}));
    };
    // Subscribe before reading the current URL: a same-document hash navigation
    // during hydration must never fall between initial sync and listener setup.
    window.addEventListener("hashchange",syncFromHash);
    window.addEventListener("popstate",syncFromHash);
    window.addEventListener("inspectsource:early-inspection-hash",syncFromHash);
    syncFromHash();
    setHistoryReady(true);
    return ()=>{window.removeEventListener("hashchange",syncFromHash);window.removeEventListener("popstate",syncFromHash);window.removeEventListener("inspectsource:early-inspection-hash",syncFromHash);};
  },[]);
  // Capture the exact browser-local list state before creating a new history entry.
  // A detail close or an unchanged filter action may not rerun the filter effect.
  const captureListHistory=()=>({
    ...(window.history.state && typeof window.history.state==="object" ? window.history.state : {}),
    [inspectionListHistoryKey]: {filters,sort,dueOnly,ncrOnly,actionOwner,keyword} as StoredInspectionList,
  });
  // Keep each no-hash history entry's synthetic list filters, so returning Forward
  // restores the same filtered view rather than silently showing all seven records.
  useEffect(() => {
    // On reload, restore saved filters first. Writing the default list before
    // syncFromHash restores it would destroy the fictional history snapshot.
    if (!historyReady || /^#inspection-DEMO-ACT-[1-7]$/.test(window.location.hash)) return;
    const current = window.history.state;
    const existing = current && typeof current === "object" ? current : {};
    const listState: StoredInspectionList = {filters, sort, dueOnly, ncrOnly, actionOwner, keyword};
    window.history.replaceState({...existing, [inspectionListHistoryKey]:listState}, "", window.location.href);
  }, [historyReady, filters, sort, dueOnly, ncrOnly, actionOwner, keyword]);
  const openInspection=(id:string)=>{
    // Snapshot the list entry before pushState: a quick detail click can beat the filter effect.
    if(window.location.hash!=="#inspection-"+id && !/^#inspection-DEMO-ACT-[1-7]$/.test(window.location.hash)){
      window.history.replaceState(captureListHistory(),"",window.location.href);
    }
    setExpanded(id);
    setExpandedNcr(null);
    if(window.location.hash!=="#inspection-"+id)window.history.pushState(null,"","#inspection-"+id);
    requestAnimationFrame(()=>document.getElementById("inspection-"+id)?.scrollIntoView({block:"start"}));
  };
  const toggleInspection=(id:string,alreadyOpen:boolean)=>{
    if(!alreadyOpen){openInspection(id);return;}
    setExpanded(null);
    setExpandedNcr(null);
    window.history.pushState(captureListHistory(),"",embedded?"#inspections-in-progress":window.location.pathname+window.location.search);
  };

  // Filters and sorting close details and must never leave stale shareable URLs.
  const collapseInspectionForFilter=(pending?:Partial<StoredInspectionList>)=>{
    setExpanded(null);setExpandedNcr(null);
    if(/^#inspection-DEMO-ACT-[1-7]$/.test(window.location.hash)){
      window.history.replaceState(captureListHistory(),"",embedded?"#inspections-in-progress":window.location.pathname+window.location.search);
    }
    // Preserve the next input value synchronously. Browser Back may arrive before React's effect.
    if(pending){
      const snapshot=captureListHistory();
      window.history.replaceState({...snapshot,[inspectionListHistoryKey]:{...snapshot[inspectionListHistoryKey],...pending}},"",window.location.href);
    }
  };
  // Every focus badge respects the other active filters, excluding only its own toggle.
  // The source cohort is exclusively fictional and never reads or writes production.
  const focusCohort = searchActiveInspections(
    filterActiveInspections(ACTIVE_DEMO_INSPECTIONS, filters).filter(row =>
      !actionOwner || row.actions.some(action => action.owner === actionOwner)), keyword);
  const focusOpenNcr = focusCohort.filter(row => row.ncrs.some(ncr => ncr.status.startsWith("Open")));
  const dueCount = filterActiveInspectionsByActionDue(ncrOnly ? focusOpenNcr : focusCohort, true).length;
  const openNcrCount = filterActiveInspectionsByActionDue(focusOpenNcr, dueOnly).length;
  const actionOwners = Array.from(new Set(ACTIVE_DEMO_INSPECTIONS.flatMap(row => row.actions.map(action => action.owner)))).sort();
  const rows = sortActiveInspections(searchActiveInspections(filterActiveInspectionsByActionDue(filterActiveInspections(ACTIVE_DEMO_INSPECTIONS, filters).filter(row => (!ncrOnly || row.ncrs.some(ncr => ncr.status.startsWith("Open"))) && (!actionOwner || row.actions.some(action => action.owner === actionOwner))), dueOnly), keyword), sort);
  const update = (key: keyof InspectionFilters, value: string) => { const nextFilters={...filters,[key]:value};setFilters(nextFilters);collapseInspectionForFilter({filters:nextFilters}); };
  const reset = () => { setFilters(EMPTY_INSPECTION_FILTERS); setSort("due"); setDueOnly(false); setNcrOnly(false); setActionOwner(""); setKeyword(""); collapseInspectionForFilter({filters:EMPTY_INSPECTION_FILTERS,sort:"due",dueOnly:false,ncrOnly:false,actionOwner:"",keyword:""}); inspectionShellRef.current?.querySelector<HTMLElement>('[data-inspection-filter="stage"]')?.focus(); };
  const invalidDates = !!(filters.from && filters.to && filters.from > filters.to);
  const clearInvalidDates = () => { const nextFilters={...filters,from:"",to:""};setFilters(nextFilters);collapseInspectionForFilter({filters:nextFilters}); inspectionShellRef.current?.querySelector<HTMLElement>('[data-inspection-filter="from"]')?.focus(); };
  const actionRegister = activeInspectionActionRegister(rows);
  // Each chip removes one demo-only filter without clearing unrelated criteria.
  const activeFilterChips: { key: string; label: string; clear: () => void }[] = [];
  const clearChip = (chip: (typeof activeFilterChips)[number]) => {
    chip.clear();
    // Removing a chip removes its button; return focus to the persistent control.
    inspectionShellRef.current?.querySelector<HTMLElement>(`[data-inspection-filter="${chip.key}"]`)?.focus();
  };
  if (filters.stage) activeFilterChips.push({ key: "stage", label: `Stage: ${filters.stage}`, clear: () => update("stage", "") });
  if (filters.project) activeFilterChips.push({ key: "project", label: `Project: ${filters.project}`, clear: () => update("project", "") });
  if (filters.inspector) activeFilterChips.push({ key: "inspector", label: `Inspector: ${filters.inspector}`, clear: () => update("inspector", "") });
  if (actionOwner) activeFilterChips.push({ key: "actionOwner", label: `Action owner: ${actionOwner}`, clear: () => { setActionOwner(""); collapseInspectionForFilter({actionOwner:""}); } });
  if (filters.from) activeFilterChips.push({ key: "from", label: `From: ${filters.from}`, clear: () => update("from", "") });
  if (filters.to) activeFilterChips.push({ key: "to", label: `Through: ${filters.to}`, clear: () => update("to", "") });
  if (keyword.trim()) activeFilterChips.push({ key: "keyword", label: `Search: ${keyword.trim()}`, clear: () => { setKeyword(""); collapseInspectionForFilter({keyword:""}); } });
  if (dueOnly) activeFilterChips.push({ key: "dueOnly", label: "Due or overdue", clear: () => { setDueOnly(false); collapseInspectionForFilter({dueOnly:false}); } });
  if (ncrOnly) activeFilterChips.push({ key: "ncrOnly", label: "With open NCR", clear: () => { setNcrOnly(false); collapseInspectionForFilter({ncrOnly:false}); } });

  return <div ref={inspectionShellRef} className={embedded?"inspectionShell embedded":"inspectionShell"}>{!embedded&&<ClientWorkspaceSidebar demo />}<section className="inspectionWorkspace">
    <header className="workspaceHeader"><div><p className="eyebrow">Client Demo · Synthetic data</p><h1>Inspections in Progress</h1></div><span className="demoBadge">Demo mode · No login required</span></header>
    <section className="content"><div className="sectionHead"><p className="eyebrow">Inspections in Progress</p><h2>Track work by action stage</h2><p>Seven fictional inspections across active delivery stages. No login required. Changes stay in this demo and never affect live work.</p></div>
    <div className="stats" aria-label="Filtered inspection summary"><div className="stat"><strong>{rows.length}</strong><span>Active inspections in view</span></div><div className="stat"><strong>{new Set(rows.map(row => row.project)).size}</strong><span>Projects in view</span></div><div className="stat"><strong>{rows.filter(row => row.ncrs.length > 0).length}</strong><span>Inspections with NCRs in view</span></div><div className="stat"><strong>{rows.reduce((count, row) => count + row.actions.length, 0)}</strong><span>Outstanding actions in view</span></div></div>
    <section className="filters" aria-label="Filter inspections">
      <label>Status / stage<select data-inspection-filter="stage" aria-label="Status / stage" value={filters.stage} onChange={e => update("stage", e.target.value)}><option value="">All stages</option>{Array.from(new Set(ACTIVE_DEMO_INSPECTIONS.map(row => row.stage))).map(stage => <option key={stage}>{stage}</option>)}</select></label>
      <label>Project<select data-inspection-filter="project" aria-label="Project" value={filters.project} onChange={e => update("project", e.target.value)}><option value="">All projects</option>{Array.from(new Set(ACTIVE_DEMO_INSPECTIONS.map(row => row.project))).map(project => <option key={project}>{project}</option>)}</select></label>
      <label>Inspector<select data-inspection-filter="inspector" aria-label="Inspector" value={filters.inspector} onChange={e => update("inspector", e.target.value)}><option value="">All inspectors</option>{Array.from(new Set(ACTIVE_DEMO_INSPECTIONS.map(row => row.inspector))).map(inspector => <option key={inspector}>{inspector}</option>)}</select></label>
      <label>Action owner<select data-inspection-filter="actionOwner" aria-label="Action owner" value={actionOwner} onChange={e => { setActionOwner(e.target.value); collapseInspectionForFilter({actionOwner:e.target.value}); }}><option value="">All action owners</option>{actionOwners.map(owner => <option key={owner}>{owner}</option>)}</select></label>
      <label>Scheduled from<input data-inspection-filter="from" type="date" value={filters.from} onChange={e => update("from", e.target.value)} aria-invalid={invalidDates} aria-describedby="date-help" /></label>
      <label>Scheduled through<input data-inspection-filter="to" type="date" value={filters.to} onChange={e => update("to", e.target.value)} aria-invalid={invalidDates} aria-describedby="date-help" /></label>
      <label className="keywordSearch">Search inspections<input data-inspection-filter="keyword" type="search" aria-label="Search inspections" placeholder="Project, vendor, site, report or NCR" value={keyword} onChange={e => { setKeyword(e.target.value); collapseInspectionForFilter({keyword:e.target.value}); }} /></label>
      <button className="reset" type="button" onClick={reset}>Reset filters</button>
      <p id="date-help">Dates include any inspection overlapping the selected range.</p>
    </section>
    {invalidDates && <section className="invalidDateNotice" role="alert" aria-label="Invalid scheduled date range"><strong>Invalid scheduled date range</strong><span>Scheduled from must be on or before Scheduled through.</span><button type="button" onClick={clearInvalidDates}>Clear dates in warning</button></section>}
    {activeFilterChips.length > 0 && <section className="filterChips" aria-label="Active inspection filters">
      <strong>Active filters ({activeFilterChips.length})</strong>
      {activeFilterChips.map(chip => <button key={chip.label} type="button" aria-label={`Remove ${chip.label} filter`} onClick={() => clearChip(chip)}>{chip.label} <span aria-hidden="true">×</span></button>)}
      <span>Remove one filter while keeping the others. All records are fictional.</span>
    </section>}
    <section className="dueFilter" role="group" aria-label="Outstanding-action urgency">
      <strong>Action focus · synthetic as of November 8, 2026</strong>
      <button data-inspection-filter="dueOnly" type="button" aria-pressed={!dueOnly} onClick={() => { setDueOnly(false); collapseInspectionForFilter({dueOnly:false}); }}>All active</button>
      <button type="button" aria-pressed={dueOnly} onClick={() => { setDueOnly(true); collapseInspectionForFilter({dueOnly:true}); }}>Due or overdue ({dueCount})</button>
      <span>Dates are fictional. Counts follow other filters and include actions due on the demo reference date.</span>
    </section>
    <section className="dueFilter" role="group" aria-label="Non-conformance focus">
      <strong>NCR focus · fictional records</strong>
      <button data-inspection-filter="ncrOnly" type="button" aria-pressed={!ncrOnly} onClick={() => { setNcrOnly(false); collapseInspectionForFilter({ncrOnly:false}); }}>All NCR statuses</button>
      <button type="button" aria-pressed={ncrOnly} onClick={() => { setNcrOnly(true); collapseInspectionForFilter({ncrOnly:true}); }}>With open NCR ({openNcrCount})</button>
      <span>Counts follow other active filters; no actual quality records are changed.</span>
    </section>
    <div className="resultActions">
      <p role="status" className="resultCount">{rows.length} of {ACTIVE_DEMO_INSPECTIONS.length} synthetic in-progress inspections</p>
      {rows.length > 0 && <a className="exportCsv"
        aria-label={`Download ${rows.length} filtered synthetic in-progress inspections as CSV`}
        download="inspectsource-synthetic-inspections-in-progress.csv"
        href={`data:text/csv;charset=utf-8,${encodeURIComponent(exportActiveDemoInspectionsCsv(rows))}`}>
        Download filtered inspections (CSV)
      </a>}
    </div>
    {rows.length === 0 && <section className="empty"><h2>{invalidDates ? "Correct the scheduled date range" : "No inspections match these filters"}</h2><p>{invalidDates ? "Scheduled from must be on or before Scheduled through. Clear the invalid dates while keeping other filters." : "Change the filters or reset to see all seven inspections."}</p><button type="button" onClick={invalidDates ? clearInvalidDates : reset}>{invalidDates ? "Clear invalid date range" : "Show all inspections"}</button></section>}

    <section className="actionRegister" aria-labelledby="action-register-title">
      <div className="actionRegisterHeader"><div><p className="eyebrow">Synthetic action queue</p><h3 id="action-register-title">Outstanding action register</h3><p>Prioritized by next due date for the current inspection filters. Urgency is fictional as of November 8, 2026.</p></div><div className="actionRegisterActions"><strong role="status">{actionRegister.length} outstanding {actionRegister.length === 1 ? "action" : "actions"} in view</strong>{actionRegister.length > 0 && <a className="actionExport" aria-label={`Download ${actionRegister.length} synthetic outstanding actions as CSV`} download="inspectsource-synthetic-action-register.csv" href={`data:text/csv;charset=utf-8,${encodeURIComponent(exportActiveDemoActionRegisterCsv(actionRegister))}`}>Download action register (CSV)</a>}</div></div>
      {actionRegister.length > 0 ? <><p id="action-table-scroll-help" className="actionTableHelp">Scroll horizontally to see all columns. Keyboard: focus the table area and use the arrow keys.</p><div className="actionTableWrap" role="region" aria-label="Synthetic action table" aria-describedby="action-table-scroll-help" tabIndex={0}><table><thead><tr><th scope="col">Due</th><th scope="col">Urgency</th><th scope="col">Project / inspection</th><th scope="col">Outstanding action</th><th scope="col">Owner</th><th scope="col">Inspect</th></tr></thead><tbody>
        {actionRegister.map((action,index) => <tr key={action.inspectionId+"-"+index}><td>{action.due}</td><td><span className={action.urgency === "Overdue" ? "urgencyOverdue" : action.urgency === "Due today" ? "urgencyToday" : "urgencyUpcoming"}>{action.urgency}</span></td><td><strong>{action.project}</strong><small>{action.inspectionId} · {action.stage}</small></td><td>{action.task}</td><td>{action.owner}</td><td><a href={`#inspection-${action.inspectionId}`} aria-label={`Open inspection ${action.inspectionId} · ${action.project} · ${action.task}`} onClick={event => {event.preventDefault();openInspection(action.inspectionId);}}>Open inspection</a></td></tr>)}
      </tbody></table></div></> : <p className="actionEmpty">No outstanding actions match the inspection filters. Reset filters to see the fictional action queue.</p>}
    </section>
    <div className="sortBar" role="group" aria-label="Sort synthetic inspections">
      <strong>Prioritize:</strong>
      <button type="button" aria-pressed={sort === "due"} onClick={() => { setSort("due"); collapseInspectionForFilter({sort:"due"}); }}>Next action due</button>
      <button type="button" aria-pressed={sort === "start"} onClick={() => { setSort("start"); collapseInspectionForFilter({sort:"start"}); }}>Scheduled start</button>
      <button type="button" aria-pressed={sort === "stage"} onClick={() => { setSort("stage"); collapseInspectionForFilter({sort:"stage"}); }}>Delivery stage</button>
    </div>
    <section className="progressGroup"><div className="groupHead"><h3>Active Inspections</h3><span aria-label={`${rows.length} ${rows.length === 1 ? "inspection" : "inspections"}`}>{rows.length}</span></div><div className="groupBody"><div className="inspectionList">{rows.map(row => {
      const open = expanded === row.id;
      const nextAction = nextActiveInspectionAction(row);
      return <article className="inspection" key={row.id} id={`inspection-${row.id}`}>
        <div className="inspectionSummary"><div><small>Synthetic · {row.id}</small><strong className="inspectionTitle">{row.project}</strong><span className="clientName">Client · {row.client}</span><span>{row.vendor} · {row.site}</span><span>{row.inspector} · {row.start} to {row.end}</span><strong className="stage">{row.stage}</strong><span className="milestoneSummary">Milestones complete: {row.milestones.filter(milestone => milestone.status === "Complete").length} of {row.milestones.length} · {row.milestones.filter(milestone => milestone.status === "In progress").length} in progress</span><span className="nextAction">Next action: {nextAction ? `${nextAction.task} · Due ${nextAction.due}` : "No outstanding actions"}</span></div><button type="button" aria-expanded={open} aria-controls={open ? `details-${row.id}` : undefined} onClick={() => toggleInspection(row.id, open)}>{open ? "Close Inspection −" : "Open Inspection +"}<span className="srOnly"> {row.id}</span></button></div>
        {open && <section id={`details-${row.id}`} className="details" aria-label={`Inspection details ${row.id}`}>
          <h3>Client, project and site</h3><dl><dt>Client</dt><dd>{row.client}</dd><dt>Project</dt><dd>{row.project}</dd><dt>Vendor</dt><dd>{row.vendor}</dd><dt>Site</dt><dd>{row.site}</dd><dt>Contact</dt><dd>{row.contact}</dd><dt>Scope</dt><dd>{row.scope}</dd><dt>Purchase order</dt><dd>{row.po}</dd><dt>Equipment</dt><dd>{row.equipment}</dd><dt>Inspector</dt><dd>{row.inspector}</dd><dt>Schedule</dt><dd>{row.start} to {row.end}</dd></dl>
          <h3>Milestones</h3><ol>{row.milestones.map((milestone, index) => <li key={index}><strong>{milestone.name}</strong> · {milestone.date} · {milestone.status}</li>)}</ol>
          <h3>Reports · SAMPLE ONLY</h3><ul>{row.reports.map(report => <li key={report.id}><a className="reportLink" href={activeInspectionReportHref(row, report)} download>{report.title} · Download synthetic PDF</a></li>)}</ul>
          <h3>NCRs</h3>{row.ncrs.length ? <ul>{row.ncrs.map(ncr => <li key={ncr.id}><strong>{ncr.id}</strong> · {ncr.finding} · {ncr.status}
            <button type="button" className="ncrToggle" aria-expanded={expandedNcr === ncr.id} aria-controls={expandedNcr === ncr.id ? `ncr-detail-${ncr.id}` : undefined} onClick={() => setExpandedNcr(expandedNcr === ncr.id ? null : ncr.id)}>{expandedNcr === ncr.id ? "Hide corrective-action details" : "Open corrective-action details"}</button>
            {expandedNcr === ncr.id && <section id={`ncr-detail-${ncr.id}`} className="ncrDetail" aria-label={`Corrective-action details for ${ncr.id}`}>
              <dl><dt>Severity</dt><dd>{ncr.severity}</dd><dt>Raised</dt><dd>{ncr.raised}</dd><dt>Response due</dt><dd>{ncr.responseDue}</dd><dt>Action owner</dt><dd>{ncr.owner}</dd><dt>Required corrective evidence</dt><dd>{ncr.correctiveAction}</dd><dt>Verification / next decision</dt><dd>{ncr.verification}</dd></dl>
              <p>Fictional NCR case preview. Viewing it makes no changes to an actual quality record.</p>
            </section>}
          </li>)}</ul> : <p>No NCRs raised in this synthetic scenario.</p>}
          <h3>Outstanding actions</h3><ul>{row.actions.map(action => <li key={action.task}><strong>{action.task}</strong><p>Owner: {action.owner} · Due: {action.due}</p></li>)}</ul>
        </section>}
      </article>;
    })}</div></div></section></section>
    <style jsx>{`
      .inspectionShell.embedded{display:block;max-width:none;padding:0;margin:0}.inspectionShell{max-width:1440px;margin:auto;padding:18px 18px 72px;display:grid;grid-template-columns:250px minmax(0,1fr);gap:20px;color:#0f172a}.inspectionWorkspace{min-width:0}.workspaceHeader{display:flex;justify-content:space-between;align-items:center;gap:18px;padding:16px 20px!important;border-radius:14px!important}.workspaceHeader h1{font-size:1.45rem;margin:0}.workspaceHeader .eyebrow{margin:0 0 6px}.demoBadge{font-size:.78rem;font-weight:700;color:#115e59;background:#f0fdfa;padding:7px 10px;border-radius:999px}.content{margin-top:12px;border:1px solid #dbe3ee;border-radius:18px;background:#fff;padding:26px}.sectionHead h2{margin:4px 0 8px;font-size:1.45rem}.sectionHead p{color:#64748b;line-height:1.55}.sectionHead .eyebrow{font-size:.75rem;font-weight:900;letter-spacing:.12em;text-transform:uppercase;color:#475569}.stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:18px 0}.stat{padding:15px;background:#f8fafc;border-radius:10px}.stat strong{display:block;font-size:1.35rem}.stat span{font-size:.75rem;color:#64748b}.progressGroup{border:1px solid #dbe3ee;border-radius:14px;overflow:hidden}.groupHead{display:flex;justify-content:space-between;align-items:center;padding:14px 16px;background:#f8fafc;gap:14px}.groupHead h3{margin:0;font-size:1rem}.groupHead span{display:inline-flex;min-width:30px;justify-content:center;padding:4px 8px;border-radius:999px;background:#e2e8f0;font-weight:900}.groupBody{padding:8px}.inspection{border:1px solid #dbe3ee!important;border-radius:12px!important;padding:0!important;overflow:hidden}.inspectionSummary{padding:15px;align-items:center}.inspectionSummary>div{display:grid;gap:5px;min-width:0}.inspectionSummary small,.inspectionSummary span{color:#64748b}.inspectionTitle{font-size:1rem}.inspectionSummary .clientName{font-weight:800;color:#334155}.inspectionSummary button{flex-shrink:0}.inspection .details{padding:18px!important;background:#fcfdff}.stage{width:max-content;font-size:.76rem}.filters{margin-bottom:18px}header,.filters,.inspection,.empty{padding:22px;border:1px solid #cbd5e1;border-radius:14px;background:#fff}header p{color:#475569;line-height:1.6}.eyebrow{color:#1e40af}h1{margin:8px 0}h2{font-size:1.2rem}.filters{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-top:16px}.filters p{grid-column:1/-1;margin:0;color:#475569}.filters .keywordSearch{grid-column:span 2}.filters .keywordSearch input{min-width:0}.filters label{display:grid;gap:6px;color:#0f172a;font-weight:800}.filters select,.filters input{color:#0f172a;background:#fff;border:1px solid #64748b;border-radius:8px;padding:9px 11px;min-height:44px;font:inherit}.filters select:hover,.filters input:hover{border-color:#1e40af}.filters select:focus-visible,.filters input:focus-visible{outline:3px solid #2563eb;outline-offset:2px}.filters select:disabled,.filters input:disabled{background:#f1f5f9;color:#334155;border-color:#94a3b8;opacity:1;cursor:not-allowed}.filters input[aria-invalid=true]{border:2px solid #b91c1c;background:#fff7f7;color:#7f1d1d}.inspectionWorkspace button{background:#1e40af;color:#fff;border:1px solid #1e40af;min-height:44px;font:inherit;font-weight:700}.inspectionWorkspace button:hover{background:#1e3a8a;color:#fff}.inspectionWorkspace button:focus-visible,.reportLink:focus-visible{outline:3px solid #2563eb;outline-offset:3px}.inspectionWorkspace button.reset{background:#fff;color:#1e40af;border:1px solid #1e40af}.inspectionWorkspace .ncrToggle{display:flex;width:max-content;max-width:100%;margin:10px 0 4px;padding:8px 12px;background:#fff;color:#115e59;border:2px solid #115e59}.inspectionWorkspace .ncrToggle:hover{background:#ccfbf1;color:#064e3b}.inspectionWorkspace .ncrToggle:focus-visible{outline:3px solid #0d9488;outline-offset:3px}.ncrDetail{margin:10px 0 18px;border:1px solid #99f6e4;border-radius:10px;background:#f0fdfa;padding:15px}.ncrDetail p{font-size:.8rem;color:#334155}.dueFilter{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin:10px 0 14px;padding:12px;border:1px solid #99f6e4;background:#f0fdfa;border-radius:10px}.dueFilter strong{color:#115e59;font-size:.85rem;margin-right:5px}.dueFilter span{color:#334155;font-size:.78rem}.inspectionWorkspace .dueFilter button{background:#fff;color:#115e59;border:1px solid #115e59;border-radius:8px;padding:8px 12px;font-size:.85rem;cursor:pointer}.inspectionWorkspace .dueFilter button[aria-pressed="true"]{background:#115e59;color:#fff}.inspectionWorkspace .dueFilter button:hover{background:#064e3b;color:#fff}.invalidDateNotice{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:12px 0;padding:13px 15px;border:2px solid #b91c1c;border-radius:10px;background:#fef2f2;color:#7f1d1d}.invalidDateNotice strong{font-weight:900}.invalidDateNotice span{font-size:.86rem}.inspectionWorkspace .invalidDateNotice button{background:#fff;color:#7f1d1d;border:2px solid #991b1b;border-radius:8px;padding:8px 12px}.inspectionWorkspace .invalidDateNotice button:hover{background:#991b1b;color:#fff}.inspectionWorkspace .invalidDateNotice button:focus-visible{outline:3px solid #b91c1c;outline-offset:3px}.filterChips{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin:12px 0;padding:12px;border:1px solid #bfdbfe;border-radius:10px;background:#eff6ff}.filterChips strong{color:#1e3a8a;font-size:.85rem}.filterChips span{color:#334155;font-size:.78rem}.inspectionWorkspace .filterChips button{display:inline-flex;align-items:center;gap:7px;padding:8px 11px;min-height:44px;border:2px solid #1d4ed8;border-radius:999px;background:#fff;color:#1e3a8a;font-size:.83rem;font-weight:800;cursor:pointer}.inspectionWorkspace .filterChips button span{font-size:1rem;font-weight:900;color:inherit}.inspectionWorkspace .filterChips button:hover{background:#1e40af;color:#fff}.inspectionWorkspace .filterChips button:focus-visible{outline:3px solid #2563eb;outline-offset:3px}.inspectionWorkspace .dueFilter button:focus-visible{outline:3px solid #0d9488;outline-offset:3px}.sortBar{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin:10px 0 16px}.sortBar strong{color:#334155;margin-right:4px}.inspectionWorkspace .sortBar button{background:#fff;color:#115e59;border:1px solid #115e59;border-radius:8px;padding:9px 12px;font-size:.85rem;font-weight:800;cursor:pointer}.inspectionWorkspace .sortBar button[aria-pressed="true"]{background:#115e59;color:#fff}.inspectionWorkspace .sortBar button:hover{background:#064e3b;color:#fff}.inspectionWorkspace .sortBar button:focus-visible{outline:3px solid #0d9488;outline-offset:3px}.nextAction{font-weight:700;color:#334155;font-size:.87rem}.inspectionSummary .milestoneSummary{font-weight:800;color:#334155;font-size:.84rem}
    .actionRegister{margin:20px 0;padding:16px;border:1px solid #99f6e4;border-radius:12px;background:#f8fffe}.actionRegisterHeader{display:flex;align-items:start;justify-content:space-between;gap:16px}.actionRegisterHeader h3{margin:4px 0 6px;font-size:1.07rem}.actionRegisterHeader p{margin:0 0 12px;color:#334155;font-size:.84rem}.actionRegisterHeader strong{font-size:.84rem;color:#115e59;white-space:nowrap}.actionRegisterActions{display:grid;justify-items:end;gap:10px}.actionRegister .actionExport{display:inline-flex;align-items:center;min-height:44px;box-sizing:border-box;text-decoration:none;background:#fff;color:#115e59;border:1px solid #115e59;border-radius:8px;padding:9px 12px;font-weight:800;font-size:.85rem}.actionRegister .actionExport:hover{background:#ccfbf1;color:#064e3b}.actionRegister .actionExport:focus-visible{outline:3px solid #0d9488;outline-offset:3px}.actionTableHelp{margin:0 0 8px;color:#334155;font-size:.82rem}.actionTableWrap{max-width:100%;overflow-x:auto}.actionTableWrap:focus-visible{outline:3px solid #0f766e;outline-offset:-3px}.actionRegister table{width:100%;min-width:850px;border-collapse:collapse;font-size:.83rem}.actionRegister th,.actionRegister td{padding:10px 8px;border-bottom:1px solid #cbd5e1;text-align:left;vertical-align:top}.actionRegister th{color:#334155;font-weight:900;background:#eefcf8}.actionRegister td small{display:block;color:#475569;margin-top:3px}.actionRegister td a{display:inline-flex;align-items:center;min-height:44px;box-sizing:border-box;border-radius:7px;padding:8px 10px;background:#fff;color:#115e59;border:1px solid #115e59;font-weight:800;text-decoration:none;white-space:nowrap}.actionRegister td a:hover{background:#ccfbf1;color:#064e3b}.actionRegister td a:focus-visible{outline:3px solid #0d9488;outline-offset:2px}.urgencyOverdue,.urgencyToday,.urgencyUpcoming{display:inline-block;border-radius:6px;padding:4px 8px;white-space:nowrap;font-weight:900}.urgencyOverdue{background:#fee2e2;color:#991b1b}.urgencyToday{background:#fef3c7;color:#92400e}.urgencyUpcoming{background:#dcfce7;color:#166534}.actionEmpty{color:#475569;margin:4px 0}.resultActions{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin:12px 0}.resultCount{font-weight:800}.exportCsv{display:inline-flex;align-items:center;min-height:44px;box-sizing:border-box;padding:10px 14px;border:1px solid #115e59;background:#fff;color:#115e59;border-radius:8px;font-weight:800;text-decoration:none}.exportCsv:hover{background:#115e59;color:#fff}.exportCsv:focus-visible{outline:3px solid #0d9488;outline-offset:2px}.inspectionList{display:grid;gap:14px}.inspectionSummary{display:flex;align-items:center;justify-content:space-between;gap:20px}.inspectionSummary p{color:#475569}.stage{display:inline-block;padding:6px 10px;background:#dbeafe;color:#1e3a8a;border-radius:20px}.details{margin-top:20px;border-top:1px solid #cbd5e1;padding-top:12px;overflow-wrap:anywhere}dl{display:grid;grid-template-columns:140px minmax(0,1fr);gap:10px}dt{font-weight:700}dd{margin:0}.details li{margin-bottom:12px;line-height:1.6}.reportLink{display:inline-flex;align-items:center;min-height:44px;box-sizing:border-box;padding:8px 0;color:#1e40af;font-weight:800;text-decoration:underline}.srOnly{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}@media(max-width:980px){.inspectionShell{grid-template-columns:1fr}.stats{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:640px){.actionRegisterHeader{display:block}.actionRegisterHeader strong{display:block;margin-bottom:12px}.actionRegisterActions{justify-items:start}.filters{grid-template-columns:1fr}.filters .keywordSearch{grid-column:1/-1}.inspectionSummary{align-items:start;flex-direction:column}.stats{grid-template-columns:1fr 1fr}.workspaceHeader{align-items:start;flex-direction:column}.content{padding:18px}dl{grid-template-columns:1fr}dd{margin-bottom:8px}}
    `}</style>
  </section></div>;
}
