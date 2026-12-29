import type { KnowledgeDoc } from "@/lib/types";

// Synthetic demo document. Package codes and rates are demo values, not the official list.
export const pmjayPackages: KnowledgeDoc = {
  id: "pmjay-packages",
  title: "PM-JAY-style Health Benefit Packages (extract)",
  type: "PackageList",
  source: "crawl",
  owner: "Web crawler",
  version: "crawl 2026-12-02",
  updatedAt: "2026-12-02",
  usedBy: ["caseworker", "insurance", "frontdesk", "doctor", "surgeon", "leadership"],
  pages: [
    {
      n: 1,
      sections: [
        {
          heading: "1. Who is eligible",
          text: [
            "1. Cover is given to families listed in the scheme's beneficiary database, which is based on deprivation and occupation criteria in the socio-economic caste census (SECC-style criteria), and to other groups added by notification.",
            "2. The cover is ₹5,00,000 per family per year, shared by all members of the family; it is not a separate amount for each person.",
            "3. There is no limit on family size or age, and conditions that the patient already had are covered from the first day.",
            "4. Eligibility is confirmed only by the scheme's own verification at the hospital help desk; this page is for guidance.",
          ].join("\n"),
        },
        {
          heading: "2. Documents needed at registration",
          text: [
            "1. The scheme family card or beneficiary card, or the beneficiary ID if the card has not been issued.",
            "2. A government photo identity card for the patient, with identity confirmed at the scheme help desk.",
            "3. The ration card or family ID, to confirm that the patient belongs to the listed family.",
            "4. Treatment under the scheme is cashless: the hospital must not collect any deposit, advance or other payment from the beneficiary for a covered package.",
            "5. In an emergency, treatment starts at once and documents are completed within the time allowed by the scheme.",
          ].join("\n"),
        },
      ],
    },
    {
      n: 2,
      sections: [
        {
          heading: "3. How packages work",
          text: [
            "1. Each treatment has a package code and a fixed rate; demo codes are shown in this extract.",
            "2. The package rate covers the bed, nursing, doctor fees, investigations, medicines, consumables, implants unless stated separately, and food for the patient.",
            "3. The rate also covers medicines for up to 15 days after discharge.",
            "4. The hospital cannot bill the patient for anything that is part of the package.",
            "5. When more than one surgical package is done in the same sitting, the highest is paid at 100%, the second at 50% and the third at 25%.",
          ].join("\n"),
        },
        {
          heading: "4. Medical packages (extract)",
          text: [
            "1. MG-041 Pneumonia, moderate: ₹2,100 per day in a general ward, usual stay 5 days; a chest X-ray report is needed at pre-authorisation and at claim.",
            "2. MG-044 Pneumonia, severe, in intensive care without ventilator: ₹4,500 per day.",
            "3. MG-012 Dengue fever with warning signs: ₹2,100 per day in a general ward.",
            "4. MG-058 Acute ischaemic stroke, conservative management: ₹2,100 per day in a general ward or ₹4,500 per day in intensive care; a CT or MRI brain report is needed.",
            "5. Medical packages are approved for a stated number of days and need an extension request with clinical notes for a longer stay.",
          ].join("\n"),
        },
        {
          heading: "5. Surgical and cardiac packages (extract)",
          text: [
            "1. SG-039 Laparoscopic cholecystectomy: ₹22,800, including pre-operative tests, surgery, stay and medicines; the ultrasound report is needed before and the histopathology report with the claim.",
            "2. OR-012 Total knee replacement (unilateral): ₹80,000 including the implant; X-rays before and after surgery and the implant sticker are needed.",
            "3. CA-017 PTCA with single stent: ₹60,000 plus the stent at the notified ceiling price; the angiography report and the stent sticker are needed.",
            "4. Planned joint replacement and cardiac packages always need pre-authorisation before the procedure, with the mandatory reports attached to the request.",
          ].join("\n"),
        },
      ],
    },
    {
      n: 3,
      sections: [
        {
          heading: "6. Dialysis package",
          text: [
            "1. NE-006 Haemodialysis per session: ₹1,500, including the dialyser, tubing, routine medicines used during the session and the nephrologist's review.",
            "2. Pre-authorisation is taken once for a block of sessions, usually one month, with the nephrologist's prescription stating the number of sessions per week.",
            "3. Each session is recorded with the date, the start and end time and the patient's confirmation, and sessions are claimed as a monthly batch.",
            "4. A session that was missed cannot be claimed, and the reason is recorded for follow-up.",
          ].join("\n"),
        },
        {
          heading: "7. Pre-authorisation and claim documents",
          text: [
            "1. Every pre-authorisation request carries the package code, the clinical notes, and the investigation report named as mandatory for that package.",
            "2. Emergency packages may be started first, with the request raised within the time allowed by the scheme.",
            "3. The claim carries the discharge summary, the mandatory post-procedure documents such as photographs or reports, and the patient's feedback form.",
            "4. The claim is submitted within 7 days of discharge.",
            "5. A claim raised under a code that does not match the discharge summary is returned.",
          ].join("\n"),
        },
      ],
    },
    {
      n: 4,
      sections: [
        {
          heading: "8. Arogya Karnataka-style state scheme",
          text: [
            "This fictional state scheme is shown for the demo and works alongside the national scheme.",
            "1. Priority households, identified by the priority ration card, receive cashless treatment up to ₹5,00,000 per family per year.",
            "2. General households, who hold other ration cards, receive 30% of the package rate from the scheme, up to ₹1,50,000 per family per year, and pay the balance themselves.",
            "3. Planned complex procedures need a referral from a government hospital; emergencies listed by the scheme do not.",
            "4. The patient registers once at the hospital help desk with the ration card and an identity card.",
          ].join("\n"),
        },
        {
          heading: "9. Guidance note for hospital staff",
          text: [
            "1. This extract is collected from public scheme pages by the hospital's web crawler and is refreshed every week; the date of the last crawl is shown at the top.",
            "2. Rates and codes here are demo values and must be checked on the scheme's transaction system before a request is raised.",
            "3. Staff should tell families that the eligibility shown by Vaidya is for guidance and that the final decision is made by the scheme authority.",
            "4. Changes found by the crawler are shown in the knowledge hub for the insurance desk to review.",
          ].join("\n"),
        },
      ],
    },
  ],
};
