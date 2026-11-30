/** Count browser-local, unverified evidence without treating it as a held qualification. */
export function pendingDemoEvidenceCount(qualificationId: string, evidence: readonly { qualificationId: string; verified: boolean }[]): number {
  return evidence.filter(item => item.qualificationId === qualificationId && !item.verified).length;
}
