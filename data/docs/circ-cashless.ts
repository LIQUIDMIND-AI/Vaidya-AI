import type { KnowledgeDoc } from "@/lib/types";

// Synthetic demo document: a plain-language summary written for the prototype, not an official text.
export const circCashless: KnowledgeDoc = {
  id: "circ-cashless",
  title: "Regulator Circular: Cashless Claim Timelines and Standard Forms (summary)",
  type: "Circular",
  source: "crawl",
  owner: "Web crawler",
  version: "crawl 2026-11-25",
  updatedAt: "2026-11-25",
  usedBy: ["insurance", "frontdesk", "caseworker", "operations", "leadership"],
  pages: [
    {
      n: 1,
      sections: [
        {
          heading: "1. Background and applicability",
          text: [
            "This is a plain-language summary of the insurance regulator's directions on cashless health claims, prepared for hospital staff. It applies to all health insurers and third-party administrators and to the network hospitals that offer cashless treatment.",
            "The directions aim to make cashless treatment quick and predictable for the patient. They set time limits for decisions, require standard forms, and require written reasons for any amount that is not paid.",
            "Where this summary and the regulator's text differ, the regulator's text applies. The crawler checks the source page every week.",
          ].join("\n"),
        },
        {
          heading: "2. Pre-authorisation decision within 1 hour",
          text: [
            "1. The insurer or TPA must decide on a cashless pre-authorisation request within 1 hour of receiving the complete request.",
            "2. The decision may be an approval, an approval for a part of the amount, a query for more information, or a denial with reasons.",
            "3. In an emergency, the hospital should start treatment and must not wait for the decision.",
            "4. The 1 hour is counted from the time the complete request is received, so a missing document delays the patient and not the insurer.",
          ].join("\n"),
        },
      ],
    },
    {
      n: 2,
      sections: [
        {
          heading: "3. Final discharge authorisation within 3 hours",
          text: [
            "1. The insurer or TPA must give the final authorisation within 3 hours of receiving the discharge request with the final bill from the hospital.",
            "2. The patient should not be made to wait in the hospital beyond this time for the insurer's decision.",
            "3. If the decision takes longer than 3 hours, any extra amount charged by the hospital for the delay is borne by the insurer and not by the patient.",
            "4. Hospitals are expected to send the final bill and discharge summary promptly once the doctor has decided on discharge.",
          ].join("\n"),
        },
        {
          heading: "4. Standard pre-authorisation form",
          text: [
            "1. All insurers and TPAs must accept the standard pre-authorisation form; a hospital cannot be asked to fill a different form for each insurer.",
            "2. The form has a part for patient and policy details and a part for clinical details and the cost estimate, signed by the treating doctor.",
            "3. Insurers may ask for supporting documents that are relevant to the diagnosis, but not for the same document twice.",
            "4. Requests and replies should move through electronic portals, with the time of each step recorded.",
          ].join("\n"),
        },
      ],
    },
    {
      n: 3,
      sections: [
        {
          heading: "5. Deductions only with written reasons",
          text: [
            "1. No amount may be deducted from a claim unless the reason for each deduction is given in writing in the settlement letter, with the policy clause relied on.",
            "2. A claim may be denied only after review by the insurer's claims committee, and the denial letter must quote the policy clause.",
            "3. The hospital and the policyholder each receive a copy of the settlement or denial letter.",
            "4. Items that the policy lists as non-payable may be deducted, but must be named in the letter.",
          ].join("\n"),
        },
        {
          heading: "6. Grievance route",
          text: [
            "1. A policyholder who is not satisfied first writes to the insurer's grievance officer, whose contact details are printed on the policy.",
            "2. The insurer must acknowledge the complaint and resolve it within 14 days.",
            "3. If it is not resolved in that time, or the policyholder is not satisfied with the reply, the complaint can be taken to the regulator's grievance portal and then to the Insurance Ombudsman.",
            "4. Hospitals may help the patient to file the complaint but cannot file it in the patient's name without consent.",
          ].join("\n"),
        },
        {
          heading: "7. What network hospitals should do",
          text: [
            "1. Send complete requests the first time: the right form, the identity and policy documents, and the reports needed for the diagnosis.",
            "2. Tell patients at admission about the 1-hour and 3-hour time limits and about items their policy does not pay for.",
            "3. Record the time each request and reply is sent, so that delays can be shown with evidence.",
            "4. Keep the settlement letters, and review deductions every month to find causes that the hospital can fix.",
          ].join("\n"),
        },
      ],
    },
  ],
};
