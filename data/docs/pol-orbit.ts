import type { KnowledgeDoc } from "@/lib/types";

// Synthetic demo document. Orbit Health Insurance is a fictional insurer.
export const polOrbit: KnowledgeDoc = {
  id: "pol-orbit",
  title: "Orbit Health Insurance: Cashless Policy Wording and Pre-authorisation Rules",
  type: "InsurerPolicy",
  source: "pdf",
  owner: "TPA Desk",
  version: "v2026.2",
  updatedAt: "2026-10-01",
  usedBy: ["insurance", "frontdesk", "caseworker", "doctor", "surgeon", "stores", "leadership"],
  pages: [
    {
      n: 1,
      sections: [
        {
          heading: "1. Scope of cashless facility",
          text: [
            "Orbit Health Insurance offers cashless treatment to insured members at network hospitals for admissions that are medically necessary and covered by the policy. This document sets out the rules that a network hospital must follow for a cashless request to be approved without queries.",
            "Cashless approval is an authorisation to treat up to a stated amount. It is not a final settlement. The final amount payable is decided on the final bill and the discharge summary, subject to the policy terms, sub-limits and the list of non-payable items.",
          ].join("\n"),
        },
        {
          heading: "2. Pre-authorisation request: when and how",
          text: [
            "1. For a planned admission, the pre-authorisation request must reach Orbit at least 48 hours before the admission.",
            "2. For an emergency admission, the request must be sent within 24 hours of admission and before discharge.",
            "3. The request is made on the standard pre-authorisation form, signed by the treating doctor and by the insured member or a family member.",
            "4. Requests are sent through the Orbit provider portal; incomplete requests are returned as a query and the clock restarts when the reply is received.",
          ].join("\n"),
        },
      ],
    },
    {
      n: 2,
      sections: [
        {
          heading: "3.1 Diagnosis consistency",
          text: [
            "1. The diagnosis written on the pre-authorisation form must match the provisional diagnosis in the treating doctor's case sheet and admission note.",
            "2. The planned procedure and the side of the body, left or right, must be the same on the form, the case sheet and the consent.",
            "3. Any mismatch between the form and the case sheet will be raised as a query and the request will be kept on hold until a clarification signed by the treating doctor is received.",
            "4. If the diagnosis changes during the stay, the hospital sends a revised form with the reason before the final bill.",
          ].join("\n"),
        },
        {
          heading: "3.2 Identity and policy documents",
          text: [
            "1. A government photo identity card of the patient and the Orbit policy copy or e-card must be attached to every request.",
            "2. The name, age and policy number on the form must match the e-card exactly; a request with a wrong policy number is rejected by the portal.",
            "3. The ABHA number may be given where available; it is optional and its absence is not a reason for a query.",
            "4. For a dependant, proof of relationship is needed only if the dependant is not listed on the e-card.",
            "5. For employer group policies, the employee ID is also entered.",
          ].join("\n"),
        },
      ],
    },
    {
      n: 3,
      sections: [
        {
          heading: "4.1 Mandatory investigations by condition",
          text: [
            "The reports that support the diagnosis must be attached to the request. Requests without them are queried.",
            "1. Fever and infection admissions: complete blood count and the relevant test such as dengue, malaria or culture reports.",
            "2. Pneumonia: chest X-ray report and oxygen saturation record.",
            "3. Cardiac admissions: ECG, and troponin or echocardiography report as applicable.",
            "4. Surgical admissions: the imaging report that shows the need for surgery, such as ultrasound, CT or MRI.",
            "5. Conditions listed in sections 4.2 to 4.4 have the additional requirements stated there.",
          ].join("\n"),
        },
        {
          heading: "4.2 Diabetes-related admissions",
          text: [
            "1. For any admission where diabetes or a complication of diabetes is the main or a contributing diagnosis, an HbA1c report dated within the last 90 days must be attached.",
            "2. Blood glucose values on admission and the list of current diabetes medicines are entered on the form.",
            "3. The year in which diabetes was first diagnosed must be stated, because the pre-existing disease waiting period may apply.",
            "4. For diabetic foot admissions, a wound photograph and the vascular or X-ray report are attached.",
          ].join("\n"),
        },
        {
          heading: "4.3 Cataract surgery",
          text: [
            "1. The request for cataract surgery must include the A-scan biometry report, the visual acuity record for both eyes, and the slit-lamp findings with the grade of cataract.",
            "2. The form states the eye to be operated and the type of intraocular lens (IOL) planned.",
            "3. The IOL sticker with the lens power and serial number is attached to the final bill.",
            "4. The lens cost is payable up to a cap of ₹24,000 per eye; if the member chooses a multifocal or other premium lens, the difference is paid by the member.",
            "5. Both eyes are not approved on the same request.",
          ].join("\n"),
        },
        {
          heading: "4.4 Joint replacement",
          text: [
            "1. The request for a knee or hip replacement must include weight-bearing X-rays of the joint taken within the last 6 months and the orthopaedic surgeon's note on failed conservative treatment.",
            "2. The form states the joint, the side, and whether the surgery is primary or revision.",
            "3. The final bill must carry the implant invoice and the implant sticker showing the batch number; the batch number on the sticker must match the operation note.",
            "4. The implant cost is payable up to the cap in section 7.1.",
            "5. Both knees in one sitting need a separate justification from the surgeon.",
          ].join("\n"),
        },
      ],
    },
    {
      n: 4,
      sections: [
        {
          heading: "5.1 Cost estimate",
          text: [
            "1. The request must carry an itemised cost estimate: room rent, nursing, doctor fees, operating theatre, medicines, consumables, implants and investigations.",
            "2. Room rent is payable up to 1% of the sum insured per day for a normal room and 2% of the sum insured per day for intensive care.",
            "3. If the member chooses a room above the eligible rent, the other charges linked to room category are reduced in the same proportion.",
            "4. The estimate must say whether the case is billed as a package or as open billing; a package rate includes the items listed in the hospital's agreed tariff and these cannot be billed again.",
          ].join("\n"),
        },
        {
          heading: "5.2 Non-payable items",
          text: [
            "The following are not payable and must be shown separately on the bill and collected from the member.",
            "1. Toiletries, diapers, tissue paper, slippers and other personal comfort items.",
            "2. Registration and admission charges, file and documentation charges, and attendant or visitor pass charges.",
            "3. Food for attendants, television, telephone and internet charges.",
            "4. Gloves, masks, caps, shoe covers and gowns billed as separate items outside a package.",
            "5. External aids such as walkers, braces, belts and nebuliser machines for home use.",
          ].join("\n"),
        },
        {
          heading: "6.1 Query response time",
          text: [
            "1. Orbit will give its decision on a complete pre-authorisation request within 1 hour of receiving it.",
            "2. Orbit will give the final discharge authorisation within 3 hours of receiving the final bill and discharge summary.",
            "3. When Orbit raises a query, the hospital must reply with the documents asked for within 6 hours; the request is closed if no reply is received in 24 hours and has to be raised again.",
            "4. All replies are sent through the provider portal against the same claim number, not by a new request.",
          ].join("\n"),
        },
      ],
    },
    {
      n: 5,
      sections: [
        {
          heading: "7.1 Implants and price caps",
          text: [
            "1. Implants are payable at the invoice price or the cap, whichever is lower: ₹1,10,000 for a primary knee implant per knee, ₹1,25,000 for a primary hip implant, and ₹38,000 for each drug-eluting coronary stent.",
            "2. Where a government price ceiling applies to an implant, the bill must not be above that ceiling.",
            "3. For every implant, the invoice, the sticker with batch or serial number, and the patient's UHID must be recorded and attached to the claim; an implant without a sticker is not payable.",
            "4. Cochlear implants and heart valves need prior approval, with the audiology or echocardiography reports and the implant quotation.",
          ].join("\n"),
        },
        {
          heading: "8. Final bill and discharge authorisation",
          text: [
            "1. The final bill is sent with the signed discharge summary, all investigation reports, the operation note where surgery was done, and implant documents.",
            "2. The diagnosis and procedure codes on the final bill must agree with the discharge summary.",
            "3. Orbit states the approved amount and each deduction with its reason in the final authorisation letter.",
            "4. The hospital may ask for reconsideration of a deduction within 15 days with supporting documents.",
          ].join("\n"),
        },
      ],
    },
  ],
};
