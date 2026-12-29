import type { KnowledgeDoc } from "@/lib/types";

// Synthetic demo document. Brand names are invented. Not a clinical reference.
export const formulary: KnowledgeDoc = {
  id: "formulary",
  title: "Sunrise Hospital Formulary and High-alert Medicines List",
  type: "Formulary",
  source: "pdf",
  owner: "Pharmacy & Therapeutics Committee",
  version: "v6.2",
  updatedAt: "2026-11-18",
  usedBy: ["pharmacy", "doctor", "surgeon", "nurse", "icu", "diagnostics", "dietician", "stores"],
  pages: [
    {
      n: 1,
      sections: [
        {
          heading: "1. Generic-first policy",
          text: [
            "1. All inpatient and outpatient prescriptions are written by generic name; a brand may be added in brackets where the doctor has a clinical reason.",
            "2. The pharmacist may dispense any formulary brand of the same generic, strength and dosage form, and records the brand and batch dispensed.",
            "3. Substitution is not allowed for medicines with a narrow safety margin, such as warfarin, levothyroxine, anti-epileptic medicines and immunosuppressants, without asking the prescriber.",
            "4. A medicine that is not in the formulary needs a non-formulary request signed by the consultant and approved by the Chief Pharmacist.",
          ].join("\n"),
        },
        {
          heading: "2. Brand-to-generic mapping (common medicines)",
          text: [
            "Brand names below are those stocked by the hospital pharmacy.",
            "Glycimet 500 = metformin 500 mg tablet.",
            "Glimera 2 = glimepiride 2 mg tablet.",
            "Lipivance 20 = atorvastatin 20 mg tablet.",
            "Tensolite 5 = amlodipine 5 mg tablet.",
            "Telsafe 40 = telmisartan 40 mg tablet.",
            "Gastropan 40 = pantoprazole 40 mg tablet.",
            "Febrinil 650 = paracetamol 650 mg tablet.",
            "Moxiguard 625 = amoxicillin 500 mg with clavulanic acid 125 mg tablet.",
            "Azinova 500 = azithromycin 500 mg tablet.",
            "Cefrizone 1 g = ceftriaxone 1 g injection.",
            "Clotgard 75 = clopidogrel 75 mg tablet.",
            "Coaguwar 2 = warfarin 2 mg tablet.",
            "Thyrobal 50 = levothyroxine 50 microgram tablet.",
          ].join("\n"),
        },
      ],
    },
    {
      n: 2,
      sections: [
        {
          heading: "3. High-alert medicines list",
          text: [
            "The following are high-alert medicines at Sunrise Hospital.",
            "1. Insulin, all types.",
            "2. Anticoagulants: heparin, enoxaparin and warfarin.",
            "3. Concentrated electrolytes: potassium chloride, sodium chloride above 0.9% and magnesium sulphate injection.",
            "4. Opioids: morphine and fentanyl.",
            "5. Inotropes and vasopressors: noradrenaline, adrenaline and dopamine infusions.",
            "6. Chemotherapy, and neuromuscular blocking agents.",
            "Every dose of a high-alert medicine needs an independent double check by two qualified staff before it is given, as set out in the medication management standards.",
          ].join("\n"),
        },
        {
          heading: "4. Look-alike, sound-alike (LASA) pairs",
          text: [
            "These pairs are stored apart with blue LASA labels and tall-man lettering.",
            "1. glipiZIDE and glimePIRIDE.",
            "2. hydrOXYzine and hydrALAZINE.",
            "3. DOPamine and DOBUTamine.",
            "4. cefTRIAXone and cefOTAXime.",
            "5. Glycimet (metformin) and Glimera (glimepiride).",
            "6. Tensolite (amlodipine) and Telsafe (telmisartan).",
            "7. Potassium chloride ampoules and sodium chloride ampoules of similar size.",
            "The pharmacist reads the name and strength aloud against the prescription before dispensing any medicine on this list. New pairs noticed by staff are reported to the Chief Pharmacist for addition.",
          ].join("\n"),
        },
      ],
    },
    {
      n: 3,
      sections: [
        {
          heading: "5. Key interaction warnings",
          text: [
            "1. Warfarin with NSAIDs such as diclofenac, ibuprofen or aspirin for pain increases the risk of serious bleeding; avoid the combination and use paracetamol for pain.",
            "2. Clarithromycin with atorvastatin or simvastatin raises statin levels and the risk of muscle damage (myopathy); withhold the statin during the course or choose another antibiotic.",
            "3. An ACE inhibitor with a potassium-sparing diuretic such as spironolactone can cause high blood potassium (hyperkalaemia); check potassium and creatinine within 1 week of starting.",
            "4. Two medicines of the same class, for example two NSAIDs, are duplicate therapy and are flagged.",
            "5. Flags are advice for the prescriber, who decides and records the reason.",
          ].join("\n"),
        },
        {
          heading: "6. Metformin, contrast studies and kidney function",
          text: [
            "1. A serum creatinine with estimated kidney function (eGFR), done within the last 7 days for inpatients or 30 days for stable outpatients, is needed before any scan with iodinated contrast.",
            "2. If the eGFR is below 30 ml/min, contrast is given only after the radiologist and the treating consultant have discussed and recorded the decision.",
            "3. Metformin is stopped when the eGFR is below 30 ml/min, and is not restarted until the nephrologist or treating consultant advises.",
            "4. For patients with an eGFR of 30 to 44 ml/min, metformin is withheld on the day of the contrast scan and restarted after 48 hours if kidney function is unchanged.",
          ].join("\n"),
        },
        {
          heading: "7. Renal dose adjustment",
          text: [
            "1. For patients with an eGFR below 60 ml/min, the prescriber checks the formulary dose table before ordering medicines cleared by the kidneys.",
            "2. Medicines that commonly need a lower dose or a longer gap in kidney disease include enoxaparin, vancomycin, meropenem, gentamicin, levofloxacin and gabapentin.",
            "3. For patients on haemodialysis, antibiotics that are removed by dialysis are given after the session on dialysis days.",
            "4. The pharmacist flags any order above the adjusted dose and the nephrology team may be consulted.",
            "5. Avoid NSAIDs in patients with reduced kidney function.",
          ].join("\n"),
        },
      ],
    },
    {
      n: 4,
      sections: [
        {
          heading: "8. Paracetamol: maximum daily dose",
          text: [
            "1. The maximum dose of paracetamol for an adult is 4 g in 24 hours from all sources, with at least 4 hours between doses.",
            "2. For patients with liver disease, long-term alcohol use or body weight below 50 kg, the maximum is 3 g in 24 hours.",
            "3. Check for paracetamol in combination products, such as cold remedies and combined pain tablets, before adding a separate order.",
            "4. Oral and intravenous doses count towards the same daily limit.",
          ].join("\n"),
        },
        {
          heading: "9. Penicillin allergy and cross-reactivity",
          text: [
            "1. A patient with a recorded penicillin allergy must not be given any penicillin, including amoxicillin, amoxicillin-clavulanate, ampicillin and piperacillin-tazobactam.",
            "2. If the reaction was severe, such as anaphylaxis, swelling of the face or throat, or a blistering rash, cephalosporins and carbapenems are also avoided unless an allergy specialist advises otherwise.",
            "3. If the reaction was a mild rash, later-generation cephalosporins may be used with caution after discussion with the consultant.",
            "4. The pharmacist does not dispense against an allergy clash until the prescriber has reviewed it.",
          ].join("\n"),
        },
        {
          heading: "10. Food and medicine interactions for diet planning",
          text: [
            "1. Patients on warfarin should keep their intake of vitamin K rich foods, such as spinach, methi and other green leafy vegetables, steady from week to week rather than stopping them.",
            "2. Patients on an ACE inhibitor or spironolactone, and those with a blood potassium above 5.0 mmol/L, should limit high-potassium foods such as tender coconut water, bananas, oranges and potassium-based salt substitutes.",
            "3. Levothyroxine is taken on an empty stomach, 30 minutes before breakfast, tea, coffee or milk.",
            "4. Iron and calcium supplements are taken at least 2 hours apart from levothyroxine and from certain antibiotics.",
          ].join("\n"),
        },
      ],
    },
  ],
};
