import type { KnowledgeDoc } from "@/lib/types";

// Synthetic demo document. Not a clinical reference.
export const sopAntibiotic: KnowledgeDoc = {
  id: "sop-antibiotic",
  title: "Antibiotic Policy and Antimicrobial Stewardship",
  type: "SOP",
  source: "pdf",
  owner: "Antimicrobial Stewardship Committee",
  version: "v4.1",
  updatedAt: "2026-10-12",
  usedBy: ["doctor", "surgeon", "nurse", "pharmacy", "icu", "leadership"],
  pages: [
    {
      n: 1,
      sections: [
        {
          heading: "1. Purpose and scope",
          text: [
            "This policy sets out how antibiotics are chosen, started, reviewed and stopped at Sunrise Multispeciality Hospital. It applies to every prescriber in the outpatient department, wards, intensive care units, emergency room and operating theatres.",
            "The aims are to treat infection well, to limit resistance, and to keep our practice in line with NABH-style standards on medication management and infection control.",
            "The policy is reviewed every 12 months by the Antimicrobial Stewardship Committee using the hospital antibiogram. Where a consultant departs from it, the reason must be written in the case sheet.",
          ].join("\n"),
        },
        {
          heading: "2. General prescribing rules",
          text: [
            "1. Every antibiotic order must state the indication, dose, route and planned duration or review date in the case sheet.",
            "2. Check and record the allergy status before the first dose; a recorded penicillin allergy must be visible on the medication chart.",
            "3. Send the relevant cultures before the first dose wherever this does not delay treatment of a sick patient.",
            "4. Review every intravenous antibiotic at 48 to 72 hours with the culture report and decide to stop, switch to oral, narrow or continue.",
            "5. Prescribe by generic name and follow the hospital formulary for dose adjustment in kidney disease.",
          ].join("\n"),
        },
      ],
    },
    {
      n: 2,
      sections: [
        {
          heading: "3. Community-acquired pneumonia (CAP): empirical therapy",
          text: [
            "1. Non-severe CAP treated at home (CURB-65 score 0 or 1): oral amoxicillin 500 mg to 1 g three times a day for 5 days; use doxycycline or azithromycin if a penicillin allergy is recorded.",
            "2. Moderate CAP admitted to the ward (CURB-65 score 2): intravenous amoxicillin-clavulanate 1.2 g every 8 hours plus oral azithromycin 500 mg once a day.",
            "3. Severe CAP needing intensive care (CURB-65 score 3 or more): intravenous ceftriaxone 2 g once a day plus azithromycin 500 mg once a day, with ICU consultant review within 12 hours.",
            "4. The first antibiotic dose must be given within 4 hours of arrival at the hospital.",
          ].join("\n"),
        },
        {
          heading: "3.1 CAP: severity assessment and site of care",
          text: [
            "Record the CURB-65 score in the admission note for every adult with suspected pneumonia. One point each is given for new confusion, blood urea above 40 mg/dL, respiratory rate of 30 or more per minute, systolic blood pressure below 90 mmHg or diastolic 60 mmHg or less, and age 65 years or above.",
            "A score of 0 or 1 usually allows treatment at home, a score of 2 needs admission to the ward, and a score of 3 or more needs urgent senior review for intensive care. Oxygen saturation below 92% on room air needs admission whatever the score.",
          ].join("\n"),
        },
        {
          heading: "3.2 CAP: review, de-escalation and suspected tuberculosis",
          text: [
            "1. Switch from intravenous to oral antibiotics when the patient has had no fever for 24 hours, is eating, and vital signs are stable.",
            "2. The usual total course is 5 days for non-severe CAP and 7 days for moderate or severe CAP unless the consultant records a reason for longer treatment.",
            "3. Do not use fluoroquinolones as empirical therapy when tuberculosis is suspected; send sputum for a rapid molecular test first, because these medicines can mask and delay the diagnosis.",
            "4. Carbapenems are not first-line therapy for CAP and need approval under section 5 of this policy.",
          ].join("\n"),
        },
      ],
    },
    {
      n: 3,
      sections: [
        {
          heading: "4. Surgical antibiotic prophylaxis",
          text: [
            "1. Give the prophylactic antibiotic within 60 minutes before the skin incision; the anaesthetist records the time of the dose on the surgical safety checklist.",
            "2. Where vancomycin is used, start the infusion 120 minutes before the incision because it must be given slowly.",
            "3. Repeat the dose during surgery if the operation lasts longer than 4 hours or blood loss is more than 1,500 ml.",
            "4. For a caesarean section the dose is given before the skin incision, not after the cord is clamped.",
            "5. Clean procedures without an implant, such as a simple hernia repair without mesh, do not need routine prophylaxis.",
          ].join("\n"),
        },
        {
          heading: "4.1 Prophylaxis: choice of agent and duration",
          text: [
            "1. Cefazolin 2 g intravenously is the first choice for clean and clean-contaminated surgery, including joint replacement; use 3 g if the patient weighs more than 120 kg.",
            "2. Add metronidazole 500 mg for bowel and biliary surgery where anaerobic cover is needed.",
            "3. If a serious penicillin allergy is recorded, use clindamycin 600 mg, or vancomycin after discussion with the microbiologist.",
            "4. Stop prophylactic antibiotics within 24 hours after surgery; continuing them because a drain or catheter is still in place is not permitted.",
            "5. A course beyond 24 hours is treatment, not prophylaxis, and needs a documented indication.",
          ].join("\n"),
        },
      ],
    },
    {
      n: 4,
      sections: [
        {
          heading: "5. Restricted antibiotics requiring approval",
          text: [
            "1. The restricted list is: meropenem, imipenem, colistin, polymyxin B, tigecycline, linezolid, vancomycin, teicoplanin, and the antifungals caspofungin and liposomal amphotericin B.",
            "2. A restricted antibiotic may be started in an emergency, but approval from the clinical microbiologist or the stewardship consultant must be obtained within 24 hours of the first dose.",
            "3. The pharmacy will dispense only 24 hours of supply until the approval code is entered in the order.",
            "4. Every restricted antibiotic is reviewed at 72 hours with the culture report, and the decision to continue, narrow or stop is written in the case sheet.",
          ].join("\n"),
        },
        {
          heading: "6. Stewardship audit and reporting",
          text: [
            "1. The stewardship team audits 30 randomly chosen antibiotic charts every month against this policy and reports the results to the Medical Director.",
            "2. The indicators tracked are: indication documented, cultures sent before the first dose, 72-hour review done, prophylaxis stopped within 24 hours, and days of therapy per 1,000 patient days for restricted antibiotics.",
            "3. The target for compliance with documented indication and 72-hour review is 90% or above in every clinical department.",
            "4. Departments below target for two months in a row present an action plan to the Hospital Infection Control Committee.",
          ].join("\n"),
        },
      ],
    },
  ],
};
