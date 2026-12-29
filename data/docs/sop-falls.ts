import type { KnowledgeDoc } from "@/lib/types";

// Synthetic demo document. Not a clinical reference.
export const sopFalls: KnowledgeDoc = {
  id: "sop-falls",
  title: "Fall Risk Assessment and Prevention",
  type: "SOP",
  source: "pdf",
  owner: "Nursing Quality Team",
  version: "v2.4",
  updatedAt: "2026-10-05",
  usedBy: ["nurse", "doctor", "surgeon", "icu", "support", "operations"],
  pages: [
    {
      n: 1,
      sections: [
        {
          heading: "1. Purpose and scope",
          text: [
            "Falls are one of the most common preventable harms in hospital. This procedure describes how every admitted patient is scored for fall risk, which precautions follow from the score, and what to do if a patient falls.",
            "It applies to all inpatient wards, the intensive care units, day care, dialysis and the emergency observation area. Outpatients who look unsteady are offered a wheelchair and an attender.",
            "The ward in-charge is responsible for compliance in each shift. The Nursing Quality Team audits the practice and reports the fall rate per 1,000 patient days.",
          ].join("\n"),
        },
        {
          heading: "2. Risk scoring: when and how",
          text: [
            "1. The admitting nurse scores every adult patient with the hospital fall risk scale within 2 hours of admission to the ward.",
            "2. The score is repeated once in every shift and recorded in the nursing chart.",
            "3. The score is also repeated after any fall, after surgery or sedation, on transfer between units, and whenever the patient's condition changes.",
            "4. The scale has six items: history of a fall in the last 3 months, more than one diagnosis, use of a walking aid, an intravenous line, gait, and mental status.",
            "5. Children are scored with the paediatric scale kept in the paediatric ward.",
          ].join("\n"),
        },
      ],
    },
    {
      n: 2,
      sections: [
        {
          heading: "3. Risk categories",
          text: [
            "1. A score of 0 to 24 is low risk: standard safety measures apply, with the call bell within reach and the bed at the lowest height.",
            "2. A score of 25 to 44 is moderate risk: standard measures plus help with walking to the toilet and non-slip footwear.",
            "3. A score of 45 or above is high risk: all the precautions in section 4 apply and the category is stated at every handover.",
            "4. The nurse may place a patient in a higher category than the score suggests, using clinical judgement, but never in a lower one.",
          ].join("\n"),
        },
        {
          heading: "4. Precautions for high-risk patients",
          text: [
            "1. Put a yellow wrist band on the patient and a yellow fall-risk sign at the head of the bed.",
            "2. Keep both bed rails up at all times and the bed wheels locked; keep the bed at its lowest height.",
            "3. The patient must not walk to the toilet alone; a nurse or attender stays within arm's reach.",
            "4. Do hourly rounds to check pain, position, toilet needs and that the call bell is within reach.",
            "5. Explain the precautions to the patient and family in their own language and record that this was done.",
          ].join("\n"),
        },
        {
          heading: "4.1 Patients with stroke, seizures or sedation",
          text: [
            "1. A patient admitted with a stroke, a seizure in the last 48 hours, or new confusion is treated as high risk for the first 72 hours whatever the score.",
            "2. A patient who has received sedation, a spinal anaesthetic or an opioid injection is treated as high risk for the next 24 hours.",
            "3. For patients with seizures, padded bed rails are used and suction and oxygen are kept ready at the bedside.",
            "4. The physiotherapist assesses stroke patients before the first attempt to stand, and the first walk is always with two staff.",
          ].join("\n"),
        },
      ],
    },
    {
      n: 3,
      sections: [
        {
          heading: "5. Post-fall protocol",
          text: [
            "1. Do not move the patient until a nurse has checked for head injury, neck pain, limb deformity and the level of consciousness.",
            "2. Record vital signs and blood sugar, and inform the duty doctor, who must examine the patient within 15 minutes.",
            "3. If the patient hit the head or is on a blood thinner, do neurological observations every hour for 24 hours; the doctor decides on a scan.",
            "4. Inform the consultant and the family on the same shift, and write what was said in the case sheet.",
            "5. Repeat the fall risk score and move the patient to the high-risk category.",
          ].join("\n"),
        },
        {
          heading: "6. Reporting and audit",
          text: [
            "1. Every fall, including a fall without injury and a near miss, is reported on the incident form within 24 hours.",
            "2. Falls with a fracture or head injury are sentinel events and are reported to the Medical Director on the same day; a root cause analysis is completed within 7 working days.",
            "3. The Nursing Quality Team audits 20 charts per ward each month for scoring on admission, scoring in each shift, and the yellow band for high-risk patients.",
            "4. The hospital target is fewer than 1 fall per 1,000 patient days.",
          ].join("\n"),
        },
      ],
    },
  ],
};
