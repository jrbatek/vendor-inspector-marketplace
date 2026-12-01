/** Status is scoped to a fictional PDF request, never to payment preferences. */
export type SyntheticIncomePdfPhase = "preparing" | "requested" | "failed";
export function describeSyntheticIncomePdfStatus(year: number, phase: SyntheticIncomePdfPhase): string {
  switch (phase) {
    case "preparing": return `Preparing fictional ${year} income PDF.`;
    case "requested": return `Fictional ${year} PDF download requested. Check your browser downloads.`;
    case "failed": return `The fictional ${year} income PDF could not be prepared. Try again or use the sample text report.`;
  }
}
