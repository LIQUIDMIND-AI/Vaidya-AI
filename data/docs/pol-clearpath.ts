import type { KnowledgeDoc } from "@/lib/types";

// Synthetic demo document. ClearPath TPA is a fictional third-party administrator.
export const polClearpath: KnowledgeDoc = {
  id: "pol-clearpath",
  title: "ClearPath TPA: Claim Submission Guidelines for Network Hospitals",
  type: "InsurerPolicy",
  source: "pdf",
  owner: "TPA Desk",
  version: "v7.3",
  updatedAt: "2026-11-10",
  usedBy: ["insurance", "frontdesk", "caseworker", "leadership"],
  pages: [
    {
      n: 1,
      sections: [
        {
          heading: "1. Who this guideline is for",
          text: [
            "ClearPath TPA processes cashless and reimbursement claims on behalf of several insurers. This guideline is for the insurance desk, billing team and medical coders of network hospitals. It explains how to fill the pre-authorisation form, how to ask for an enhancement, how to present the final bill, and how to appeal a deduction.",
            "Following the guideline does not guarantee payment, which always depends on the member's policy. It does remove the most common causes of queries and deductions that are within the hospital's control.",
          ].join("\n"),
        },
        {
          heading: "2. Pre-authorisation form: Part A (patient and policy details)",
          text: [
            "1. Part A is filled by the hospital's front office or insurance desk and signed by the member or a family member.",
            "2. It carries the member's name as on the policy, the member ID, the policy number, the insurer's name, a contact number and the hospital's UHID for the patient.",
            "3. The hospital must search for an existing UHID before registering the patient; claims raised under a duplicate UHID for the same person are returned.",
            "4. Any other health policy held by the member is declared in Part A.",
            "5. A photo identity card and the e-card are attached.",
          ].join("\n"),
        },
        {
          heading: "3. Pre-authorisation form: Part B (clinical details and estimate)",
          text: [
            "1. Part B is filled and signed by the treating doctor, with the registration number and the hospital seal.",
            "2. It states the presenting complaints with duration, the provisional diagnosis with ICD-10 code, the planned line of treatment, and the expected length of stay.",
            "3. Past history of diabetes, high blood pressure, heart disease and other long-term illness is stated with duration.",
            "4. The cost estimate is given by head, and states whether the case is a package or open billing.",
            "5. For accident cases, Part B states whether a medico-legal case was registered.",
          ].join("\n"),
        },
      ],
    },
    {
      n: 2,
      sections: [
        {
          heading: "4. Enhancement requests",
          text: [
            "1. If the cost is likely to cross the approved amount, the hospital sends an enhancement request before the approved amount is used up, not at discharge.",
            "2. The request carries the interim bill, the treating doctor's note explaining the change in treatment or the longer stay, and the new reports.",
            "3. A change in diagnosis or a new procedure is always sent as an enhancement with the reason, even when the cost is within the approved amount.",
            "4. Enhancement requests raised after the patient has left the hospital are not accepted.",
          ].join("\n"),
        },
        {
          heading: "5. Final bill format",
          text: [
            "1. The final bill is itemised by date and by head: room, nursing, professional fees, operating theatre, medicines, consumables, implants and investigations.",
            "2. Package cases show the package name and rate on one line, with only the agreed exclusions listed separately.",
            "3. Non-payable items are grouped under their own heading and are not mixed into consumables.",
            "4. Medicines and consumables are supported by the pharmacy indent or a bill with batch numbers.",
            "5. The bill, the discharge summary and the reports must show the same patient name, UHID and dates of admission and discharge.",
          ].join("\n"),
        },
      ],
    },
    {
      n: 3,
      sections: [
        {
          heading: "6. Common deduction reasons",
          text: [
            "Most deductions made by ClearPath fall under five reasons.",
            "1. Unbundling: items that are part of an agreed package, such as operating theatre charges, routine consumables or the surgeon's fee, are billed again as separate lines.",
            "2. Non-payable items billed to the insurer.",
            "3. Room rent above the member's eligibility, with the linked proportionate deduction.",
            "4. Missing documents, such as an investigation report, the implant sticker or the signed discharge summary.",
            "5. Coding mismatch, where the diagnosis or procedure code on the bill does not agree with the discharge summary.",
          ].join("\n"),
        },
        {
          heading: "7. Coding and package rules",
          text: [
            "1. The principal diagnosis is the condition mainly responsible for the admission, coded in ICD-10 to the highest level of detail that the discharge summary supports.",
            "2. A code may be used only if the condition is written in the discharge summary or the case sheet; codes are not chosen to fit a package.",
            "3. Where an agreed package exists for the procedure, the package rate applies and open billing is not accepted.",
            "4. When two procedures are done in one sitting, the higher package is paid in full and the second at 50%.",
            "5. The coder's name is recorded on the claim.",
          ].join("\n"),
        },
      ],
    },
    {
      n: 4,
      sections: [
        {
          heading: "8. Appeals and reconsideration",
          text: [
            "1. A hospital that disagrees with a deduction or denial may appeal within 15 days of the date of the settlement or denial letter.",
            "2. The appeal must give the claim number, the deduction being disputed, the reason it is disputed, and the supporting evidence such as the missing report, the tariff page or the treating doctor's clarification.",
            "3. ClearPath replies to an appeal within 15 working days.",
            "4. Appeals received after 15 days, or without evidence, are not taken up.",
            "5. One appeal is allowed per claim; a further dispute goes to the insurer's grievance officer.",
          ].join("\n"),
        },
        {
          heading: "9. Contact and escalation",
          text: [
            "1. Each network hospital has a named ClearPath relationship manager for day-to-day questions.",
            "2. A cashless request with no decision after the stated time may be escalated to the shift supervisor through the provider helpline.",
            "3. Escalations must quote the claim number and the time the complete request was sent.",
            "4. A monthly review call is held with hospitals that have more than 50 claims a month, covering query rate, deductions by reason and pending appeals.",
            "5. Hospitals are asked to share one contact person for medical queries and one for billing queries.",
          ].join("\n"),
        },
      ],
    },
  ],
};
