import type { PreparedAnswer } from "@/lib/types";

// Prepared answers for Ask Vaidya (FR-03). Synthetic demo content.
// Every citation quote is a verbatim substring of the cited section in /data/docs,
// so the document viewer can highlight it by string match.

export const answers: PreparedAnswer[] = [
  {
    "id": "ans-doctor-1",
    "cohort": "doctor",
    "question": "What is our antibiotic policy for community-acquired pneumonia?",
    "keywords": [
      "pneumonia",
      "community-acquired",
      "cap",
      "antibiotic",
      "curb-65",
      "empirical"
    ],
    "answer": "Our policy chooses the antibiotic by severity, using the CURB-65 score.\n1. Non-severe (score 0 or 1), treated at home: oral amoxicillin 500 mg to 1 g three times a day for 5 days; doxycycline or azithromycin if a penicillin allergy is recorded.\n2. Moderate (score 2), admitted to the ward: intravenous amoxicillin-clavulanate 1.2 g every 8 hours plus oral azithromycin 500 mg once a day.\n3. Severe (score 3 or more), needing intensive care: intravenous ceftriaxone 2 g once a day plus azithromycin, with ICU consultant review within 12 hours.\nThe first dose must be given within 4 hours of arrival.",
    "citations": [
      {
        "docId": "sop-antibiotic",
        "title": "Antibiotic Policy and Antimicrobial Stewardship",
        "section": "3. Community-acquired pneumonia (CAP): empirical therapy",
        "page": 2,
        "quote": "Moderate CAP admitted to the ward (CURB-65 score 2): intravenous amoxicillin-clavulanate 1.2 g every 8 hours plus oral azithromycin 500 mg once a day."
      },
      {
        "docId": "sop-antibiotic",
        "title": "Antibiotic Policy and Antimicrobial Stewardship",
        "section": "3. Community-acquired pneumonia (CAP): empirical therapy",
        "page": 2,
        "quote": "The first antibiotic dose must be given within 4 hours of arrival at the hospital."
      },
      {
        "docId": "sop-antibiotic",
        "title": "Antibiotic Policy and Antimicrobial Stewardship",
        "section": "3.1 CAP: severity assessment and site of care",
        "page": 2,
        "quote": "A score of 0 or 1 usually allows treatment at home, a score of 2 needs admission to the ward, and a score of 3 or more needs urgent senior review for intensive care."
      }
    ],
    "scope": [
      "SOP"
    ]
  },
  {
    "id": "ans-doctor-2",
    "cohort": "doctor",
    "question": "Which tests does the insurer need for a cataract pre-auth?",
    "keywords": [
      "cataract",
      "pre-auth",
      "preauth",
      "insurer",
      "a-scan",
      "lens",
      "iol",
      "tests"
    ],
    "answer": "For Orbit Health Insurance, a cataract pre-authorisation request needs three clinical records.\n1. The A-scan biometry report.\n2. The visual acuity record for both eyes.\n3. The slit-lamp findings with the grade of cataract.\nThe form must also state which eye will be operated and the type of intraocular lens planned. The lens sticker with power and serial number goes with the final bill. The lens cost is payable up to ₹24,000 per eye; if the patient chooses a multifocal or other premium lens, the patient pays the difference. Both eyes are not approved on the same request.",
    "citations": [
      {
        "docId": "pol-orbit",
        "title": "Orbit Health Insurance: Cashless Policy Wording and Pre-authorisation Rules",
        "section": "4.3 Cataract surgery",
        "page": 3,
        "quote": "The request for cataract surgery must include the A-scan biometry report, the visual acuity record for both eyes, and the slit-lamp findings with the grade of cataract."
      },
      {
        "docId": "pol-orbit",
        "title": "Orbit Health Insurance: Cashless Policy Wording and Pre-authorisation Rules",
        "section": "4.3 Cataract surgery",
        "page": 3,
        "quote": "The lens cost is payable up to a cap of ₹24,000 per eye; if the member chooses a multifocal or other premium lens, the difference is paid by the member."
      }
    ],
    "scope": [
      "InsurerPolicy"
    ]
  },
  {
    "id": "ans-doctor-3",
    "cohort": "doctor",
    "question": "What must a discharge summary contain?",
    "keywords": [
      "discharge summary",
      "summary",
      "contain",
      "contents",
      "discharge",
      "include"
    ],
    "answer": "Every discharge summary must have six things.\n1. Patient identifiers, admission and discharge dates, and the treating consultant.\n2. Final diagnosis, reason for admission, key findings and procedures with dates.\n3. All known allergies, drug and food; if none, it says 'No known allergies'.\n4. Medicines on discharge with generic name, dose, timing and days, and the medicines stopped.\n5. The follow-up plan with date, clinic, doctor and tests to bring.\n6. Warning signs and the emergency number.\nA draft is not valid until the treating consultant signs it, and the consultant signs within 2 hours of the discharge decision.",
    "citations": [
      {
        "docId": "sop-discharge",
        "title": "Discharge Process and Discharge Summary",
        "section": "3. Contents of the discharge summary",
        "page": 2,
        "quote": "All known allergies, drug and food, copied from the admission record; if there are none, the summary states 'No known allergies'."
      },
      {
        "docId": "sop-discharge",
        "title": "Discharge Process and Discharge Summary",
        "section": "3. Contents of the discharge summary",
        "page": 2,
        "quote": "The medicines on discharge with generic name, dose, timing and number of days, and the medicines that were stopped."
      },
      {
        "docId": "sop-discharge",
        "title": "Discharge Process and Discharge Summary",
        "section": "4. Signing timeline",
        "page": 2,
        "quote": "The consultant signs within 2 hours of the discharge decision; the ward in-charge escalates to the head of department if 2 hours have passed."
      }
    ],
    "scope": [
      "SOP"
    ]
  },
  {
    "id": "ans-doctor-4",
    "cohort": "doctor",
    "question": "Which antibiotics need approval before I prescribe them?",
    "keywords": [
      "restricted",
      "approval",
      "antibiotics",
      "meropenem",
      "colistin",
      "prescribe"
    ],
    "answer": "The restricted list is meropenem, imipenem, colistin, polymyxin B, tigecycline, linezolid, vancomycin, teicoplanin, and the antifungals caspofungin and liposomal amphotericin B.\n1. In an emergency you may start one of these, but approval from the clinical microbiologist or the stewardship consultant is needed within 24 hours of the first dose.\n2. The pharmacy dispenses only 24 hours of supply until the approval code is in the order.\n3. Every restricted antibiotic is reviewed at 72 hours with the culture report, and the decision to continue, narrow or stop is written in the case sheet.",
    "citations": [
      {
        "docId": "sop-antibiotic",
        "title": "Antibiotic Policy and Antimicrobial Stewardship",
        "section": "5. Restricted antibiotics requiring approval",
        "page": 4,
        "quote": "The restricted list is: meropenem, imipenem, colistin, polymyxin B, tigecycline, linezolid, vancomycin, teicoplanin, and the antifungals caspofungin and liposomal amphotericin B."
      },
      {
        "docId": "sop-antibiotic",
        "title": "Antibiotic Policy and Antimicrobial Stewardship",
        "section": "5. Restricted antibiotics requiring approval",
        "page": 4,
        "quote": "A restricted antibiotic may be started in an emergency, but approval from the clinical microbiologist or the stewardship consultant must be obtained within 24 hours of the first dose."
      }
    ],
    "scope": [
      "SOP"
    ]
  },
  {
    "id": "ans-surgeon-1",
    "cohort": "surgeon",
    "question": "When should surgical antibiotic prophylaxis be given?",
    "keywords": [
      "prophylaxis",
      "surgical",
      "incision",
      "cefazolin",
      "before surgery",
      "antibiotic"
    ],
    "answer": "Give the prophylactic antibiotic within 60 minutes before the skin incision. The anaesthetist records the time on the surgical safety checklist.\n1. If vancomycin is used, start the infusion 120 minutes before the incision.\n2. Repeat the dose if surgery lasts longer than 4 hours or blood loss is more than 1,500 ml.\n3. Cefazolin 2 g intravenously is the first choice for clean and clean-contaminated surgery, including joint replacement.\n4. Stop prophylaxis within 24 hours after surgery. A drain or catheter still in place is not a reason to continue.",
    "citations": [
      {
        "docId": "sop-antibiotic",
        "title": "Antibiotic Policy and Antimicrobial Stewardship",
        "section": "4. Surgical antibiotic prophylaxis",
        "page": 3,
        "quote": "Give the prophylactic antibiotic within 60 minutes before the skin incision; the anaesthetist records the time of the dose on the surgical safety checklist."
      },
      {
        "docId": "sop-antibiotic",
        "title": "Antibiotic Policy and Antimicrobial Stewardship",
        "section": "4.1 Prophylaxis: choice of agent and duration",
        "page": 3,
        "quote": "Stop prophylactic antibiotics within 24 hours after surgery; continuing them because a drain or catheter is still in place is not permitted."
      }
    ],
    "scope": [
      "SOP"
    ]
  },
  {
    "id": "ans-surgeon-2",
    "cohort": "surgeon",
    "question": "What does Orbit need for a joint replacement pre-auth?",
    "keywords": [
      "joint replacement",
      "orbit",
      "knee",
      "hip",
      "pre-auth",
      "x-rays",
      "replacement"
    ],
    "answer": "For a knee or hip replacement, Orbit Health Insurance asks for the following.\n1. Weight-bearing X-rays of the joint taken within the last 6 months.\n2. Your note on failed conservative treatment.\n3. The joint, the side, and whether the surgery is primary or revision, stated on the form.\n4. With the final bill: the implant invoice and the implant sticker showing the batch number. The batch number on the sticker must match the operation note.\nThe implant cost is payable up to the cap in section 7.1. Both knees in one sitting need a separate justification from the surgeon.",
    "citations": [
      {
        "docId": "pol-orbit",
        "title": "Orbit Health Insurance: Cashless Policy Wording and Pre-authorisation Rules",
        "section": "4.4 Joint replacement",
        "page": 3,
        "quote": "The request for a knee or hip replacement must include weight-bearing X-rays of the joint taken within the last 6 months and the orthopaedic surgeon's note on failed conservative treatment."
      },
      {
        "docId": "pol-orbit",
        "title": "Orbit Health Insurance: Cashless Policy Wording and Pre-authorisation Rules",
        "section": "4.4 Joint replacement",
        "page": 3,
        "quote": "The final bill must carry the implant invoice and the implant sticker showing the batch number; the batch number on the sticker must match the operation note."
      }
    ],
    "scope": [
      "InsurerPolicy"
    ]
  },
  {
    "id": "ans-surgeon-3",
    "cohort": "surgeon",
    "question": "What is the PM-JAY package rate for a total knee replacement?",
    "keywords": [
      "pm-jay",
      "pmjay",
      "knee replacement",
      "package rate",
      "total knee",
      "or-012"
    ],
    "answer": "In the PM-JAY-style package extract, the demo code is OR-012 Total knee replacement (unilateral), at ₹80,000 including the implant. X-rays before and after surgery and the implant sticker are needed. Planned joint replacement packages always need pre-authorisation before the procedure.\nRates and codes in this extract are demo values and must be checked on the scheme's transaction system before a request is raised.",
    "citations": [
      {
        "docId": "pmjay-packages",
        "title": "PM-JAY-style Health Benefit Packages (extract)",
        "section": "5. Surgical and cardiac packages (extract)",
        "page": 2,
        "quote": "OR-012 Total knee replacement (unilateral): ₹80,000 including the implant; X-rays before and after surgery and the implant sticker are needed."
      },
      {
        "docId": "pmjay-packages",
        "title": "PM-JAY-style Health Benefit Packages (extract)",
        "section": "5. Surgical and cardiac packages (extract)",
        "page": 2,
        "quote": "Planned joint replacement and cardiac packages always need pre-authorisation before the procedure, with the mandatory reports attached to the request."
      },
      {
        "docId": "pmjay-packages",
        "title": "PM-JAY-style Health Benefit Packages (extract)",
        "section": "9. Guidance note for hospital staff",
        "page": 4,
        "quote": "Rates and codes here are demo values and must be checked on the scheme's transaction system before a request is raised."
      }
    ],
    "scope": [
      "PackageList"
    ]
  },
  {
    "id": "ans-surgeon-4",
    "cohort": "surgeon",
    "question": "How should sharps be handled in the operating theatre?",
    "keywords": [
      "sharps",
      "operating theatre",
      "neutral zone",
      "needles",
      "blades",
      "handled",
      "theatre"
    ],
    "answer": "The infection control standard sets five rules.\n1. The person who uses a sharp disposes of it at once in the puncture-proof container at the point of use.\n2. Needles are never recapped, bent or removed from the syringe by hand.\n3. In the operating theatre, sharp instruments are passed in a tray through a neutral zone, not hand to hand, and the scrub nurse counts needles and blades before closure.\n4. Sharps containers are sealed and replaced when three-quarters full.\n5. Any sharps injury is managed under the needle-stick injury protocol.",
    "citations": [
      {
        "docId": "nabh-hic",
        "title": "NABH-style Standards: Hospital Infection Control (HIC)",
        "section": "HIC 4: Sharps handling",
        "page": 2,
        "quote": "In the operating theatre, sharp instruments are passed in a tray through a neutral zone, not from hand to hand, and the scrub nurse counts needles and blades before closure."
      },
      {
        "docId": "nabh-hic",
        "title": "NABH-style Standards: Hospital Infection Control (HIC)",
        "section": "HIC 4: Sharps handling",
        "page": 2,
        "quote": "The person who uses a sharp is responsible for disposing of it at once in the puncture-proof container at the point of use."
      }
    ],
    "scope": [
      "NABH"
    ]
  },
  {
    "id": "ans-nurse-1",
    "cohort": "nurse",
    "question": "What is our protocol for a needle-stick injury?",
    "keywords": [
      "needle-stick",
      "needle stick",
      "needlestick",
      "sharps injury",
      "prick",
      "injury",
      "post-exposure",
      "pep"
    ],
    "answer": "Treat it as an emergency and follow these steps.\n1. Wash the wound at once with soap and running water for at least 5 minutes. Do not squeeze, suck or scrub it.\n2. Report to the casualty medical officer in the emergency room within 1 hour, day or night, and tell your shift in-charge.\n3. The source patient, if known, is tested for HIV, hepatitis B and hepatitis C after consent, and you give a baseline sample.\n4. If PEP is advised, take the first dose as early as possible, ideally within 2 hours and not later than 72 hours.\n5. Fill the incident form (IC-07) within 24 hours.\n6. Follow-up blood tests are at 6 weeks, 3 months and 6 months.",
    "citations": [
      {
        "docId": "sop-needlestick",
        "title": "Needle-stick Injury and Post-exposure Protocol",
        "section": "2. Immediate first aid",
        "page": 1,
        "quote": "Wash the wound at once with soap and running water for at least 5 minutes; do not squeeze, suck or scrub the wound."
      },
      {
        "docId": "sop-needlestick",
        "title": "Needle-stick Injury and Post-exposure Protocol",
        "section": "3. Reporting within 1 hour",
        "page": 2,
        "quote": "Report to the casualty medical officer in the emergency room within 1 hour of the injury, at any time of day or night."
      },
      {
        "docId": "sop-needlestick",
        "title": "Needle-stick Injury and Post-exposure Protocol",
        "section": "5. Post-exposure prophylaxis (PEP)",
        "page": 2,
        "quote": "When PEP for HIV is advised, the first dose should be taken as early as possible, ideally within 2 hours of the exposure, and not later than 72 hours."
      }
    ],
    "scope": [
      "SOP"
    ]
  },
  {
    "id": "ans-nurse-2",
    "cohort": "nurse",
    "question": "How often should I score a patient for fall risk?",
    "keywords": [
      "fall risk",
      "fall",
      "score",
      "falls",
      "how often",
      "yellow band"
    ],
    "answer": "Score every adult patient within 2 hours of admission to the ward, and then once in every shift. Record it in the nursing chart.\nRepeat the score also after any fall, after surgery or sedation, on transfer between units, and whenever the patient's condition changes.\nA score of 45 or above is high risk. For these patients: yellow wrist band and bedside sign, both bed rails up, bed at lowest height, no walking to the toilet alone, and hourly rounds. You may place a patient in a higher category than the score suggests, but never a lower one.",
    "citations": [
      {
        "docId": "sop-falls",
        "title": "Fall Risk Assessment and Prevention",
        "section": "2. Risk scoring: when and how",
        "page": 1,
        "quote": "The admitting nurse scores every adult patient with the hospital fall risk scale within 2 hours of admission to the ward."
      },
      {
        "docId": "sop-falls",
        "title": "Fall Risk Assessment and Prevention",
        "section": "3. Risk categories",
        "page": 2,
        "quote": "A score of 45 or above is high risk: all the precautions in section 4 apply and the category is stated at every handover."
      },
      {
        "docId": "sop-falls",
        "title": "Fall Risk Assessment and Prevention",
        "section": "4. Precautions for high-risk patients",
        "page": 2,
        "quote": "Keep both bed rails up at all times and the bed wheels locked; keep the bed at its lowest height."
      }
    ],
    "scope": [
      "SOP"
    ]
  },
  {
    "id": "ans-nurse-3",
    "cohort": "nurse",
    "question": "What checks are needed before giving a high-alert medicine?",
    "keywords": [
      "high-alert",
      "high alert",
      "double check",
      "insulin",
      "potassium chloride",
      "checks"
    ],
    "answer": "High-alert medicines can cause serious harm if used in error, so the standard asks for extra steps.\n1. Two qualified staff independently check the patient, medicine, dose, rate and route before every dose, and both sign the chart.\n2. Infusions are given only through an infusion pump using the standard concentrations.\n3. Insulin doses are written in units in full and never drawn up in an ordinary syringe.\n4. Concentrated potassium chloride is not kept as ward stock outside the intensive care units.\nThe hospital list includes insulin, heparin, enoxaparin, warfarin, concentrated electrolytes, opioids and vasopressor infusions.",
    "citations": [
      {
        "docId": "nabh-mom",
        "title": "NABH-style Standards: Management of Medication (MOM)",
        "section": "MOM 3: High-alert medicines",
        "page": 2,
        "quote": "Two qualified staff independently check the patient, medicine, dose, rate and route before every dose of a high-alert medicine, and both sign the chart."
      },
      {
        "docId": "formulary",
        "title": "Sunrise Hospital Formulary and High-alert Medicines List",
        "section": "3. High-alert medicines list",
        "page": 2,
        "quote": "Every dose of a high-alert medicine needs an independent double check by two qualified staff before it is given, as set out in the medication management standards."
      }
    ],
    "scope": [
      "NABH",
      "Formulary"
    ]
  },
  {
    "id": "ans-nurse-4",
    "cohort": "nurse",
    "question": "Can I take a verbal order from a doctor over the phone?",
    "keywords": [
      "verbal order",
      "verbal",
      "telephone",
      "phone",
      "read back",
      "order"
    ],
    "answer": "Only in limited situations.\n1. Verbal and telephone orders are accepted only in an emergency, or when the doctor is scrubbed in a sterile procedure.\n2. Write the order down, read it back to the doctor word by word, and record 'read back done' with the doctor's name, date and time.\n3. The doctor countersigns within 24 hours.\n4. Verbal orders are not accepted for high-alert medicines, chemotherapy or narcotics, except during resuscitation or another life-threatening emergency.\n5. Orders sent through personal messaging apps are not valid orders.",
    "citations": [
      {
        "docId": "nabh-mom",
        "title": "NABH-style Standards: Management of Medication (MOM)",
        "section": "MOM 5: Verbal and telephone orders",
        "page": 3,
        "quote": "The nurse writes the order down, reads it back to the doctor word by word, and records 'read back done' with the doctor's name, date and time."
      },
      {
        "docId": "nabh-mom",
        "title": "NABH-style Standards: Management of Medication (MOM)",
        "section": "MOM 5: Verbal and telephone orders",
        "page": 3,
        "quote": "Verbal orders are not accepted for high-alert medicines, chemotherapy or narcotics, except during resuscitation or another life-threatening emergency."
      }
    ],
    "scope": [
      "NABH"
    ]
  },
  {
    "id": "ans-frontdesk-1",
    "cohort": "frontdesk",
    "question": "Which documents do I collect for a cashless admission?",
    "keywords": [
      "documents",
      "cashless admission",
      "identity",
      "e-card",
      "collect",
      "photo id",
      "abha"
    ],
    "answer": "For an Orbit Health Insurance cashless request, collect two documents every time.\n1. A government photo identity card of the patient.\n2. The Orbit policy copy or e-card.\nThe name, age and policy number on the form must match the e-card exactly; the portal rejects a request with a wrong policy number. The ABHA number is optional and its absence is not a reason for a query. For a dependant, proof of relationship is needed only if the dependant is not listed on the e-card. For employer group policies, also enter the employee ID.",
    "citations": [
      {
        "docId": "pol-orbit",
        "title": "Orbit Health Insurance: Cashless Policy Wording and Pre-authorisation Rules",
        "section": "3.2 Identity and policy documents",
        "page": 2,
        "quote": "A government photo identity card of the patient and the Orbit policy copy or e-card must be attached to every request."
      },
      {
        "docId": "pol-orbit",
        "title": "Orbit Health Insurance: Cashless Policy Wording and Pre-authorisation Rules",
        "section": "3.2 Identity and policy documents",
        "page": 2,
        "quote": "The name, age and policy number on the form must match the e-card exactly; a request with a wrong policy number is rejected by the portal."
      }
    ],
    "scope": [
      "InsurerPolicy"
    ]
  },
  {
    "id": "ans-frontdesk-2",
    "cohort": "frontdesk",
    "question": "Which documents does a PM-JAY patient need at registration?",
    "keywords": [
      "pm-jay",
      "pmjay",
      "registration",
      "family card",
      "ration card",
      "documents",
      "scheme"
    ],
    "answer": "A PM-JAY patient needs three documents at registration.\n1. The scheme family card or beneficiary card, or the beneficiary ID if the card has not been issued.\n2. A government photo identity card, with identity confirmed at the scheme help desk.\n3. The ration card or family ID, to confirm the patient belongs to the listed family.\nTreatment under the scheme is cashless. Do not collect any deposit, advance or other payment for a covered package. In an emergency, treatment starts at once and documents are completed within the time the scheme allows.",
    "citations": [
      {
        "docId": "pmjay-packages",
        "title": "PM-JAY-style Health Benefit Packages (extract)",
        "section": "2. Documents needed at registration",
        "page": 1,
        "quote": "The scheme family card or beneficiary card, or the beneficiary ID if the card has not been issued."
      },
      {
        "docId": "pmjay-packages",
        "title": "PM-JAY-style Health Benefit Packages (extract)",
        "section": "2. Documents needed at registration",
        "page": 1,
        "quote": "Treatment under the scheme is cashless: the hospital must not collect any deposit, advance or other payment from the beneficiary for a covered package."
      }
    ],
    "scope": [
      "PackageList"
    ]
  },
  {
    "id": "ans-frontdesk-3",
    "cohort": "frontdesk",
    "question": "How much room rent will Orbit pay per day?",
    "keywords": [
      "room rent",
      "room",
      "rent",
      "orbit",
      "per day",
      "eligible",
      "sum insured"
    ],
    "answer": "Orbit pays room rent up to 1% of the sum insured per day for a normal room, and 2% of the sum insured per day for intensive care. For example, with a sum insured of ₹3,00,000 the normal room limit is ₹3,000 per day.\nIf the patient chooses a room above the eligible rent, the other charges linked to room category are reduced in the same proportion. It helps to explain this to the family before the room is chosen.",
    "citations": [
      {
        "docId": "pol-orbit",
        "title": "Orbit Health Insurance: Cashless Policy Wording and Pre-authorisation Rules",
        "section": "5.1 Cost estimate",
        "page": 4,
        "quote": "Room rent is payable up to 1% of the sum insured per day for a normal room and 2% of the sum insured per day for intensive care."
      },
      {
        "docId": "pol-orbit",
        "title": "Orbit Health Insurance: Cashless Policy Wording and Pre-authorisation Rules",
        "section": "5.1 Cost estimate",
        "page": 4,
        "quote": "If the member chooses a room above the eligible rent, the other charges linked to room category are reduced in the same proportion."
      }
    ],
    "scope": [
      "InsurerPolicy"
    ]
  },
  {
    "id": "ans-frontdesk-4",
    "cohort": "frontdesk",
    "question": "How long does the insurer take to approve a cashless request?",
    "keywords": [
      "how long",
      "approve",
      "cashless request",
      "1 hour",
      "insurer take",
      "timeline"
    ],
    "answer": "The regulator's directions set two time limits.\n1. Pre-authorisation: the insurer or TPA must decide within 1 hour of receiving the complete request.\n2. Final discharge: the final authorisation must come within 3 hours of receiving the discharge request with the final bill.\nThe 1 hour starts only when the request is complete, so a missing document delays the patient and not the insurer. In an emergency, the hospital starts treatment and does not wait for the decision.",
    "citations": [
      {
        "docId": "circ-cashless",
        "title": "Regulator Circular: Cashless Claim Timelines and Standard Forms (summary)",
        "section": "2. Pre-authorisation decision within 1 hour",
        "page": 1,
        "quote": "The insurer or TPA must decide on a cashless pre-authorisation request within 1 hour of receiving the complete request."
      },
      {
        "docId": "circ-cashless",
        "title": "Regulator Circular: Cashless Claim Timelines and Standard Forms (summary)",
        "section": "2. Pre-authorisation decision within 1 hour",
        "page": 1,
        "quote": "The 1 hour is counted from the time the complete request is received, so a missing document delays the patient and not the insurer."
      }
    ],
    "scope": [
      "Circular"
    ]
  },
  {
    "id": "ans-caseworker-1",
    "cohort": "caseworker",
    "question": "Who is eligible for PM-JAY and how much cover does a family get?",
    "keywords": [
      "pm-jay",
      "pmjay",
      "eligible",
      "eligibility",
      "cover",
      "family",
      "ayushman"
    ],
    "answer": "Cover is given to families listed in the scheme's beneficiary database, which is based on deprivation and occupation criteria, and to other groups added by notification.\n1. The cover is ₹5,00,000 per family per year, shared by all members. It is not a separate amount for each person.\n2. There is no limit on family size or age.\n3. Conditions the patient already had are covered from the first day.\nEligibility is confirmed only by the scheme's own verification at the hospital help desk. Please tell families that what Vaidya shows is for guidance and the final decision is made by the scheme authority.",
    "citations": [
      {
        "docId": "pmjay-packages",
        "title": "PM-JAY-style Health Benefit Packages (extract)",
        "section": "1. Who is eligible",
        "page": 1,
        "quote": "The cover is ₹5,00,000 per family per year, shared by all members of the family; it is not a separate amount for each person."
      },
      {
        "docId": "pmjay-packages",
        "title": "PM-JAY-style Health Benefit Packages (extract)",
        "section": "1. Who is eligible",
        "page": 1,
        "quote": "Eligibility is confirmed only by the scheme's own verification at the hospital help desk; this page is for guidance."
      }
    ],
    "scope": [
      "PackageList"
    ]
  },
  {
    "id": "ans-caseworker-2",
    "cohort": "caseworker",
    "question": "What are the steps for final cashless approval at discharge?",
    "keywords": [
      "final approval",
      "cashless approval",
      "discharge",
      "steps",
      "final bill",
      "authorisation letter"
    ],
    "answer": "The discharge SOP sets five steps.\n1. Billing closes the interim bill within 30 minutes of the discharge decision.\n2. The TPA Desk sends the final bill, signed discharge summary and all reports to the insurer or TPA within 1 hour of the decision.\n3. Any insurer query is answered the same day with the treating doctor's input.\n4. The patient is released only after the final authorisation letter is received and any non-payable amount has been explained to the family and collected.\n5. If approval is delayed beyond the insurer's stated time, the TPA Desk escalates and informs the care coordinator.",
    "citations": [
      {
        "docId": "sop-discharge",
        "title": "Discharge Process and Discharge Summary",
        "section": "6. Cashless final approval steps",
        "page": 3,
        "quote": "The TPA Desk sends the final bill, the signed discharge summary and all investigation reports to the insurer or TPA within 1 hour of the discharge decision."
      },
      {
        "docId": "sop-discharge",
        "title": "Discharge Process and Discharge Summary",
        "section": "6. Cashless final approval steps",
        "page": 3,
        "quote": "A cashless patient is released only after the final authorisation letter is received and any non-payable amount has been explained to the family and collected."
      }
    ],
    "scope": [
      "SOP"
    ]
  },
  {
    "id": "ans-caseworker-3",
    "cohort": "caseworker",
    "question": "What does the state scheme cover for general ration card holders?",
    "keywords": [
      "state scheme",
      "arogya karnataka",
      "ration card",
      "general household",
      "priority",
      "scheme cover"
    ],
    "answer": "Under the Arogya Karnataka-style state scheme shown in the demo, cover depends on the type of household.\n1. Priority households, identified by the priority ration card, get cashless treatment up to ₹5,00,000 per family per year.\n2. General households, who hold other ration cards, get 30% of the package rate from the scheme, up to ₹1,50,000 per family per year, and pay the balance themselves.\nPlanned complex procedures need a referral from a government hospital; listed emergencies do not. The patient registers once at the hospital help desk with the ration card and an identity card.",
    "citations": [
      {
        "docId": "pmjay-packages",
        "title": "PM-JAY-style Health Benefit Packages (extract)",
        "section": "8. Arogya Karnataka-style state scheme",
        "page": 4,
        "quote": "General households, who hold other ration cards, receive 30% of the package rate from the scheme, up to ₹1,50,000 per family per year, and pay the balance themselves."
      },
      {
        "docId": "pmjay-packages",
        "title": "PM-JAY-style Health Benefit Packages (extract)",
        "section": "8. Arogya Karnataka-style state scheme",
        "page": 4,
        "quote": "Priority households, identified by the priority ration card, receive cashless treatment up to ₹5,00,000 per family per year."
      }
    ],
    "scope": [
      "PackageList"
    ]
  },
  {
    "id": "ans-caseworker-4",
    "cohort": "caseworker",
    "question": "When should I make the follow-up call after discharge?",
    "keywords": [
      "follow-up call",
      "follow up call",
      "after discharge",
      "48 hours",
      "call",
      "follow-up"
    ],
    "answer": "Call or message every discharged inpatient within 48 hours of discharge.\n1. Check that medicines were obtained and understood.\n2. Ask about the warning signs listed in the summary.\n3. Confirm the follow-up date.\nAny warning sign reported on the call goes to the treating doctor the same day as a task. Patients after joint replacement, heart procedures or a stroke get a second call on day 7.",
    "citations": [
      {
        "docId": "sop-discharge",
        "title": "Discharge Process and Discharge Summary",
        "section": "9. Post-discharge follow-up call",
        "page": 4,
        "quote": "The care coordinator makes a follow-up call or sends a message to every discharged inpatient within 48 hours of discharge."
      },
      {
        "docId": "sop-discharge",
        "title": "Discharge Process and Discharge Summary",
        "section": "9. Post-discharge follow-up call",
        "page": 4,
        "quote": "Patients after joint replacement, heart procedures or a stroke receive a second call on day 7."
      }
    ],
    "scope": [
      "SOP"
    ]
  },
  {
    "id": "ans-insurance-1",
    "cohort": "insurance",
    "question": "Which report is mandatory for a diabetes-related admission under Orbit?",
    "keywords": [
      "diabetes",
      "hba1c",
      "diabetic",
      "mandatory",
      "report",
      "orbit"
    ],
    "answer": "For any admission where diabetes or a complication of diabetes is the main or a contributing diagnosis, Orbit requires an HbA1c report dated within the last 90 days.\nAlso enter on the form:\n1. Blood glucose values on admission and the current diabetes medicines.\n2. The year diabetes was first diagnosed, because the pre-existing disease waiting period may apply.\n3. For diabetic foot admissions, a wound photograph and the vascular or X-ray report.\nRequests without the supporting reports are queried.",
    "citations": [
      {
        "docId": "pol-orbit",
        "title": "Orbit Health Insurance: Cashless Policy Wording and Pre-authorisation Rules",
        "section": "4.2 Diabetes-related admissions",
        "page": 3,
        "quote": "For any admission where diabetes or a complication of diabetes is the main or a contributing diagnosis, an HbA1c report dated within the last 90 days must be attached."
      },
      {
        "docId": "pol-orbit",
        "title": "Orbit Health Insurance: Cashless Policy Wording and Pre-authorisation Rules",
        "section": "4.2 Diabetes-related admissions",
        "page": 3,
        "quote": "The year in which diabetes was first diagnosed must be stated, because the pre-existing disease waiting period may apply."
      }
    ],
    "scope": [
      "InsurerPolicy"
    ]
  },
  {
    "id": "ans-insurance-2",
    "cohort": "insurance",
    "question": "How quickly must we reply to an insurer query?",
    "keywords": [
      "query",
      "reply",
      "respond",
      "6 hours",
      "how quickly",
      "insurer query"
    ],
    "answer": "For Orbit Health Insurance, the hospital must reply to a query with the documents asked for within 6 hours. If no reply is received in 24 hours, the request is closed and has to be raised again.\nSend all replies through the provider portal against the same claim number, not as a new request.\nOn Orbit's side, the decision on a complete pre-authorisation request comes within 1 hour, and the final discharge authorisation within 3 hours of receiving the final bill and discharge summary.",
    "citations": [
      {
        "docId": "pol-orbit",
        "title": "Orbit Health Insurance: Cashless Policy Wording and Pre-authorisation Rules",
        "section": "6.1 Query response time",
        "page": 4,
        "quote": "When Orbit raises a query, the hospital must reply with the documents asked for within 6 hours; the request is closed if no reply is received in 24 hours and has to be raised again."
      },
      {
        "docId": "pol-orbit",
        "title": "Orbit Health Insurance: Cashless Policy Wording and Pre-authorisation Rules",
        "section": "6.1 Query response time",
        "page": 4,
        "quote": "Orbit will give its decision on a complete pre-authorisation request within 1 hour of receiving it."
      }
    ],
    "scope": [
      "InsurerPolicy"
    ]
  },
  {
    "id": "ans-insurance-3",
    "cohort": "insurance",
    "question": "What are the most common reasons for claim deductions?",
    "keywords": [
      "deduction",
      "deductions",
      "reasons",
      "unbundling",
      "non-payable",
      "common"
    ],
    "answer": "ClearPath TPA lists five reasons behind most deductions.\n1. Unbundling: items that are part of an agreed package, such as operating theatre charges, routine consumables or the surgeon's fee, billed again as separate lines.\n2. Non-payable items billed to the insurer.\n3. Room rent above the member's eligibility, with the linked proportionate deduction.\n4. Missing documents, such as an investigation report, the implant sticker or the signed discharge summary.\n5. Coding mismatch, where the diagnosis or procedure code on the bill does not agree with the discharge summary.\nAll five are within the hospital's control.",
    "citations": [
      {
        "docId": "pol-clearpath",
        "title": "ClearPath TPA: Claim Submission Guidelines for Network Hospitals",
        "section": "6. Common deduction reasons",
        "page": 3,
        "quote": "Unbundling: items that are part of an agreed package, such as operating theatre charges, routine consumables or the surgeon's fee, are billed again as separate lines."
      },
      {
        "docId": "pol-clearpath",
        "title": "ClearPath TPA: Claim Submission Guidelines for Network Hospitals",
        "section": "6. Common deduction reasons",
        "page": 3,
        "quote": "Coding mismatch, where the diagnosis or procedure code on the bill does not agree with the discharge summary."
      }
    ],
    "scope": [
      "InsurerPolicy"
    ]
  },
  {
    "id": "ans-insurance-4",
    "cohort": "insurance",
    "question": "How do we appeal a deduction with ClearPath?",
    "keywords": [
      "appeal",
      "clearpath",
      "reconsideration",
      "15 days",
      "dispute",
      "deduction"
    ],
    "answer": "You can appeal within 15 days of the date of the settlement or denial letter.\nThe appeal must give four things.\n1. The claim number.\n2. The deduction being disputed.\n3. The reason it is disputed.\n4. Supporting evidence, such as the missing report, the tariff page or the treating doctor's clarification.\nClearPath replies within 15 working days. Appeals received after 15 days, or without evidence, are not taken up. Only one appeal is allowed per claim; a further dispute goes to the insurer's grievance officer.",
    "citations": [
      {
        "docId": "pol-clearpath",
        "title": "ClearPath TPA: Claim Submission Guidelines for Network Hospitals",
        "section": "8. Appeals and reconsideration",
        "page": 4,
        "quote": "A hospital that disagrees with a deduction or denial may appeal within 15 days of the date of the settlement or denial letter."
      },
      {
        "docId": "pol-clearpath",
        "title": "ClearPath TPA: Claim Submission Guidelines for Network Hospitals",
        "section": "8. Appeals and reconsideration",
        "page": 4,
        "quote": "The appeal must give the claim number, the deduction being disputed, the reason it is disputed, and the supporting evidence such as the missing report, the tariff page or the treating doctor's clarification."
      }
    ],
    "scope": [
      "InsurerPolicy"
    ]
  },
  {
    "id": "ans-pharmacy-1",
    "cohort": "pharmacy",
    "question": "Can warfarin be given with a painkiller like diclofenac?",
    "keywords": [
      "warfarin",
      "diclofenac",
      "nsaid",
      "nsaids",
      "painkiller",
      "bleeding",
      "ibuprofen"
    ],
    "answer": "The formulary flags this combination. Warfarin with NSAIDs such as diclofenac, ibuprofen or aspirin for pain increases the risk of serious bleeding. The advice is to avoid the combination and use paracetamol for pain.\nThe adult maximum for paracetamol is 4 g in 24 hours from all sources, or 3 g for patients with liver disease, long-term alcohol use or weight below 50 kg.\nThe flag is advice for the prescriber, who decides and records the reason. Please raise it with the prescriber before dispensing.",
    "citations": [
      {
        "docId": "formulary",
        "title": "Sunrise Hospital Formulary and High-alert Medicines List",
        "section": "5. Key interaction warnings",
        "page": 3,
        "quote": "Warfarin with NSAIDs such as diclofenac, ibuprofen or aspirin for pain increases the risk of serious bleeding; avoid the combination and use paracetamol for pain."
      },
      {
        "docId": "formulary",
        "title": "Sunrise Hospital Formulary and High-alert Medicines List",
        "section": "8. Paracetamol: maximum daily dose",
        "page": 4,
        "quote": "The maximum dose of paracetamol for an adult is 4 g in 24 hours from all sources, with at least 4 hours between doses."
      }
    ],
    "scope": [
      "Formulary"
    ]
  },
  {
    "id": "ans-pharmacy-2",
    "cohort": "pharmacy",
    "question": "How should look-alike, sound-alike medicines be stored?",
    "keywords": [
      "look-alike",
      "sound-alike",
      "lasa",
      "stored",
      "storage",
      "tall-man"
    ],
    "answer": "The medication standard sets these rules for LASA medicines.\n1. Never store them next to each other. Keep them in separate bins, at least one shelf apart, each with a blue LASA label.\n2. Use tall-man lettering on bin labels to show the part of the name that differs.\n3. Keep different strengths of the same medicine in separate bins too.\n4. Read the name and strength aloud against the prescription before handing over a LASA medicine.\nThe pharmacy reviews the LASA list every 6 months and whenever a new brand is bought.",
    "citations": [
      {
        "docId": "nabh-mom",
        "title": "NABH-style Standards: Management of Medication (MOM)",
        "section": "MOM 4: Look-alike, sound-alike (LASA) storage",
        "page": 2,
        "quote": "LASA medicines are never stored next to each other; they are kept in separate bins, at least one shelf apart, each with a blue LASA label."
      },
      {
        "docId": "nabh-mom",
        "title": "NABH-style Standards: Management of Medication (MOM)",
        "section": "MOM 4: Look-alike, sound-alike (LASA) storage",
        "page": 2,
        "quote": "The dispensing pharmacist reads the name and strength aloud against the prescription before handing over a LASA medicine."
      }
    ],
    "scope": [
      "NABH"
    ]
  },
  {
    "id": "ans-pharmacy-3",
    "cohort": "pharmacy",
    "question": "What do we do with medicines that are close to expiry?",
    "keywords": [
      "expiry",
      "near-expiry",
      "near expiry",
      "expired",
      "90 days",
      "close to expiry"
    ],
    "answer": "Any medicine or consumable with 90 days or less to expiry is moved to a marked near-expiry shelf and listed in the monthly near-expiry report.\n1. Near-expiry items are returned to the vendor, moved to a faster-moving store or used first, as the Chief Pharmacist decides.\n2. Expired items are removed on the last working day before expiry, kept in a locked quarantine box, and never left in ward stock.\n3. Stock is issued first-expiry, first-out everywhere.\n4. Ward stock is checked on the first Monday of every month by the ward in-charge and a pharmacist.",
    "citations": [
      {
        "docId": "nabh-mom",
        "title": "NABH-style Standards: Management of Medication (MOM)",
        "section": "MOM 8: Near-expiry and expired medicines",
        "page": 4,
        "quote": "Any medicine or consumable with 90 days or less to expiry is moved to a marked near-expiry shelf and listed in the monthly near-expiry report."
      },
      {
        "docId": "nabh-mom",
        "title": "NABH-style Standards: Management of Medication (MOM)",
        "section": "MOM 8: Near-expiry and expired medicines",
        "page": 4,
        "quote": "Expired items are removed on the last working day before expiry, kept in a locked quarantine box, and never left in ward stock."
      }
    ],
    "scope": [
      "NABH"
    ]
  },
  {
    "id": "ans-pharmacy-4",
    "cohort": "pharmacy",
    "question": "When can I substitute a brand with another generic brand?",
    "keywords": [
      "substitute",
      "substitution",
      "generic",
      "brand",
      "generic-first",
      "dispense"
    ],
    "answer": "The hospital follows a generic-first policy.\n1. Prescriptions are written by generic name; a brand may be added in brackets for a clinical reason.\n2. You may dispense any formulary brand of the same generic, strength and dosage form. Record the brand and batch dispensed.\n3. Do not substitute medicines with a narrow safety margin, such as warfarin, levothyroxine, anti-epileptic medicines and immunosuppressants, without asking the prescriber.\n4. A medicine outside the formulary needs a non-formulary request signed by the consultant and approved by the Chief Pharmacist.",
    "citations": [
      {
        "docId": "formulary",
        "title": "Sunrise Hospital Formulary and High-alert Medicines List",
        "section": "1. Generic-first policy",
        "page": 1,
        "quote": "The pharmacist may dispense any formulary brand of the same generic, strength and dosage form, and records the brand and batch dispensed."
      },
      {
        "docId": "formulary",
        "title": "Sunrise Hospital Formulary and High-alert Medicines List",
        "section": "1. Generic-first policy",
        "page": 1,
        "quote": "Substitution is not allowed for medicines with a narrow safety margin, such as warfarin, levothyroxine, anti-epileptic medicines and immunosuppressants, without asking the prescriber."
      }
    ],
    "scope": [
      "Formulary"
    ]
  },
  {
    "id": "ans-leadership-1",
    "cohort": "leadership",
    "question": "What cashless claim timelines does the regulator require?",
    "keywords": [
      "regulator",
      "timelines",
      "cashless claim",
      "circular",
      "3 hours",
      "require"
    ],
    "answer": "The regulator's directions set two limits for insurers and TPAs.\n1. A decision on a cashless pre-authorisation request within 1 hour of receiving the complete request.\n2. Final discharge authorisation within 3 hours of receiving the discharge request with the final bill. If it takes longer, any extra amount charged by the hospital for the delay is borne by the insurer and not the patient.\nNo amount may be deducted unless the reason for each deduction is given in writing in the settlement letter, with the policy clause relied on.",
    "citations": [
      {
        "docId": "circ-cashless",
        "title": "Regulator Circular: Cashless Claim Timelines and Standard Forms (summary)",
        "section": "3. Final discharge authorisation within 3 hours",
        "page": 2,
        "quote": "The insurer or TPA must give the final authorisation within 3 hours of receiving the discharge request with the final bill from the hospital."
      },
      {
        "docId": "circ-cashless",
        "title": "Regulator Circular: Cashless Claim Timelines and Standard Forms (summary)",
        "section": "5. Deductions only with written reasons",
        "page": 3,
        "quote": "No amount may be deducted from a claim unless the reason for each deduction is given in writing in the settlement letter, with the policy clause relied on."
      },
      {
        "docId": "circ-cashless",
        "title": "Regulator Circular: Cashless Claim Timelines and Standard Forms (summary)",
        "section": "3. Final discharge authorisation within 3 hours",
        "page": 2,
        "quote": "If the decision takes longer than 3 hours, any extra amount charged by the hospital for the delay is borne by the insurer and not by the patient."
      }
    ],
    "scope": [
      "Circular"
    ]
  },
  {
    "id": "ans-leadership-2",
    "cohort": "leadership",
    "question": "How are medication errors reported and reviewed?",
    "keywords": [
      "medication error",
      "medication errors",
      "near miss",
      "reported",
      "reviewed",
      "incident"
    ],
    "answer": "The medication standard covers both errors and near misses.\n1. All medication errors and near misses are reported on the incident form within 24 hours. The reporting culture is non-punitive.\n2. Errors that reach the patient are told to the treating doctor at once, and the patient is monitored.\n3. The Pharmacy & Therapeutics Committee analyses the reports every month by stage, medicine and ward, and shares the lessons with all departments.\n4. Errors causing harm are reviewed by root cause analysis within 7 working days.",
    "citations": [
      {
        "docId": "nabh-mom",
        "title": "NABH-style Standards: Management of Medication (MOM)",
        "section": "MOM 7: Medication error and near-miss reporting",
        "page": 4,
        "quote": "All medication errors and near misses are reported on the incident form within 24 hours; the reporting culture is non-punitive."
      },
      {
        "docId": "nabh-mom",
        "title": "NABH-style Standards: Management of Medication (MOM)",
        "section": "MOM 7: Medication error and near-miss reporting",
        "page": 4,
        "quote": "The Pharmacy & Therapeutics Committee analyses the reports every month by stage, medicine and ward and shares the lessons with all departments."
      }
    ],
    "scope": [
      "NABH"
    ]
  },
  {
    "id": "ans-leadership-3",
    "cohort": "leadership",
    "question": "How do we audit antimicrobial stewardship?",
    "keywords": [
      "stewardship",
      "antimicrobial",
      "audit",
      "antibiotic charts",
      "72-hour review",
      "indicators"
    ],
    "answer": "The stewardship team audits 30 randomly chosen antibiotic charts every month against the policy and reports to the Medical Director.\nThe indicators are: indication documented, cultures sent before the first dose, 72-hour review done, prophylaxis stopped within 24 hours, and days of therapy per 1,000 patient days for restricted antibiotics.\nThe target for documented indication and 72-hour review is 90% or above. Departments below target for two months in a row present an action plan to the Hospital Infection Control Committee.",
    "citations": [
      {
        "docId": "sop-antibiotic",
        "title": "Antibiotic Policy and Antimicrobial Stewardship",
        "section": "6. Stewardship audit and reporting",
        "page": 4,
        "quote": "The stewardship team audits 30 randomly chosen antibiotic charts every month against this policy and reports the results to the Medical Director."
      },
      {
        "docId": "sop-antibiotic",
        "title": "Antibiotic Policy and Antimicrobial Stewardship",
        "section": "6. Stewardship audit and reporting",
        "page": 4,
        "quote": "The target for compliance with documented indication and 72-hour review is 90% or above in every clinical department."
      }
    ],
    "scope": [
      "SOP"
    ]
  },
  {
    "id": "ans-leadership-4",
    "cohort": "leadership",
    "question": "What is our hand hygiene compliance target?",
    "keywords": [
      "hand hygiene",
      "compliance",
      "target",
      "5 moments",
      "hand rub",
      "hygiene"
    ],
    "answer": "The hospital target for hand hygiene compliance is 85% or above, and results are displayed in each ward. Infection control nurses observe at least 200 hand hygiene opportunities in each clinical area every month.\nCompliance is measured against the 5 moments: before touching a patient, before a clean or aseptic procedure, after a risk of exposure to body fluid, after touching a patient, and after touching the patient's surroundings.\nGloves do not replace hand hygiene.",
    "citations": [
      {
        "docId": "nabh-hic",
        "title": "NABH-style Standards: Hospital Infection Control (HIC)",
        "section": "HIC 1: Hand hygiene: the 5 moments",
        "page": 1,
        "quote": "Infection control nurses observe at least 200 hand hygiene opportunities in each clinical area every month. The hospital target for hand hygiene compliance is 85% or above, and results are displayed in each ward."
      },
      {
        "docId": "nabh-hic",
        "title": "NABH-style Standards: Hospital Infection Control (HIC)",
        "section": "HIC 2: Personal protective equipment",
        "page": 1,
        "quote": "Gloves are changed between patients and between a dirty and a clean task on the same patient; gloves do not replace hand hygiene."
      }
    ],
    "scope": [
      "NABH"
    ]
  },
  {
    "id": "ans-icu-1",
    "cohort": "icu",
    "question": "What is in the central line care bundle?",
    "keywords": [
      "central line",
      "bundle",
      "clabsi",
      "line care",
      "chlorhexidine",
      "dressing"
    ],
    "answer": "The bundle has insertion and maintenance steps.\n1. Insertion: hand hygiene, full barrier precautions (cap, mask, sterile gown, sterile gloves, large drape) and skin cleaning with 2% chlorhexidine in alcohol, allowed to dry. An observer fills the checklist and can stop the procedure if a step is missed.\n2. Daily: review the need for the line on rounds and record it. Remove the line as soon as it is no longer needed.\n3. Scrub the hub with an alcohol swab for 15 seconds before each access.\n4. Change transparent dressings every 7 days and gauze dressings every 2 days, or earlier if damp, loose or soiled.",
    "citations": [
      {
        "docId": "nabh-hic",
        "title": "NABH-style Standards: Hospital Infection Control (HIC)",
        "section": "HIC 5: Central line care bundle",
        "page": 3,
        "quote": "Maintenance: the need for the central line is reviewed every day on rounds and recorded; the line is removed as soon as it is no longer needed."
      },
      {
        "docId": "nabh-hic",
        "title": "NABH-style Standards: Hospital Infection Control (HIC)",
        "section": "HIC 5: Central line care bundle",
        "page": 3,
        "quote": "Transparent dressings are changed every 7 days and gauze dressings every 2 days, or earlier if damp, loose or soiled."
      }
    ],
    "scope": [
      "NABH"
    ]
  },
  {
    "id": "ans-icu-2",
    "cohort": "icu",
    "question": "When must a restricted antibiotic like meropenem be reviewed?",
    "keywords": [
      "restricted antibiotic",
      "meropenem",
      "reviewed",
      "72 hours",
      "review",
      "culture"
    ],
    "answer": "Every restricted antibiotic is reviewed at 72 hours with the culture report. The decision to continue, narrow or stop is written in the case sheet.\nIf it was started in an emergency, approval from the clinical microbiologist or the stewardship consultant must be obtained within 24 hours of the first dose. Until the approval code is entered, the pharmacy dispenses only 24 hours of supply.\nMeropenem is also one of the medicines that commonly needs a lower dose or a longer gap in kidney disease.",
    "citations": [
      {
        "docId": "sop-antibiotic",
        "title": "Antibiotic Policy and Antimicrobial Stewardship",
        "section": "5. Restricted antibiotics requiring approval",
        "page": 4,
        "quote": "Every restricted antibiotic is reviewed at 72 hours with the culture report, and the decision to continue, narrow or stop is written in the case sheet."
      },
      {
        "docId": "formulary",
        "title": "Sunrise Hospital Formulary and High-alert Medicines List",
        "section": "7. Renal dose adjustment",
        "page": 3,
        "quote": "Medicines that commonly need a lower dose or a longer gap in kidney disease include enoxaparin, vancomycin, meropenem, gentamicin, levofloxacin and gabapentin."
      }
    ],
    "scope": [
      "SOP",
      "Formulary"
    ]
  },
  {
    "id": "ans-diagnostics-1",
    "cohort": "diagnostics",
    "question": "Which kidney function check is needed before a contrast scan?",
    "keywords": [
      "contrast",
      "kidney function",
      "egfr",
      "creatinine",
      "scan",
      "metformin"
    ],
    "answer": "Before any scan with iodinated contrast, the patient needs a serum creatinine with eGFR, done within the last 7 days for inpatients or 30 days for stable outpatients.\n1. If the eGFR is below 30 ml/min, contrast is given only after the radiologist and the treating consultant have discussed and recorded the decision.\n2. Metformin is stopped when the eGFR is below 30 ml/min.\n3. For an eGFR of 30 to 44 ml/min, metformin is withheld on the day of the scan and restarted after 48 hours if kidney function is unchanged.",
    "citations": [
      {
        "docId": "formulary",
        "title": "Sunrise Hospital Formulary and High-alert Medicines List",
        "section": "6. Metformin, contrast studies and kidney function",
        "page": 3,
        "quote": "A serum creatinine with estimated kidney function (eGFR), done within the last 7 days for inpatients or 30 days for stable outpatients, is needed before any scan with iodinated contrast."
      },
      {
        "docId": "formulary",
        "title": "Sunrise Hospital Formulary and High-alert Medicines List",
        "section": "6. Metformin, contrast studies and kidney function",
        "page": 3,
        "quote": "If the eGFR is below 30 ml/min, contrast is given only after the radiologist and the treating consultant have discussed and recorded the decision."
      }
    ],
    "scope": [
      "Formulary"
    ]
  },
  {
    "id": "ans-diagnostics-2",
    "cohort": "diagnostics",
    "question": "Which tube do I use for an HbA1c sample?",
    "keywords": [
      "tube",
      "hba1c",
      "sample",
      "edta",
      "lavender",
      "blood tube",
      "colour"
    ],
    "answer": "Use the lavender-top EDTA tube for HbA1c. The same tube is used for a complete blood count.\nOther tubes in the standard:\n1. Light-blue citrate tube for clotting tests.\n2. Red or yellow-top tube for serum tests such as kidney and liver function.\n3. Grey-top fluoride tube for blood glucose.\nLabel every sample at the bedside, immediately after collection, with two patient identifiers. A sample in the wrong tube, or one that is unlabelled, clotted or underfilled, is rejected and collected again, and the reason is recorded.",
    "citations": [
      {
        "docId": "nabh-hic",
        "title": "NABH-style Standards: Hospital Infection Control (HIC)",
        "section": "HIC 9: Safe specimen collection and labelling",
        "page": 4,
        "quote": "Use the lavender-top EDTA tube for a complete blood count and HbA1c, and the light-blue citrate tube for clotting tests."
      },
      {
        "docId": "nabh-hic",
        "title": "NABH-style Standards: Hospital Infection Control (HIC)",
        "section": "HIC 9: Safe specimen collection and labelling",
        "page": 4,
        "quote": "A sample in the wrong tube, or one that is unlabelled, clotted or underfilled, is rejected and collected again, and the reason is recorded."
      }
    ],
    "scope": [
      "NABH"
    ]
  },
  {
    "id": "ans-dietician-1",
    "cohort": "dietician",
    "question": "Which foods matter for a patient on warfarin?",
    "keywords": [
      "warfarin",
      "foods",
      "vitamin k",
      "green leafy",
      "diet",
      "food"
    ],
    "answer": "For patients on warfarin, the formulary advice is about keeping intake steady, not about stopping foods. Vitamin K rich foods, such as spinach, methi and other green leafy vegetables, should be eaten in a similar amount from week to week.\nTwo related points for diet planning:\n1. Patients on an ACE inhibitor or spironolactone, or with a blood potassium above 5.0 mmol/L, should limit high-potassium foods such as tender coconut water, bananas and oranges.\n2. Levothyroxine is taken on an empty stomach, 30 minutes before breakfast, tea, coffee or milk.",
    "citations": [
      {
        "docId": "formulary",
        "title": "Sunrise Hospital Formulary and High-alert Medicines List",
        "section": "10. Food and medicine interactions for diet planning",
        "page": 4,
        "quote": "Patients on warfarin should keep their intake of vitamin K rich foods, such as spinach, methi and other green leafy vegetables, steady from week to week rather than stopping them."
      },
      {
        "docId": "formulary",
        "title": "Sunrise Hospital Formulary and High-alert Medicines List",
        "section": "10. Food and medicine interactions for diet planning",
        "page": 4,
        "quote": "Patients on an ACE inhibitor or spironolactone, and those with a blood potassium above 5.0 mmol/L, should limit high-potassium foods such as tender coconut water, bananas, oranges and potassium-based salt substitutes."
      }
    ],
    "scope": [
      "Formulary"
    ]
  },
  {
    "id": "ans-dietician-2",
    "cohort": "dietician",
    "question": "Which patients need a diet sheet at discharge?",
    "keywords": [
      "diet sheet",
      "diet",
      "nutrition",
      "at discharge",
      "dietician",
      "food allergy"
    ],
    "answer": "Patients with diabetes, kidney disease, heart failure, liver disease or after major surgery get a written diet sheet from the dietician before discharge.\n1. The sheet must list every recorded food allergy and must not include any food the patient is allergic to.\n2. Advice follows the latest laboratory results, for example potassium and creatinine for patients with kidney disease.\n3. The sheet is given in English and in the patient's own language, and respects vegetarian and regional food habits.",
    "citations": [
      {
        "docId": "sop-discharge",
        "title": "Discharge Process and Discharge Summary",
        "section": "8. Diet sheet and nutrition advice",
        "page": 4,
        "quote": "Patients with diabetes, kidney disease, heart failure, liver disease or after major surgery receive a written diet sheet from the dietician before discharge."
      },
      {
        "docId": "sop-discharge",
        "title": "Discharge Process and Discharge Summary",
        "section": "8. Diet sheet and nutrition advice",
        "page": 4,
        "quote": "The diet sheet must list every recorded food allergy and must not include any food to which the patient has a recorded allergy."
      }
    ],
    "scope": [
      "SOP"
    ]
  },
  {
    "id": "ans-support-1",
    "cohort": "support",
    "question": "Which colour bag does each type of hospital waste go in?",
    "keywords": [
      "colour",
      "bag",
      "waste",
      "yellow",
      "red bag",
      "biomedical",
      "segregation"
    ],
    "answer": "Sort waste where it is produced.\n1. Yellow bag: soiled dressings, cotton, plaster casts, body parts, and anything soaked with blood or body fluid.\n2. Red bag: contaminated plastic such as tubing, IV sets, catheters, urine bags, gloves and syringes without needles.\n3. White puncture-proof container: needles, syringes with fixed needles, scalpel blades and other sharp metal.\n4. Blue box: broken or discarded glass such as vials and ampoules, and metal implants.\n5. Black or green bin: general waste such as paper and food. Never mix it with biomedical waste.",
    "citations": [
      {
        "docId": "nabh-hic",
        "title": "NABH-style Standards: Hospital Infection Control (HIC)",
        "section": "HIC 3: Biomedical waste segregation",
        "page": 2,
        "quote": "Yellow bag: soiled dressings, cotton, plaster casts, body parts, and items soaked with blood or body fluid."
      },
      {
        "docId": "nabh-hic",
        "title": "NABH-style Standards: Hospital Infection Control (HIC)",
        "section": "HIC 3: Biomedical waste segregation",
        "page": 2,
        "quote": "Red bag: contaminated plastic that can be recycled, such as tubing, intravenous sets, catheters, urine bags, gloves and syringes without needles."
      },
      {
        "docId": "nabh-hic",
        "title": "NABH-style Standards: Hospital Infection Control (HIC)",
        "section": "HIC 3: Biomedical waste segregation",
        "page": 2,
        "quote": "White translucent puncture-proof container: needles, syringes with fixed needles, scalpel blades and other sharp metal."
      }
    ],
    "scope": [
      "NABH"
    ]
  },
  {
    "id": "ans-support-2",
    "cohort": "support",
    "question": "How do I clean a bed after a patient is discharged?",
    "keywords": [
      "clean",
      "bed",
      "terminal cleaning",
      "cleaning",
      "discharged",
      "housekeeping"
    ],
    "answer": "Follow the terminal cleaning checklist.\n1. Remove all linen and waste. Clean from high surfaces to low, and from clean areas to dirty.\n2. Wipe the mattress, bed rails, locker, call bell, IV stand, monitor leads and the bathroom with the approved disinfectant, and leave it wet for the stated contact time.\n3. After an isolation patient, change the curtains and keep the room empty for the time the infection control nurse advises.\n4. The bed is released only after the housekeeping supervisor signs the checklist.\nThe target time for a standard bed is 45 minutes.",
    "citations": [
      {
        "docId": "nabh-hic",
        "title": "NABH-style Standards: Hospital Infection Control (HIC)",
        "section": "HIC 8: Terminal bed cleaning checklist",
        "page": 4,
        "quote": "After a discharge, transfer or death, housekeeping removes all linen and waste, then cleans from high surfaces to low and from clean areas to dirty."
      },
      {
        "docId": "nabh-hic",
        "title": "NABH-style Standards: Hospital Infection Control (HIC)",
        "section": "HIC 8: Terminal bed cleaning checklist",
        "page": 4,
        "quote": "A bed is released for the next patient only after the housekeeping supervisor signs the terminal cleaning checklist."
      }
    ],
    "scope": [
      "NABH"
    ]
  },
  {
    "id": "ans-operations-1",
    "cohort": "operations",
    "question": "Which patients need an isolation bed?",
    "keywords": [
      "isolation",
      "isolation bed",
      "airborne",
      "tuberculosis",
      "single room",
      "bed allocation"
    ],
    "answer": "The infection control standard gives three groups.\n1. Suspected or confirmed airborne infection, such as pulmonary tuberculosis, measles or chickenpox: an isolation room. These patients must not be placed in a shared ward bay.\n2. Infections spread by contact, such as resistant organisms or infectious diarrhoea: a single room, or grouped with patients who have the same organism.\n3. Very low white cell counts: a protective single room.\nThe isolation need is written on the admission request so that the bed manager can allocate the right bed the first time.",
    "citations": [
      {
        "docId": "nabh-hic",
        "title": "NABH-style Standards: Hospital Infection Control (HIC)",
        "section": "HIC 7: Isolation and bed allocation",
        "page": 4,
        "quote": "Patients with suspected or confirmed airborne infection, such as pulmonary tuberculosis, measles or chickenpox, are placed in an isolation room and must not be placed in a shared ward bay."
      },
      {
        "docId": "nabh-hic",
        "title": "NABH-style Standards: Hospital Infection Control (HIC)",
        "section": "HIC 7: Isolation and bed allocation",
        "page": 4,
        "quote": "The isolation need is written on the admission request so that the bed manager can allocate the right bed the first time."
      }
    ],
    "scope": [
      "NABH"
    ]
  },
  {
    "id": "ans-operations-2",
    "cohort": "operations",
    "question": "What is our target for discharges before noon?",
    "keywords": [
      "before noon",
      "noon",
      "discharges",
      "target",
      "discharge target",
      "12 noon"
    ],
    "answer": "The hospital goal is that 60% of planned discharges leave the ward before 12 noon.\nTwo linked targets support it:\n1. The discharge summary is signed by the treating doctor within 2 hours of the discharge decision.\n2. The whole process, from decision to the patient leaving, takes no more than 4 hours for cashless patients and 2 hours for self-paying patients.\nAfter the patient leaves, the target time to a ready bed is 45 minutes, and the bed shows as available only after housekeeping completes the terminal cleaning checklist.",
    "citations": [
      {
        "docId": "sop-discharge",
        "title": "Discharge Process and Discharge Summary",
        "section": "1. Purpose and targets",
        "page": 1,
        "quote": "The hospital goal is that 60% of planned discharges leave the ward before 12 noon."
      },
      {
        "docId": "sop-discharge",
        "title": "Discharge Process and Discharge Summary",
        "section": "10. Bed release",
        "page": 4,
        "quote": "The bed is shown as available on the bed board only after housekeeping completes the terminal cleaning checklist."
      }
    ],
    "scope": [
      "SOP"
    ]
  },
  {
    "id": "ans-stores-1",
    "cohort": "stores",
    "question": "What must be recorded for every implant we issue?",
    "keywords": [
      "implant",
      "implants",
      "recorded",
      "sticker",
      "batch",
      "serial",
      "issue"
    ],
    "answer": "For every implant, three things must be recorded and attached to the claim: the invoice, the sticker with batch or serial number, and the patient's UHID. Under Orbit's rules, an implant without a sticker is not payable.\nFor joint replacement, the batch number on the sticker must match the operation note.\nImplants are paid at the invoice price or the cap, whichever is lower, and where a government price ceiling applies the bill must not be above it. Cochlear implants and heart valves need prior approval.",
    "citations": [
      {
        "docId": "pol-orbit",
        "title": "Orbit Health Insurance: Cashless Policy Wording and Pre-authorisation Rules",
        "section": "7.1 Implants and price caps",
        "page": 5,
        "quote": "For every implant, the invoice, the sticker with batch or serial number, and the patient's UHID must be recorded and attached to the claim; an implant without a sticker is not payable."
      },
      {
        "docId": "pol-orbit",
        "title": "Orbit Health Insurance: Cashless Policy Wording and Pre-authorisation Rules",
        "section": "4.4 Joint replacement",
        "page": 3,
        "quote": "The final bill must carry the implant invoice and the implant sticker showing the batch number; the batch number on the sticker must match the operation note."
      }
    ],
    "scope": [
      "InsurerPolicy"
    ]
  },
  {
    "id": "ans-stores-2",
    "cohort": "stores",
    "question": "Can we reduce glove or PPE use to save cost?",
    "keywords": [
      "glove",
      "gloves",
      "ppe",
      "protective equipment",
      "save cost",
      "reduce"
    ],
    "answer": "No. The infection control standard says use of protective equipment must never be reduced as a cost-saving measure. Savings are to come from better ordering, less wastage and less expiry.\nGloves are changed between patients, and between a dirty and a clean task on the same patient.\nStores keep a minimum of 14 days of protective equipment for every clinical area and review this level before the monsoon season.",
    "citations": [
      {
        "docId": "nabh-hic",
        "title": "NABH-style Standards: Hospital Infection Control (HIC)",
        "section": "HIC 2: Personal protective equipment",
        "page": 1,
        "quote": "Use of protective equipment must never be reduced as a cost-saving measure; savings are to come from better ordering, less wastage and less expiry."
      },
      {
        "docId": "nabh-hic",
        "title": "NABH-style Standards: Hospital Infection Control (HIC)",
        "section": "HIC 2: Personal protective equipment",
        "page": 1,
        "quote": "Stores keep a minimum of 14 days of protective equipment for every clinical area and review this level before the monsoon season."
      }
    ],
    "scope": [
      "NABH"
    ]
  },
  {
    "id": "ans-cardiology-1",
    "cohort": "doctor",
    "specialty": "cardiology",
    "question": "Which documents does Meridian need for an angioplasty claim?",
    "keywords": [
      "angioplasty",
      "meridian",
      "stent",
      "angiography",
      "cardiac",
      "stent invoice"
    ],
    "answer": "For coronary angioplasty, Meridian General Insurance asks for the following.\n1. With the request: the coronary angiography report, showing the blocked vessel and the percentage of narrowing. Images are sent on request.\n2. With the final bill: the stent invoice and the stent sticker with serial number for each stent used.\n3. The price billed for each stent must not be above the government price ceiling in force on the date of the procedure; any amount above it is deducted.\n4. More than two stents need a note from the cardiologist explaining the need.",
    "citations": [
      {
        "docId": "pol-meridian",
        "title": "Meridian General Insurance: Hospitalisation Policy Wording",
        "section": "7. Cardiac procedures",
        "page": 4,
        "quote": "A request for coronary angioplasty must include the coronary angiography report, with the images on request, showing the blocked vessel and the percentage of narrowing."
      },
      {
        "docId": "pol-meridian",
        "title": "Meridian General Insurance: Hospitalisation Policy Wording",
        "section": "7. Cardiac procedures",
        "page": 4,
        "quote": "The price billed for each stent must not be above the government price ceiling in force on the date of the procedure; any amount above the ceiling is deducted."
      }
    ],
    "scope": [
      "InsurerPolicy"
    ]
  },
  {
    "id": "ans-cardiology-2",
    "cohort": "doctor",
    "specialty": "cardiology",
    "question": "What is the PM-JAY package for PTCA with a single stent?",
    "keywords": [
      "ptca",
      "pm-jay",
      "pmjay",
      "single stent",
      "package",
      "ca-017"
    ],
    "answer": "In the PM-JAY-style extract, the demo code is CA-017 PTCA with single stent: ₹60,000 plus the stent at the notified ceiling price. The angiography report and the stent sticker are needed.\nPlanned cardiac packages always need pre-authorisation before the procedure. The request carries the package code, the clinical notes and the report named as mandatory for that package. Emergency packages may be started first, with the request raised within the time the scheme allows.",
    "citations": [
      {
        "docId": "pmjay-packages",
        "title": "PM-JAY-style Health Benefit Packages (extract)",
        "section": "5. Surgical and cardiac packages (extract)",
        "page": 2,
        "quote": "CA-017 PTCA with single stent: ₹60,000 plus the stent at the notified ceiling price; the angiography report and the stent sticker are needed."
      },
      {
        "docId": "pmjay-packages",
        "title": "PM-JAY-style Health Benefit Packages (extract)",
        "section": "5. Surgical and cardiac packages (extract)",
        "page": 2,
        "quote": "Planned joint replacement and cardiac packages always need pre-authorisation before the procedure, with the mandatory reports attached to the request."
      },
      {
        "docId": "pmjay-packages",
        "title": "PM-JAY-style Health Benefit Packages (extract)",
        "section": "7. Pre-authorisation and claim documents",
        "page": 3,
        "quote": "Emergency packages may be started first, with the request raised within the time allowed by the scheme."
      }
    ],
    "scope": [
      "PackageList"
    ]
  },
  {
    "id": "ans-pulmonology-1",
    "cohort": "doctor",
    "specialty": "pulmonology",
    "question": "Can I use a fluoroquinolone for pneumonia when tuberculosis is suspected?",
    "keywords": [
      "fluoroquinolone",
      "fluoroquinolones",
      "tuberculosis",
      "tb",
      "suspected",
      "pneumonia"
    ],
    "answer": "The antibiotic policy says no. Do not use fluoroquinolones as empirical therapy when tuberculosis is suspected. Send sputum for a rapid molecular test first, because these medicines can mask and delay the diagnosis.\nFor infection control, a patient with suspected pulmonary tuberculosis is placed in an isolation room and must not be placed in a shared ward bay.\nFor the pneumonia itself, follow the CAP regimen for the CURB-65 score.",
    "citations": [
      {
        "docId": "sop-antibiotic",
        "title": "Antibiotic Policy and Antimicrobial Stewardship",
        "section": "3.2 CAP: review, de-escalation and suspected tuberculosis",
        "page": 2,
        "quote": "Do not use fluoroquinolones as empirical therapy when tuberculosis is suspected; send sputum for a rapid molecular test first, because these medicines can mask and delay the diagnosis."
      },
      {
        "docId": "nabh-hic",
        "title": "NABH-style Standards: Hospital Infection Control (HIC)",
        "section": "HIC 7: Isolation and bed allocation",
        "page": 4,
        "quote": "Patients with suspected or confirmed airborne infection, such as pulmonary tuberculosis, measles or chickenpox, are placed in an isolation room and must not be placed in a shared ward bay."
      }
    ],
    "scope": [
      "SOP",
      "NABH"
    ]
  },
  {
    "id": "ans-pulmonology-2",
    "cohort": "doctor",
    "specialty": "pulmonology",
    "question": "When can I switch a pneumonia patient from IV to oral antibiotics?",
    "keywords": [
      "switch",
      "oral",
      "iv to oral",
      "intravenous",
      "pneumonia",
      "de-escalation",
      "course"
    ],
    "answer": "Switch from intravenous to oral antibiotics when three things are true: the patient has had no fever for 24 hours, is eating, and vital signs are stable.\nThe usual total course is 5 days for non-severe CAP and 7 days for moderate or severe CAP, unless the consultant records a reason for longer treatment.\nMore generally, every intravenous antibiotic is reviewed at 48 to 72 hours with the culture report, to decide whether to stop, switch to oral, narrow or continue.",
    "citations": [
      {
        "docId": "sop-antibiotic",
        "title": "Antibiotic Policy and Antimicrobial Stewardship",
        "section": "3.2 CAP: review, de-escalation and suspected tuberculosis",
        "page": 2,
        "quote": "Switch from intravenous to oral antibiotics when the patient has had no fever for 24 hours, is eating, and vital signs are stable."
      },
      {
        "docId": "sop-antibiotic",
        "title": "Antibiotic Policy and Antimicrobial Stewardship",
        "section": "3.2 CAP: review, de-escalation and suspected tuberculosis",
        "page": 2,
        "quote": "The usual total course is 5 days for non-severe CAP and 7 days for moderate or severe CAP unless the consultant records a reason for longer treatment."
      },
      {
        "docId": "sop-antibiotic",
        "title": "Antibiotic Policy and Antimicrobial Stewardship",
        "section": "2. General prescribing rules",
        "page": 1,
        "quote": "Review every intravenous antibiotic at 48 to 72 hours with the culture report and decide to stop, switch to oral, narrow or continue."
      }
    ],
    "scope": [
      "SOP"
    ]
  },
  {
    "id": "ans-nephrology-1",
    "cohort": "doctor",
    "specialty": "nephrology",
    "question": "What does the PM-JAY haemodialysis package cover per session?",
    "keywords": [
      "haemodialysis",
      "hemodialysis",
      "dialysis",
      "pm-jay",
      "session",
      "ne-006",
      "package"
    ],
    "answer": "In the PM-JAY-style extract, the demo code is NE-006 Haemodialysis per session: ₹1,500. It includes the dialyser, tubing, routine medicines used during the session and the nephrologist's review.\n1. Pre-authorisation is taken once for a block of sessions, usually one month, with your prescription stating the number of sessions per week.\n2. Each session is recorded with the date, start and end time and the patient's confirmation. Sessions are claimed as a monthly batch.\n3. A missed session cannot be claimed, and the reason is recorded for follow-up.",
    "citations": [
      {
        "docId": "pmjay-packages",
        "title": "PM-JAY-style Health Benefit Packages (extract)",
        "section": "6. Dialysis package",
        "page": 3,
        "quote": "NE-006 Haemodialysis per session: ₹1,500, including the dialyser, tubing, routine medicines used during the session and the nephrologist's review."
      },
      {
        "docId": "pmjay-packages",
        "title": "PM-JAY-style Health Benefit Packages (extract)",
        "section": "6. Dialysis package",
        "page": 3,
        "quote": "Each session is recorded with the date, the start and end time and the patient's confirmation, and sessions are claimed as a monthly batch."
      }
    ],
    "scope": [
      "PackageList"
    ]
  },
  {
    "id": "ans-nephrology-2",
    "cohort": "doctor",
    "specialty": "nephrology",
    "question": "Which medicines need a dose adjustment in kidney disease?",
    "keywords": [
      "dose adjustment",
      "renal",
      "kidney disease",
      "egfr",
      "adjustment",
      "kidney"
    ],
    "answer": "For patients with an eGFR below 60 ml/min, check the formulary dose table before ordering medicines cleared by the kidneys.\n1. Medicines that commonly need a lower dose or a longer gap include enoxaparin, vancomycin, meropenem, gentamicin, levofloxacin and gabapentin.\n2. For patients on haemodialysis, antibiotics removed by dialysis are given after the session on dialysis days.\n3. Avoid NSAIDs in patients with reduced kidney function.\n4. Metformin is stopped when the eGFR is below 30 ml/min.\nThe pharmacist flags any order above the adjusted dose.",
    "citations": [
      {
        "docId": "formulary",
        "title": "Sunrise Hospital Formulary and High-alert Medicines List",
        "section": "7. Renal dose adjustment",
        "page": 3,
        "quote": "Medicines that commonly need a lower dose or a longer gap in kidney disease include enoxaparin, vancomycin, meropenem, gentamicin, levofloxacin and gabapentin."
      },
      {
        "docId": "formulary",
        "title": "Sunrise Hospital Formulary and High-alert Medicines List",
        "section": "7. Renal dose adjustment",
        "page": 3,
        "quote": "For patients on haemodialysis, antibiotics that are removed by dialysis are given after the session on dialysis days."
      },
      {
        "docId": "formulary",
        "title": "Sunrise Hospital Formulary and High-alert Medicines List",
        "section": "6. Metformin, contrast studies and kidney function",
        "page": 3,
        "quote": "Metformin is stopped when the eGFR is below 30 ml/min, and is not restarted until the nephrologist or treating consultant advises."
      }
    ],
    "scope": [
      "Formulary"
    ]
  },
  {
    "id": "ans-gastroenterology-1",
    "cohort": "doctor",
    "specialty": "gastroenterology",
    "question": "What must the endoscope reprocessing log record?",
    "keywords": [
      "endoscope",
      "scope",
      "reprocessing",
      "log",
      "disinfection",
      "endoscopy"
    ],
    "answer": "For each use, the reprocessing log records the scope serial number, the patient's UHID, the procedure, the time each step was completed, the disinfectant test strip result, and the technician's name.\nThe steps are bedside cleaning immediately after use, a leak test, manual cleaning with enzymatic detergent, and high-level disinfection. A scope stored for more than 7 days is reprocessed before use.\nThe log must allow every scope to be traced to every patient it was used on, so that patients can be contacted if a reprocessing failure is found.",
    "citations": [
      {
        "docId": "nabh-hic",
        "title": "NABH-style Standards: Hospital Infection Control (HIC)",
        "section": "HIC 6: Endoscope reprocessing log",
        "page": 3,
        "quote": "The reprocessing log records the scope serial number, the patient's UHID, the procedure, the time each step was completed, the disinfectant test strip result, and the name of the technician."
      },
      {
        "docId": "nabh-hic",
        "title": "NABH-style Standards: Hospital Infection Control (HIC)",
        "section": "HIC 6: Endoscope reprocessing log",
        "page": 3,
        "quote": "The log must allow every scope to be traced to every patient it was used on, so that patients can be contacted if a reprocessing failure is found."
      }
    ],
    "scope": [
      "NABH"
    ]
  },
  {
    "id": "ans-gastroenterology-2",
    "cohort": "doctor",
    "specialty": "gastroenterology",
    "question": "Is an endoscopy covered as day care under Meridian?",
    "keywords": [
      "endoscopy",
      "day care",
      "day-care",
      "meridian",
      "covered",
      "polyp"
    ],
    "answer": "It depends on whether a treatment step is done.\nMeridian's day-care list includes diagnostic and therapeutic endoscopy when it includes a treatment step, such as removal of a polyp, banding or dilatation.\nAn endoscopy done only for diagnosis, with no treatment step, is an outpatient test and is not payable as day care.\nSo the report should state clearly which treatment step was done.",
    "citations": [
      {
        "docId": "pol-meridian",
        "title": "Meridian General Insurance: Hospitalisation Policy Wording",
        "section": "4. Day-care procedures",
        "page": 2,
        "quote": "Diagnostic and therapeutic endoscopy when it includes a treatment step such as removal of a polyp, banding or dilatation."
      },
      {
        "docId": "pol-meridian",
        "title": "Meridian General Insurance: Hospitalisation Policy Wording",
        "section": "4. Day-care procedures",
        "page": 2,
        "quote": "An endoscopy done only for diagnosis, with no treatment step, is an outpatient test and is not payable as day care."
      }
    ],
    "scope": [
      "InsurerPolicy"
    ]
  },
  {
    "id": "ans-ent-1",
    "cohort": "doctor",
    "specialty": "ent",
    "question": "Is there a waiting period for tonsil or sinus surgery under Meridian?",
    "keywords": [
      "waiting period",
      "tonsil",
      "sinus",
      "meridian",
      "adenoids",
      "tonsillectomy"
    ],
    "answer": "Yes. Meridian applies a 24-month waiting period to a list of specified diseases, which includes surgery of the tonsils, adenoids and sinuses.\nWaiting periods are counted from the start date of the first policy, provided the policy has been renewed without a break. That date is printed on the e-card and must be entered on the pre-authorisation form.\nPlease check the first policy date before you plan the surgery as a cashless case.",
    "citations": [
      {
        "docId": "pol-meridian",
        "title": "Meridian General Insurance: Hospitalisation Policy Wording",
        "section": "1. Waiting periods",
        "page": 1,
        "quote": "Specified diseases: a waiting period of 24 months applies to cataract, hernia, piles, gall bladder and kidney stones, joint replacement unless needed because of an accident, and surgery of the tonsils, adenoids and sinuses."
      },
      {
        "docId": "pol-meridian",
        "title": "Meridian General Insurance: Hospitalisation Policy Wording",
        "section": "1. Waiting periods",
        "page": 1,
        "quote": "Waiting periods are counted from the start date of the first policy, provided the policy has been renewed without a break."
      }
    ],
    "scope": [
      "InsurerPolicy"
    ]
  },
  {
    "id": "ans-ent-2",
    "cohort": "doctor",
    "specialty": "ent",
    "question": "Which documents are needed for a cochlear implant case?",
    "keywords": [
      "cochlear",
      "implant",
      "audiology",
      "documents",
      "prior approval",
      "ent"
    ],
    "answer": "Under Orbit's rules, cochlear implants need prior approval. Send the audiology reports and the implant quotation with the request.\nAs for every implant, the invoice, the sticker with batch or serial number, and the patient's UHID must be recorded and attached to the claim. An implant without a sticker is not payable.\nWhere a government price ceiling applies to an implant, the bill must not be above that ceiling.",
    "citations": [
      {
        "docId": "pol-orbit",
        "title": "Orbit Health Insurance: Cashless Policy Wording and Pre-authorisation Rules",
        "section": "7.1 Implants and price caps",
        "page": 5,
        "quote": "Cochlear implants and heart valves need prior approval, with the audiology or echocardiography reports and the implant quotation."
      },
      {
        "docId": "pol-orbit",
        "title": "Orbit Health Insurance: Cashless Policy Wording and Pre-authorisation Rules",
        "section": "7.1 Implants and price caps",
        "page": 5,
        "quote": "For every implant, the invoice, the sticker with batch or serial number, and the patient's UHID must be recorded and attached to the claim; an implant without a sticker is not payable."
      }
    ],
    "scope": [
      "InsurerPolicy"
    ]
  },
  {
    "id": "ans-neurology-1",
    "cohort": "doctor",
    "specialty": "neurology",
    "question": "What fall precautions apply after a stroke or seizure?",
    "keywords": [
      "stroke",
      "seizure",
      "fall precautions",
      "fall",
      "seizures",
      "precautions"
    ],
    "answer": "A patient admitted with a stroke, a seizure in the last 48 hours, or new confusion is treated as high risk for the first 72 hours, whatever the score.\n1. High-risk precautions apply: yellow wrist band, both bed rails up, bed at lowest height, no walking to the toilet alone, hourly rounds.\n2. For seizures: padded bed rails, with suction and oxygen ready at the bedside.\n3. For stroke: the physiotherapist assesses the patient before the first attempt to stand, and the first walk is always with two staff.",
    "citations": [
      {
        "docId": "sop-falls",
        "title": "Fall Risk Assessment and Prevention",
        "section": "4.1 Patients with stroke, seizures or sedation",
        "page": 2,
        "quote": "A patient admitted with a stroke, a seizure in the last 48 hours, or new confusion is treated as high risk for the first 72 hours whatever the score."
      },
      {
        "docId": "sop-falls",
        "title": "Fall Risk Assessment and Prevention",
        "section": "4.1 Patients with stroke, seizures or sedation",
        "page": 2,
        "quote": "The physiotherapist assesses stroke patients before the first attempt to stand, and the first walk is always with two staff."
      }
    ],
    "scope": [
      "SOP"
    ]
  },
  {
    "id": "ans-neurology-2",
    "cohort": "doctor",
    "specialty": "neurology",
    "question": "What is the PM-JAY package for acute ischaemic stroke?",
    "keywords": [
      "stroke",
      "ischaemic",
      "ischemic",
      "pm-jay",
      "pmjay",
      "package",
      "mg-058"
    ],
    "answer": "In the PM-JAY-style extract, the demo code is MG-058 Acute ischaemic stroke, conservative management: ₹2,100 per day in a general ward or ₹4,500 per day in intensive care. A CT or MRI brain report is needed.\nMedical packages are approved for a stated number of days. A longer stay needs an extension request with clinical notes.\nRates and codes in this extract are demo values and must be checked on the scheme's transaction system before a request is raised.",
    "citations": [
      {
        "docId": "pmjay-packages",
        "title": "PM-JAY-style Health Benefit Packages (extract)",
        "section": "4. Medical packages (extract)",
        "page": 2,
        "quote": "MG-058 Acute ischaemic stroke, conservative management: ₹2,100 per day in a general ward or ₹4,500 per day in intensive care; a CT or MRI brain report is needed."
      },
      {
        "docId": "pmjay-packages",
        "title": "PM-JAY-style Health Benefit Packages (extract)",
        "section": "4. Medical packages (extract)",
        "page": 2,
        "quote": "Medical packages are approved for a stated number of days and need an extension request with clinical notes for a longer stay."
      },
      {
        "docId": "pmjay-packages",
        "title": "PM-JAY-style Health Benefit Packages (extract)",
        "section": "9. Guidance note for hospital staff",
        "page": 4,
        "quote": "Rates and codes here are demo values and must be checked on the scheme's transaction system before a request is raised."
      }
    ],
    "scope": [
      "PackageList"
    ]
  },
  {
    "id": "ans-orthopaedics-1",
    "cohort": "doctor",
    "specialty": "orthopaedics",
    "question": "What is Orbit's implant price cap for a knee or hip replacement?",
    "keywords": [
      "implant",
      "price cap",
      "cap",
      "knee",
      "hip",
      "orbit",
      "implant cap"
    ],
    "answer": "Orbit pays implants at the invoice price or the cap, whichever is lower.\n1. Primary knee implant: ₹1,10,000 per knee.\n2. Primary hip implant: ₹1,25,000.\nWhere a government price ceiling applies, the bill must not be above it. The invoice, the sticker with batch or serial number, and the patient's UHID must be attached to the claim; an implant without a sticker is not payable. The batch number on the sticker must match the operation note.",
    "citations": [
      {
        "docId": "pol-orbit",
        "title": "Orbit Health Insurance: Cashless Policy Wording and Pre-authorisation Rules",
        "section": "7.1 Implants and price caps",
        "page": 5,
        "quote": "Implants are payable at the invoice price or the cap, whichever is lower: ₹1,10,000 for a primary knee implant per knee, ₹1,25,000 for a primary hip implant"
      },
      {
        "docId": "pol-orbit",
        "title": "Orbit Health Insurance: Cashless Policy Wording and Pre-authorisation Rules",
        "section": "7.1 Implants and price caps",
        "page": 5,
        "quote": "For every implant, the invoice, the sticker with batch or serial number, and the patient's UHID must be recorded and attached to the claim; an implant without a sticker is not payable."
      }
    ],
    "scope": [
      "InsurerPolicy"
    ]
  },
  {
    "id": "ans-orthopaedics-2",
    "cohort": "doctor",
    "specialty": "orthopaedics",
    "question": "Is there a waiting period for joint replacement under Meridian?",
    "keywords": [
      "waiting period",
      "joint replacement",
      "meridian",
      "24 months",
      "accident",
      "joint"
    ],
    "answer": "Yes. Joint replacement is on Meridian's list of specified diseases with a 24-month waiting period, unless the replacement is needed because of an accident.\nThe period is counted from the start date of the first policy, provided the policy has been renewed without a break. Enter that date, printed on the e-card, on the pre-authorisation form.\nIf the joint problem is a pre-existing disease, treatment is covered only after 36 months of continuous cover.",
    "citations": [
      {
        "docId": "pol-meridian",
        "title": "Meridian General Insurance: Hospitalisation Policy Wording",
        "section": "1. Waiting periods",
        "page": 1,
        "quote": "Specified diseases: a waiting period of 24 months applies to cataract, hernia, piles, gall bladder and kidney stones, joint replacement unless needed because of an accident, and surgery of the tonsils, adenoids and sinuses."
      },
      {
        "docId": "pol-meridian",
        "title": "Meridian General Insurance: Hospitalisation Policy Wording",
        "section": "2. Pre-existing diseases",
        "page": 1,
        "quote": "Treatment of a pre-existing disease and its direct complications is covered only after 36 months of continuous cover."
      }
    ],
    "scope": [
      "InsurerPolicy"
    ]
  }
];
