// Names of the shared facts that link workspaces together (used with useShared / getShared).
// Keeping them in one place is what makes the cross-cohort demo moments reliable.

export const K = {
  /** Doctor approved the discharge summary → case worker board and insurance card move. boolean */
  summarySigned: (patientId: string) => `summarySigned:${patientId}`,
  /** Insurance desk got final discharge approval from the payer. boolean */
  finalApproval: (patientId: string) => `finalApproval:${patientId}`,
  /** Pharmacy has the discharge medicines ready. boolean */
  dischargeMeds: (patientId: string) => `dischargeMeds:${patientId}`,
  /** Case worker confirmed the discharge → Support gets a bed-cleaning task. boolean */
  dischargeConfirmed: (patientId: string) => `dischargeConfirmed:${patientId}`,
  /** Stage override for a claim (insurance board). ClaimStage */
  claimStage: (claimId: string) => `claimStage:${claimId}`,
  /** Status override for a bed on Flow Master: "occupied" | "discharge" | "cleaning" | "ready" | "held". */
  bedStatus: (bedId: string) => `bedStatus:${bedId}`,
  /** Status of an implant unit in the vault: "stock" | "used" | "billed" | "reported". */
  implantStatus: (serial: string) => `implantStatus:${serial}`,
} as const;
