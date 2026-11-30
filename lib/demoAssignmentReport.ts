export type DemoAssignmentReportState = "planned" | "punch" | "ncr";

export function demoAssignmentReportParams(state: DemoAssignmentReportState) {
  return { assignmentState: state, ncr: state === "ncr" ? "1" : "0" };
}

export function demoReportNarrative(ncr: boolean, state: string | null) {
  if (state === "planned") return {
    title: "PLANNED INSPECTION CHECKLIST",
    scopeTitle: "Planned scope",
    scope: "The fictional inspection has not yet been performed. Confirm site access, the inspection and test plan, witness points and required calibration evidence before attendance.",
    result: "No inspection result is available. No release, acceptance or finding has been recorded.",
    finding: "Not yet inspected - findings will be assessed after attendance.",
    attention: false,
  };
  if (state === "punch") return {
    title: "STANDARD INSPECTION REPORT",
    scopeTitle: "Scope performed",
    scope: "The fictional mechanical FAT was witnessed. Test-bay calibration documentation is outstanding and requires verification against the equipment serials.",
    result: "FAT evidence review remains open. Final report release is pending verification of the outstanding calibration certificates.",
    finding: "DEMO-PUNCH-4102 - Calibration evidence outstanding; not a formal NCR.",
    attention: true,
  };
  if (state === "ncr") return {
    title: "STANDARD INSPECTION REPORT",
    scopeTitle: "Scope performed",
    scope: "Fictional piping weld surveillance and hydrotest evidence were reviewed. Material traceability for spool S-18 requires correction.",
    result: "An NCR remains open. Corrective evidence and follow-up verification are required before release.",
    finding: "DEMO-NCR-4118 - Spool S-18 heat-number traceability requires correction.",
    attention: true,
  };
  return {
    title: "STANDARD INSPECTION REPORT",
    scopeTitle: "Scope performed",
    scope: "Scheduled inspection activities were performed against the client inspection and test plan. Documentation, identification, workmanship and planned hold/witness points were reviewed for the stage inspected.",
    result: ncr ? "One non-conformance was raised for material traceability. Corrective evidence and follow-up verification are required before final release." : "No non-conformance was raised. The inspected stage was accepted for progression to the next planned manufacturing or release milestone.",
    finding: ncr ? "NCR-001 - Material traceability documentation incomplete; corrective action required." : "No NCRs raised during this inspection.",
    attention: ncr,
  };
}
