import { cite } from "@/lib/adapters/knowledge";
import type { AIDraft } from "@/lib/types";

// Prepared AI drafts for the pharmacy workspace. The mock AI adapter streams these (lib/adapters/ai.ts).
export const drafts: AIDraft[] = [
  {
    id: "recall-PCM-2291",
    kind: "message",
    status: "draft",
    content: {
      "To the treating doctors": "Batch PCM-2291 of paracetamol 1 g/100 ml infusion has been recalled by the drug regulator because particles were seen in some bottles. Pharmacy records show that 7 of your inpatients received this batch in the last 3 days (list attached, with ward, date and quantity). Please review each patient for fever, chills, or redness and pain at the infusion site, and record the review in the case sheet. No change to treatment is advised by this notice: that decision is yours. Further doses will be supplied from batch PCM-2304.",
      "To the case worker": "Please note that 7 inpatients received a recalled batch of paracetamol infusion (PCM-2291). The treating doctors have been asked to review them today. If a doctor confirms that a patient or family should be told, use the plain-language recall leaflet and record the conversation in the patient's file. Patients due for discharge today: none on the list.",
      "Stock action": "370 bottles of batch PCM-2291 are still on shelves in 3 places (main pharmacy 340, ICU sub-store 18, Ward 3B 12). All are to be moved to the quarantine cage with a red “Do not use” label and returned to the distributor against a credit note.",
    },
    sources: [cite("nabh-mom", "MOM 8"), cite("nabh-mom", "MOM 7")],
    flags: [{ type: "risk", text: "Check the patient list against the dispensing register before sending: 2 entries were made by hand during the night shift." }],
  },
  {
    id: "recall-CFZ-1187",
    kind: "message",
    status: "draft",
    content: {
      "To the treating doctors": "Practice recall: batch CFZ-1187 of Cefrizone 1 g injection (ceftriaxone). Pharmacy records show that 3 inpatients received this batch in the last 5 days (list attached). In a real recall you would be asked to review each patient and record the review in the case sheet.",
      "To the case worker": "Practice recall: 3 inpatients received batch CFZ-1187. No action is needed. In a real recall the treating doctor decides whether the patient or family is told.",
      "Stock action": "140 vials of batch CFZ-1187 are on the shelf in the main pharmacy (Rack B2, Shelf 3). In a real recall they would move to the quarantine cage.",
    },
    sources: [cite("nabh-mom", "MOM 8")],
    flags: [],
  },
];
