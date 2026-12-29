import type { KnowledgeDoc } from "@/lib/types";

// Synthetic demo document. Not a clinical reference.
export const sopDischarge: KnowledgeDoc = {
  id: "sop-discharge",
  title: "Discharge Process and Discharge Summary",
  type: "SOP",
  source: "pdf",
  owner: "Quality & NABH Cell",
  version: "v5.0",
  updatedAt: "2026-11-03",
  usedBy: ["doctor", "surgeon", "nurse", "caseworker", "insurance", "pharmacy", "dietician", "operations", "leadership"],
  pages: [
    {
      n: 1,
      sections: [
        {
          heading: "1. Purpose and targets",
          text: [
            "This procedure describes how a patient is discharged safely and on time, from the doctor's decision to the release of the bed.",
            "1. The discharge summary is signed by the treating doctor within 2 hours of the discharge decision.",
            "2. The hospital goal is that 60% of planned discharges leave the ward before 12 noon.",
            "3. The whole process, from the discharge decision to the patient leaving, should take no more than 4 hours for cashless patients and 2 hours for self-paying patients.",
            "4. These three indicators are reported every month to the Medical Director.",
          ].join("\n"),
        },
        {
          heading: "2. Discharge planning from day 1",
          text: [
            "1. The treating doctor writes an expected date of discharge in the case sheet within 24 hours of admission and updates it on rounds.",
            "2. Patients likely to go home the next day are marked 'likely discharge tomorrow' on the evening round so that pharmacy, billing and the TPA Desk can prepare overnight.",
            "3. The care coordinator checks each planned discharge for blockers: summary not signed, final insurer approval pending, discharge medicines not ready, or transport not arranged.",
            "4. Pending investigations that will not change the decision to discharge are listed for follow-up and do not hold the patient.",
          ].join("\n"),
        },
      ],
    },
    {
      n: 2,
      sections: [
        {
          heading: "3. Contents of the discharge summary",
          text: [
            "Every discharge summary must contain the following.",
            "1. Patient identifiers, dates of admission and discharge, and the name of the treating consultant.",
            "2. The final diagnosis, the reason for admission, key findings, and the procedures done with dates.",
            "3. All known allergies, drug and food, copied from the admission record; if there are none, the summary states 'No known allergies'.",
            "4. The medicines on discharge with generic name, dose, timing and number of days, and the medicines that were stopped.",
            "5. The follow-up plan with the date, the clinic, the doctor to be seen, and any tests or reports to bring.",
            "6. Warning signs for which the patient should return at once, with the emergency phone number.",
          ].join("\n"),
        },
        {
          heading: "4. Signing timeline",
          text: [
            "1. A draft summary, written by the resident or prepared by an approved drafting tool, is not valid until the treating consultant has read and signed it.",
            "2. The consultant signs within 2 hours of the discharge decision; the ward in-charge escalates to the head of department if 2 hours have passed.",
            "3. Any correction after signing is made as a dated addendum, never by overwriting.",
            "4. A copy of the signed summary goes to the TPA Desk at once for cashless patients, because the final bill cannot be sent to the insurer without it.",
          ].join("\n"),
        },
        {
          heading: "5. Patient version in the patient's own language",
          text: [
            "1. Along with the clinical summary, the patient receives a one-page plain-language version in the language recorded at registration: Kannada, Hindi, Tamil or English.",
            "2. The patient version covers what the illness was, how to take each medicine, what to eat, when to come back, and the warning signs.",
            "3. It must not contain any clinical statement that is not in the signed summary.",
            "4. The nurse reads it out to the patient or a family member and asks them to repeat the medicine timings back before they leave.",
          ].join("\n"),
        },
      ],
    },
    {
      n: 3,
      sections: [
        {
          heading: "6. Cashless final approval steps",
          text: [
            "1. Billing closes the interim bill within 30 minutes of the discharge decision.",
            "2. The TPA Desk sends the final bill, the signed discharge summary and all investigation reports to the insurer or TPA within 1 hour of the discharge decision.",
            "3. Any query from the insurer is answered the same day by the TPA Desk with the treating doctor's input.",
            "4. A cashless patient is released only after the final authorisation letter is received and any non-payable amount has been explained to the family and collected.",
            "5. If approval is delayed beyond the insurer's stated time, the TPA Desk escalates and informs the care coordinator.",
          ].join("\n"),
        },
        {
          heading: "7. Discharge medicines and billing clearance",
          text: [
            "1. The discharge prescription reaches the pharmacy as soon as the summary is drafted, so that medicines are packed before the bill is final.",
            "2. The pharmacist checks the discharge medicines against the allergies and the inpatient medication chart and labels each with timing in the patient's language.",
            "3. Unused inpatient medicines are returned and credited before the final bill is closed.",
            "4. The nurse removes the cannula and the identity band only after billing clearance is shown on the system.",
          ].join("\n"),
        },
      ],
    },
    {
      n: 4,
      sections: [
        {
          heading: "8. Diet sheet and nutrition advice",
          text: [
            "1. Patients with diabetes, kidney disease, heart failure, liver disease or after major surgery receive a written diet sheet from the dietician before discharge.",
            "2. The diet sheet must list every recorded food allergy and must not include any food to which the patient has a recorded allergy.",
            "3. Advice follows the latest laboratory results, for example potassium and creatinine for patients with kidney disease.",
            "4. The diet sheet is given in English and in the patient's own language, and respects vegetarian and regional food habits.",
          ].join("\n"),
        },
        {
          heading: "9. Post-discharge follow-up call",
          text: [
            "1. The care coordinator makes a follow-up call or sends a message to every discharged inpatient within 48 hours of discharge.",
            "2. The call checks that medicines were obtained and understood, asks about the warning signs listed in the summary, and confirms the follow-up date.",
            "3. Any warning sign reported on the call is passed to the treating doctor on the same day as a task.",
            "4. Patients after joint replacement, heart procedures or a stroke receive a second call on day 7.",
          ].join("\n"),
        },
        {
          heading: "10. Bed release",
          text: [
            "1. When the patient leaves, the nurse marks the bed 'vacated' and housekeeping starts terminal cleaning as described in the infection control standards.",
            "2. The bed is shown as available on the bed board only after housekeeping completes the terminal cleaning checklist.",
            "3. The target time from the patient leaving to the bed being ready is 45 minutes.",
            "4. The operations team reviews beds that took longer than 60 minutes at the daily bed meeting.",
          ].join("\n"),
        },
      ],
    },
  ],
};
