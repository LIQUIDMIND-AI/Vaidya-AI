import type { KnowledgeDoc } from "@/lib/types";

// Synthetic demo document. Not a clinical reference.
export const sopNeedlestick: KnowledgeDoc = {
  id: "sop-needlestick",
  title: "Needle-stick Injury and Post-exposure Protocol",
  type: "SOP",
  source: "pdf",
  owner: "Infection Control Committee",
  version: "v3.2",
  updatedAt: "2026-09-28",
  usedBy: ["nurse", "doctor", "surgeon", "icu", "diagnostics", "support", "pharmacy"],
  pages: [
    {
      n: 1,
      sections: [
        {
          heading: "1. Purpose and who is covered",
          text: [
            "This protocol tells staff what to do after a needle-stick injury, a cut from a used sharp, or a splash of blood or body fluid on the eyes, mouth or broken skin.",
            "It covers all employees, consultants, trainees, students, housekeeping and security staff, and contract workers on the hospital premises. Treatment and testing under this protocol are free of cost to the exposed staff member.",
            "An exposure is a medical emergency. No staff member will face disciplinary action for reporting an injury; not reporting is the greater risk.",
          ].join("\n"),
        },
        {
          heading: "2. Immediate first aid",
          text: [
            "1. Wash the wound at once with soap and running water for at least 5 minutes; do not squeeze, suck or scrub the wound.",
            "2. Do not apply bleach, spirit or antiseptic inside the wound, and do not put the pricked finger in the mouth.",
            "3. For a splash on the eyes, rinse with clean water or saline for 10 minutes with the eyes open; remove contact lenses first.",
            "4. For a splash in the mouth, spit out and rinse several times with water; do not swallow.",
            "5. Dispose of the sharp safely in the puncture-proof container and note the patient's name and bed number.",
          ].join("\n"),
        },
      ],
    },
    {
      n: 2,
      sections: [
        {
          heading: "3. Reporting within 1 hour",
          text: [
            "1. Report to the casualty medical officer in the emergency room within 1 hour of the injury, at any time of day or night.",
            "2. Inform your shift in-charge or supervisor so that your duty can be covered while you are assessed.",
            "3. The casualty medical officer assesses the type of exposure, the depth of the injury, and whether the device was visibly contaminated with blood.",
            "4. The infection control nurse is informed on extension 2140 during the day, or through the nursing supervisor at night.",
          ].join("\n"),
        },
        {
          heading: "4. Source patient testing",
          text: [
            "1. If the source patient is known, a blood sample is taken for HIV, hepatitis B surface antigen and hepatitis C antibody after counselling and written consent.",
            "2. The exposed staff member gives a baseline sample for the same three tests and for hepatitis B antibody level.",
            "3. Source results marked urgent are reported by the laboratory within 2 hours.",
            "4. If the source is unknown or cannot be tested, the casualty medical officer decides on treatment based on the type of exposure and the area where the sharp was found.",
          ].join("\n"),
        },
        {
          heading: "5. Post-exposure prophylaxis (PEP)",
          text: [
            "1. When PEP for HIV is advised, the first dose should be taken as early as possible, ideally within 2 hours of the exposure, and not later than 72 hours.",
            "2. Do not wait for the source patient's test result before the first dose; PEP can be stopped later if the source tests negative.",
            "3. A starter pack for 3 days is kept in the emergency room; the full course is 28 days and is issued by the pharmacy.",
            "4. A staff member who is not immune to hepatitis B is given the vaccine, with immunoglobulin within 24 hours when the source is positive.",
          ].join("\n"),
        },
      ],
    },
    {
      n: 3,
      sections: [
        {
          heading: "6. Incident form and records",
          text: [
            "1. The exposed staff member fills the Sharps Injury Incident Form (IC-07) within 24 hours, with help from the infection control nurse.",
            "2. The form records the date and time, the place, the device involved, the procedure being done, the first aid given, and whether gloves were worn.",
            "3. Test results of the staff member and the source patient are kept confidential in the staff health file, not in the department.",
            "4. The Infection Control Committee reviews every injury each month and reports the rate per 100 occupied beds to the Quality & NABH Cell.",
          ].join("\n"),
        },
        {
          heading: "7. Follow-up testing",
          text: [
            "1. Follow-up blood tests for the exposed staff member are done at 6 weeks, 3 months and 6 months after the exposure.",
            "2. The staff health clinic sends a reminder one week before each test and records attendance.",
            "3. During follow-up, the staff member should report any fever, rash or jaundice to the staff health clinic.",
            "4. Counselling is offered at every visit; the staff member can continue normal duties unless the staff health physician advises otherwise.",
          ].join("\n"),
        },
        {
          heading: "8. Prevention",
          text: [
            "1. Never recap, bend or break a used needle; drop it straight into the puncture-proof container at the point of use.",
            "2. Replace the sharps container when it is three-quarters full, and never push sharps down with the hand.",
            "3. Carry sharps in a tray, not in the hand or pocket, and pass sharp instruments in the operating theatre through a neutral zone.",
            "4. All staff with patient contact must complete hepatitis B vaccination and have their antibody level recorded at joining.",
          ].join("\n"),
        },
      ],
    },
  ],
};
