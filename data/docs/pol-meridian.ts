import type { KnowledgeDoc } from "@/lib/types";

// Synthetic demo document. Meridian General Insurance is a fictional insurer.
export const polMeridian: KnowledgeDoc = {
  id: "pol-meridian",
  title: "Meridian General Insurance: Hospitalisation Policy Wording",
  type: "InsurerPolicy",
  source: "pdf",
  owner: "TPA Desk",
  version: "v2026.1",
  updatedAt: "2026-09-22",
  usedBy: ["insurance", "frontdesk", "caseworker", "doctor", "surgeon", "leadership"],
  pages: [
    {
      n: 1,
      sections: [
        {
          heading: "1. Waiting periods",
          text: [
            "1. Initial waiting period: no claim is payable for any illness in the first 30 days from the start of the first policy, except for an injury caused by an accident.",
            "2. Specified diseases: a waiting period of 24 months applies to cataract, hernia, piles, gall bladder and kidney stones, joint replacement unless needed because of an accident, and surgery of the tonsils, adenoids and sinuses.",
            "3. Waiting periods are counted from the start date of the first policy, provided the policy has been renewed without a break.",
            "4. The start date of the first policy is printed on the e-card and must be entered on the pre-authorisation form.",
          ].join("\n"),
        },
        {
          heading: "2. Pre-existing diseases",
          text: [
            "1. A pre-existing disease is a condition that was diagnosed, or for which advice or treatment was received, in the 36 months before the first policy started.",
            "2. Treatment of a pre-existing disease and its direct complications is covered only after 36 months of continuous cover.",
            "3. The treating doctor must state on the form how long the patient has had diabetes, high blood pressure, heart disease, kidney disease or asthma.",
            "4. Giving a wrong duration, or not declaring a known condition, can lead to rejection of the claim.",
          ].join("\n"),
        },
      ],
    },
    {
      n: 2,
      sections: [
        {
          heading: "3. Room eligibility and proportionate deduction",
          text: [
            "1. The member is eligible for a single private room up to the rent limit shown on the policy schedule; for policies with a sum insured of ₹5,00,000 or less the limit is ₹5,000 per day.",
            "2. Intensive care room rent is payable up to twice the normal room limit.",
            "3. If the member stays in a room with a rent above the limit, all charges that vary with the room category are reduced in the same proportion as the eligible rent bears to the actual rent.",
            "4. Medicines, consumables and implants are not reduced under this clause.",
            "5. The front office must explain this to the member before the room is allotted and record it.",
          ].join("\n"),
        },
        {
          heading: "4. Day-care procedures",
          text: [
            "Procedures that need less than 24 hours in hospital because of advances in technique are covered as day care when done in a network hospital. The list includes the following.",
            "1. Cataract surgery, and dialysis.",
            "2. Chemotherapy and radiotherapy.",
            "3. Tonsillectomy, and endoscopic sinus surgery.",
            "4. Diagnostic and therapeutic endoscopy when it includes a treatment step such as removal of a polyp, banding or dilatation.",
            "5. Coronary angiography, lithotripsy and minor fracture reductions.",
            "An endoscopy done only for diagnosis, with no treatment step, is an outpatient test and is not payable as day care.",
          ].join("\n"),
        },
      ],
    },
    {
      n: 3,
      sections: [
        {
          heading: "5. Exclusions",
          text: [
            "The policy does not pay for the following.",
            "1. Admission mainly for investigation and evaluation, where no active treatment is given.",
            "2. Cosmetic surgery, unless needed after an accident, burn or cancer.",
            "3. Treatment for obesity or weight control, unless the conditions in the policy schedule are met.",
            "4. Spectacles, contact lenses and hearing aids; dental treatment unless needed after an accident.",
            "5. Treatment for alcohol or drug dependence.",
            "6. Unproven or experimental treatment.",
            "7. Items listed as non-payable in the annexure to the policy.",
          ].join("\n"),
        },
        {
          heading: "6. Documents required for a claim",
          text: [
            "1. The claim form signed by the member, the photo identity card and the policy e-card.",
            "2. The discharge summary signed by the treating doctor, with the final diagnosis, the duration of illness and the treatment given.",
            "3. The final bill with an itemised break-up, and receipts for any amount paid by the member.",
            "4. All investigation reports that support the diagnosis, with films or images where asked for.",
            "5. For surgery, the operation note; for implants, the invoice and sticker.",
            "6. For accident cases, the medico-legal certificate or police report where one was made.",
          ].join("\n"),
        },
      ],
    },
    {
      n: 4,
      sections: [
        {
          heading: "7. Cardiac procedures",
          text: [
            "1. A request for coronary angioplasty must include the coronary angiography report, with the images on request, showing the blocked vessel and the percentage of narrowing.",
            "2. The final bill must carry the stent invoice and the stent sticker with serial number for each stent used.",
            "3. The price billed for each stent must not be above the government price ceiling in force on the date of the procedure; any amount above the ceiling is deducted.",
            "4. Use of more than two stents needs a note from the cardiologist explaining the need.",
            "5. For bypass and valve surgery, the echocardiography report and the heart team's note are attached.",
          ].join("\n"),
        },
        {
          heading: "8. Claim intimation and timelines",
          text: [
            "1. Planned admissions are intimated at least 48 hours in advance and emergency admissions within 24 hours.",
            "2. Meridian decides on a complete cashless request within 1 hour and on the final discharge request within 3 hours.",
            "3. Reimbursement claims are submitted within 30 days of discharge.",
            "4. A member or hospital that disagrees with a decision may write to the Meridian grievance officer within 15 days of the decision letter.",
          ].join("\n"),
        },
      ],
    },
  ],
};
