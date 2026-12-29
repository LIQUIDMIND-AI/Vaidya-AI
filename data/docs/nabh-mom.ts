import type { KnowledgeDoc } from "@/lib/types";

// Synthetic demo document written in the style of accreditation standards. Not an official text.
export const nabhMom: KnowledgeDoc = {
  id: "nabh-mom",
  title: "NABH-style Standards: Management of Medication (MOM)",
  type: "NABH",
  source: "pdf",
  owner: "Quality & NABH Cell",
  version: "v2.1",
  updatedAt: "2026-09-15",
  usedBy: ["nurse", "doctor", "pharmacy", "icu", "stores", "leadership"],
  pages: [
    {
      n: 1,
      sections: [
        {
          heading: "MOM 1: Scope and governance",
          text: [
            "This chapter sets the hospital's standards for how medicines are selected, bought, stored, prescribed, dispensed, given and monitored. It follows the structure of NABH-style accreditation standards and is used during internal audits.",
            "The Pharmacy & Therapeutics Committee owns the chapter and meets once every quarter. It approves the hospital formulary, the high-alert list and the look-alike, sound-alike list, and reviews medication errors and adverse drug reactions.",
            "Every clinical department names one nurse and one doctor as medication safety champions.",
          ].join("\n"),
        },
        {
          heading: "MOM 2: Prescribing and legible orders",
          text: [
            "1. Only registered medical practitioners with hospital privileges may prescribe; orders are written in capital letters or entered electronically.",
            "2. Each order states the generic name, strength, dose, route, frequency and duration, and is signed with name, date and time.",
            "3. Error-prone abbreviations are not permitted: write 'units' in full, never 'U', and never use a trailing zero such as 5.0 mg.",
            "4. The patient's allergies and weight are recorded on the first page of the medication chart before any medicine is ordered.",
            "5. The pharmacist reviews each inpatient order for dose, interaction, duplication and allergy before the first dose is dispensed.",
          ].join("\n"),
        },
      ],
    },
    {
      n: 2,
      sections: [
        {
          heading: "MOM 3: High-alert medicines",
          text: [
            "1. High-alert medicines are those that can cause serious harm when used in error; the hospital list is kept in the formulary and displayed in every ward.",
            "2. They are stored in a separate, locked and red-labelled area, and concentrated potassium chloride is not kept as ward stock outside the intensive care units.",
            "3. Two qualified staff independently check the patient, medicine, dose, rate and route before every dose of a high-alert medicine, and both sign the chart.",
            "4. Infusions of high-alert medicines are given only through an infusion pump using the standard concentrations.",
            "5. Insulin doses are written in units in full and are never drawn up in an ordinary syringe.",
          ].join("\n"),
        },
        {
          heading: "MOM 4: Look-alike, sound-alike (LASA) storage",
          text: [
            "1. The pharmacy keeps a list of look-alike, sound-alike pairs and reviews it every 6 months and whenever a new brand is bought.",
            "2. LASA medicines are never stored next to each other; they are kept in separate bins, at least one shelf apart, each with a blue LASA label.",
            "3. Labels on LASA bins use tall-man lettering to show the part of the name that differs.",
            "4. Different strengths of the same medicine are also kept in separate bins.",
            "5. The dispensing pharmacist reads the name and strength aloud against the prescription before handing over a LASA medicine.",
          ].join("\n"),
        },
      ],
    },
    {
      n: 3,
      sections: [
        {
          heading: "MOM 5: Verbal and telephone orders",
          text: [
            "1. Verbal and telephone orders are accepted only in an emergency or when the doctor is scrubbed in a sterile procedure.",
            "2. The nurse writes the order down, reads it back to the doctor word by word, and records 'read back done' with the doctor's name, date and time.",
            "3. The doctor countersigns the verbal order within 24 hours.",
            "4. Verbal orders are not accepted for high-alert medicines, chemotherapy or narcotics, except during resuscitation or another life-threatening emergency.",
            "5. Orders received through personal messaging apps are not valid orders.",
          ].join("\n"),
        },
        {
          heading: "MOM 6: Administration and missed doses",
          text: [
            "1. Before every dose the nurse checks two patient identifiers, name and UHID, against the medication chart; the bed number is not an identifier.",
            "2. The nurse checks the right patient, medicine, dose, route and time, and the allergy status.",
            "3. A dose not given within 60 minutes of the scheduled time is recorded as delayed or omitted with the reason, and the doctor is informed.",
            "4. Every delayed or omitted dose is stated in the shift handover so that the next nurse can act on it.",
            "5. Medicines brought from home are used only after the doctor orders them and the pharmacist identifies them.",
          ].join("\n"),
        },
      ],
    },
    {
      n: 4,
      sections: [
        {
          heading: "MOM 7: Medication error and near-miss reporting",
          text: [
            "1. A medication error is any preventable event in prescribing, dispensing or giving a medicine, whether or not it reaches the patient; a near miss is an error caught before it reaches the patient.",
            "2. All medication errors and near misses are reported on the incident form within 24 hours; the reporting culture is non-punitive.",
            "3. Errors that reach the patient are told to the treating doctor at once, and the patient is monitored as advised.",
            "4. The Pharmacy & Therapeutics Committee analyses the reports every month by stage, medicine and ward and shares the lessons with all departments.",
            "5. Errors causing harm are reviewed by root cause analysis within 7 working days.",
          ].join("\n"),
        },
        {
          heading: "MOM 8: Near-expiry and expired medicines",
          text: [
            "1. Stock is issued on a first-expiry, first-out basis in the pharmacy, the sub-stores and the ward cupboards.",
            "2. Any medicine or consumable with 90 days or less to expiry is moved to a marked near-expiry shelf and listed in the monthly near-expiry report.",
            "3. Near-expiry items are returned to the vendor, moved to a faster-moving store or used first, as decided by the Chief Pharmacist.",
            "4. Expired items are removed on the last working day before expiry, kept in a locked quarantine box, and never left in ward stock.",
            "5. Ward stock is checked for expiry on the first Monday of every month by the ward in-charge and a pharmacist.",
          ].join("\n"),
        },
      ],
    },
  ],
};
