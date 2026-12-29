// Case workers adapter (CW-01 to CW-04). Mock now; in the pilot these read the HIS discharge list,
// the scheme rules collected by the crawler, and the messaging service.

import { dischargeCases, familyUpdates, followUps, schemeAssessments, type DischargeCase, type FamilyUpdate, type FollowUp, type SchemeAssessment } from "@/data/caseworker";
import { patientById } from "@/data/patients";
import type { Patient } from "@/lib/types";
import { latency } from "./stream";

/** Rule-based guidance for patients without a prepared assessment (rules from the crawled scheme pages). */
function assess(p: Patient): SchemeAssessment {
  const base = { patientId: p.id, scheme: "State scheme" as const, schemeLong: "Arogya Karnataka-style state scheme" };
  if (p.payer.type === "scheme") {
    return {
      patientId: p.id,
      scheme: "PM-JAY",
      schemeLong: "PM-JAY (national scheme)",
      verdict: "likely",
      headline: "Likely eligible under PM-JAY",
      summary: "A beneficiary ID is on the record. Eligibility is confirmed only by the scheme's own verification at the help desk.",
      criteria: [
        { text: "Family is listed in the scheme's beneficiary database", status: "met", detail: `Beneficiary ID ${p.payer.policyNo ?? "on file"} is recorded at registration.`, ref: "1." },
        { text: "Photo identity confirmed at the scheme help desk", status: "needdoc", detail: "To be confirmed at the help desk on the day of the visit.", ref: "2." },
        { text: "Ration card or family ID links the patient to the listed family", status: "needdoc", detail: "Not on file for this visit.", ref: "2." },
      ],
      documents: [
        { name: "PM-JAY family card / beneficiary ID", status: "onfile" },
        { name: "Government photo identity card", status: "needed" },
        { name: "Ration card or family ID", status: "needed" },
      ],
      cover: { limit: 500000, used: 0 },
      refs: ["1.", "2.", "3.", "9."],
    };
  }
  if (p.payer.type === "self") {
    return {
      ...base,
      verdict: "possible",
      headline: "May be eligible under the state scheme",
      summary: "No scheme card is on the record and the patient is paying directly. Depending on the ration card, the state scheme pays all or part of the package rate.",
      criteria: [
        { text: "Family is listed in the PM-JAY beneficiary database", status: "notmet", detail: "No beneficiary ID found for this patient's registration details.", ref: "1." },
        { text: "Priority household (priority ration card): cashless up to ₹5,00,000", status: "needdoc", detail: "Ration card not on file. Ask the family which card they hold.", ref: "8." },
        { text: "General household (other ration card): 30% of the package rate, up to ₹1,50,000", status: "needdoc", detail: "Applies if the family holds any other ration card; they pay the balance.", ref: "8." },
        { text: "One-time registration at the hospital help desk", status: "needdoc", detail: "Needs the ration card and an identity card.", ref: "8." },
      ],
      documents: [
        { name: "Ration card (priority or other)", status: "needed", note: "Decides which part of the state scheme applies" },
        { name: "Government photo identity card", status: "needed" },
        { name: "Referral from a government hospital", status: "needed", note: "Only for planned complex procedures; not for listed emergencies" },
      ],
      refs: ["1.", "8.", "9."],
    };
  }
  return {
    ...base,
    verdict: "unlikely",
    headline: "Scheme cover is unlikely to be needed",
    summary: `${p.payer.name} cover is active on the record, so the stay is billed to the ${p.payer.type === "tpa" ? "TPA" : "insurer"}. A scheme check only helps if the cover runs out.`,
    criteria: [
      { text: "Family is listed in the PM-JAY beneficiary database", status: "notmet", detail: "No beneficiary ID found for this patient's registration details.", ref: "1." },
      { text: "State scheme, general household: 30% of the package rate", status: "needdoc", detail: "Possible only with a ration card, and only for costs the insurer does not pay.", ref: "8." },
    ],
    documents: [
      { name: "Ration card", status: "needed", note: "Only if the family wants to register for the state scheme" },
      { name: "Government photo identity card", status: "needed" },
    ],
    refs: ["1.", "8.", "9."],
  };
}

export const caseworkerApi = {
  dischargeCases: async (): Promise<DischargeCase[]> => dischargeCases,
  /** CW-02: runs the crawled scheme rules against the patient's record. */
  schemeAssessment: async (patientId: string): Promise<SchemeAssessment | null> => {
    await latency(500, 800);
    const prepared = schemeAssessments.find((a) => a.patientId === patientId);
    if (prepared) return prepared;
    const p = patientById(patientId);
    return p ? assess(p) : null;
  },
  followUps: async (): Promise<FollowUp[]> => followUps,
  familyUpdates: async (): Promise<FamilyUpdate[]> => familyUpdates,
};
