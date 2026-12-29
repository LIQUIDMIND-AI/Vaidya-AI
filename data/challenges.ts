import type { Challenge } from "@/lib/types";

// "Spot the error" challenges for the training arena (FR-17). Synthetic demo content.
// Each draft has exactly one planted mistake; the source quote is a verbatim substring of the cited section.

export const challenges: Challenge[] = [
  {
    "id": "ch-doctor-1",
    "cohort": "doctor",
    "title": "The missing allergy",
    "scenario": "Mr Ramesh Hegde, 58, is going home after treatment for cellulitis. His admission record lists an allergy to sulfa drugs (skin rash).",
    "draftTitle": "Discharge summary (AI draft)",
    "segments": [
      {
        "id": "s1",
        "label": "Diagnosis",
        "text": "Cellulitis of the right lower leg, resolved. Type 2 diabetes mellitus."
      },
      {
        "id": "s2",
        "label": "Allergies",
        "text": "No known allergies."
      },
      {
        "id": "s3",
        "label": "Medicines on discharge",
        "text": "Amoxicillin-clavulanate 625 mg three times a day for 5 more days; metformin 500 mg twice a day."
      },
      {
        "id": "s4",
        "label": "Follow-up",
        "text": "General Medicine OPD on 14-Nov-2026 with a fasting blood sugar report."
      },
      {
        "id": "s5",
        "label": "Warning signs",
        "text": "Return at once for fever, spreading redness or pus. Emergency number given."
      }
    ],
    "errorSegmentId": "s2",
    "explanation": "The admission record shows a sulfa allergy, but the draft says there are none. A summary that drops a known allergy can lead to the patient being given that medicine later.",
    "correction": "Allergies: Sulfa drugs (skin rash), as recorded on admission.",
    "source": {
      "docId": "sop-discharge",
      "title": "Discharge Process and Discharge Summary",
      "section": "3. Contents of the discharge summary",
      "page": 2,
      "quote": "All known allergies, drug and food, copied from the admission record; if there are none, the summary states 'No known allergies'."
    }
  },
  {
    "id": "ch-doctor-2",
    "cohort": "doctor",
    "title": "Count the daily dose",
    "scenario": "Mrs Sunita Patil, 46, weight 62 kg, is admitted with dengue fever. She has no liver disease. Review the AI-drafted orders.",
    "draftTitle": "Medication orders (AI draft)",
    "segments": [
      {
        "id": "s1",
        "label": "Fluids",
        "text": "Oral fluids 3 litres a day; intravenous normal saline if oral intake is poor."
      },
      {
        "id": "s2",
        "label": "Monitoring",
        "text": "Platelet count and haematocrit daily; vital signs every 4 hours."
      },
      {
        "id": "s3",
        "label": "Avoid",
        "text": "No NSAIDs and no intramuscular injections."
      },
      {
        "id": "s4",
        "label": "Fever",
        "text": "Paracetamol 1 g by mouth every 4 hours round the clock (6 doses a day)."
      }
    ],
    "errorSegmentId": "s4",
    "explanation": "1 g every 4 hours round the clock adds up to 6 g in 24 hours. The adult maximum is 4 g in 24 hours.",
    "correction": "Paracetamol 650 mg to 1 g every 6 hours when needed, not more than 4 g in 24 hours.",
    "source": {
      "docId": "formulary",
      "title": "Sunrise Hospital Formulary and High-alert Medicines List",
      "section": "8. Paracetamol: maximum daily dose",
      "page": 4,
      "quote": "The maximum dose of paracetamol for an adult is 4 g in 24 hours from all sources, with at least 4 hours between doses."
    }
  },
  {
    "id": "ch-doctor-3",
    "cohort": "doctor",
    "title": "Pain relief on a blood thinner",
    "scenario": "Mr Abdul Kareem, 67, takes warfarin for atrial fibrillation. He has come to OPD with knee pain from osteoarthritis.",
    "draftTitle": "OPD consultation note (AI draft)",
    "segments": [
      {
        "id": "s1",
        "label": "Complaint",
        "text": "Pain in the right knee for 3 weeks, worse on climbing stairs."
      },
      {
        "id": "s2",
        "label": "Current medicines",
        "text": "Warfarin 3 mg at night (last INR 2.4); amlodipine 5 mg once a day."
      },
      {
        "id": "s3",
        "label": "Assessment",
        "text": "Osteoarthritis of the right knee. No swelling, no injury."
      },
      {
        "id": "s4",
        "label": "Prescription",
        "text": "Diclofenac 50 mg twice a day after food for 7 days."
      },
      {
        "id": "s5",
        "label": "Advice",
        "text": "Physiotherapy referral; review in 2 weeks."
      }
    ],
    "errorSegmentId": "s4",
    "explanation": "Diclofenac is an NSAID. Given with warfarin it increases the risk of serious bleeding, and the formulary says to avoid the combination.",
    "correction": "Paracetamol 650 mg up to three times a day for pain; no NSAIDs while on warfarin.",
    "source": {
      "docId": "formulary",
      "title": "Sunrise Hospital Formulary and High-alert Medicines List",
      "section": "5. Key interaction warnings",
      "page": 3,
      "quote": "Warfarin with NSAIDs such as diclofenac, ibuprofen or aspirin for pain increases the risk of serious bleeding; avoid the combination and use paracetamol for pain."
    }
  },
  {
    "id": "ch-doctor-4",
    "cohort": "doctor",
    "title": "First-line or restricted?",
    "scenario": "Mr Gopal Krishna, 54, is admitted to the ward with community-acquired pneumonia. CURB-65 score is 2. No drug allergies, no recent hospital stay, no need for ICU.",
    "draftTitle": "Admission note: plan (AI draft)",
    "segments": [
      {
        "id": "s1",
        "label": "Assessment",
        "text": "Moderate community-acquired pneumonia, CURB-65 score 2, SpO2 93% on room air."
      },
      {
        "id": "s2",
        "label": "Investigations",
        "text": "Chest X-ray done. Sputum and blood cultures sent before the first dose."
      },
      {
        "id": "s3",
        "label": "Antibiotics",
        "text": "Intravenous meropenem 1 g every 8 hours as first-line therapy."
      },
      {
        "id": "s4",
        "label": "Timing",
        "text": "First dose to be given within 4 hours of arrival."
      },
      {
        "id": "s5",
        "label": "Review",
        "text": "Review at 48 to 72 hours with the culture report for a switch to oral."
      }
    ],
    "errorSegmentId": "s3",
    "explanation": "Meropenem is a restricted antibiotic and is not first-line for CAP. For a CURB-65 score of 2 the policy gives a different regimen.",
    "correction": "Intravenous amoxicillin-clavulanate 1.2 g every 8 hours plus oral azithromycin 500 mg once a day.",
    "source": {
      "docId": "sop-antibiotic",
      "title": "Antibiotic Policy and Antimicrobial Stewardship",
      "section": "3. Community-acquired pneumonia (CAP): empirical therapy",
      "page": 2,
      "quote": "Moderate CAP admitted to the ward (CURB-65 score 2): intravenous amoxicillin-clavulanate 1.2 g every 8 hours plus oral azithromycin 500 mg once a day."
    }
  },
  {
    "id": "ch-doctor-5",
    "cohort": "doctor",
    "title": "Check the kidneys first",
    "scenario": "Mrs Kamala Bai, 71, has type 2 diabetes and chronic kidney disease. Today's eGFR is 26 ml/min. A contrast CT of the abdomen is being considered.",
    "draftTitle": "Ward round note (AI draft)",
    "segments": [
      {
        "id": "s1",
        "label": "Diabetes medicines",
        "text": "Continue metformin 1 g twice a day."
      },
      {
        "id": "s2",
        "label": "Kidney function",
        "text": "Creatinine 2.1 mg/dL, eGFR 26 ml/min (today)."
      },
      {
        "id": "s3",
        "label": "Contrast CT",
        "text": "Only after the radiologist and consultant discuss and record the decision."
      },
      {
        "id": "s4",
        "label": "Pain relief",
        "text": "Paracetamol when needed; NSAIDs avoided."
      }
    ],
    "errorSegmentId": "s1",
    "explanation": "Her eGFR is 26 ml/min. The formulary says metformin is stopped when the eGFR is below 30 ml/min.",
    "correction": "Stop metformin; ask the consultant or nephrologist for a different diabetes plan.",
    "source": {
      "docId": "formulary",
      "title": "Sunrise Hospital Formulary and High-alert Medicines List",
      "section": "6. Metformin, contrast studies and kidney function",
      "page": 3,
      "quote": "Metformin is stopped when the eGFR is below 30 ml/min, and is not restarted until the nephrologist or treating consultant advises."
    }
  },
  {
    "id": "ch-surgeon-1",
    "cohort": "surgeon",
    "title": "Which knee?",
    "scenario": "Mrs Lakshmi Devi, 64, is listed for a total knee replacement. The consent form, the X-ray report and the surgeon's case sheet all say RIGHT knee.",
    "draftTitle": "Pre-operative summary for pre-auth and OT list (AI draft)",
    "segments": [
      {
        "id": "s1",
        "label": "Diagnosis",
        "text": "Severe osteoarthritis of the right knee; conservative treatment failed over 8 months."
      },
      {
        "id": "s2",
        "label": "Procedure",
        "text": "Primary total knee replacement, LEFT knee."
      },
      {
        "id": "s3",
        "label": "Implant",
        "text": "Cemented primary knee system; size to be confirmed in theatre."
      },
      {
        "id": "s4",
        "label": "Prophylaxis",
        "text": "Cefazolin 2 g intravenously within 60 minutes before the incision."
      },
      {
        "id": "s5",
        "label": "Post-op bed",
        "text": "Ward 4A bed held; physiotherapy from day 1."
      }
    ],
    "errorSegmentId": "s2",
    "explanation": "The consent, X-ray and case sheet say right knee, but the draft says left. A wrong side is a patient safety risk, and the insurer also holds the request when the side does not match.",
    "correction": "Procedure: Primary total knee replacement, RIGHT knee.",
    "source": {
      "docId": "pol-orbit",
      "title": "Orbit Health Insurance: Cashless Policy Wording and Pre-authorisation Rules",
      "section": "3.1 Diagnosis consistency",
      "page": 2,
      "quote": "The planned procedure and the side of the body, left or right, must be the same on the form, the case sheet and the consent."
    }
  },
  {
    "id": "ch-surgeon-2",
    "cohort": "surgeon",
    "title": "Timing the first dose",
    "scenario": "Mr Mohan Rao, 49, is posted for laparoscopic cholecystectomy. Skin incision is planned for 09:00.",
    "draftTitle": "Pre-operative orders (AI draft)",
    "segments": [
      {
        "id": "s1",
        "label": "Procedure",
        "text": "Laparoscopic cholecystectomy under general anaesthesia."
      },
      {
        "id": "s2",
        "label": "Antibiotic",
        "text": "Cefazolin 2 g intravenously with metronidazole 500 mg."
      },
      {
        "id": "s3",
        "label": "Timing",
        "text": "Give the dose in the ward at 06:30, before shifting to theatre."
      },
      {
        "id": "s4",
        "label": "Repeat dose",
        "text": "Repeat if surgery lasts longer than 4 hours."
      },
      {
        "id": "s5",
        "label": "Stop",
        "text": "Stop within 24 hours after surgery."
      }
    ],
    "errorSegmentId": "s3",
    "explanation": "06:30 is 2 hours 30 minutes before a 09:00 incision. The dose must be given within 60 minutes before the skin incision to work.",
    "correction": "Give the dose in theatre between 08:00 and 09:00, within 60 minutes before the incision.",
    "source": {
      "docId": "sop-antibiotic",
      "title": "Antibiotic Policy and Antimicrobial Stewardship",
      "section": "4. Surgical antibiotic prophylaxis",
      "page": 3,
      "quote": "Give the prophylactic antibiotic within 60 minutes before the skin incision; the anaesthetist records the time of the dose on the surgical safety checklist."
    }
  },
  {
    "id": "ch-surgeon-3",
    "cohort": "surgeon",
    "title": "Read the sticker",
    "scenario": "Dr Vikram Shetty dictated an operation note for Mr Suresh Babu's right hip replacement. The implant sticker in the OT register reads batch HP-48213.",
    "draftTitle": "Operation note (AI draft from dictation)",
    "segments": [
      {
        "id": "s1",
        "label": "Procedure",
        "text": "Primary total hip replacement, right, uncemented."
      },
      {
        "id": "s2",
        "label": "Findings",
        "text": "Advanced arthritis of the right hip with loss of joint space."
      },
      {
        "id": "s3",
        "label": "Blood loss",
        "text": "About 350 ml; no transfusion."
      },
      {
        "id": "s4",
        "label": "Post-op plan",
        "text": "Walk with a walker on day 1; clot prevention as per protocol."
      },
      {
        "id": "s5",
        "label": "Implant",
        "text": "Acetabular cup 52 mm, stem size 3; batch number HP-48231."
      }
    ],
    "errorSegmentId": "s5",
    "explanation": "The sticker says HP-48213 but the note says HP-48231: two digits are swapped. The insurer needs the batch number on the sticker to match the operation note, and a recall trace depends on it.",
    "correction": "Implant: Acetabular cup 52 mm, stem size 3; batch number HP-48213.",
    "source": {
      "docId": "pol-orbit",
      "title": "Orbit Health Insurance: Cashless Policy Wording and Pre-authorisation Rules",
      "section": "4.4 Joint replacement",
      "page": 3,
      "quote": "The final bill must carry the implant invoice and the implant sticker showing the batch number; the batch number on the sticker must match the operation note."
    }
  },
  {
    "id": "ch-surgeon-4",
    "cohort": "surgeon",
    "title": "How long is prophylaxis?",
    "scenario": "Mrs Fatima Begum, 61, is on day 0 after an uncomplicated total knee replacement. There are no signs of infection. A drain is in place.",
    "draftTitle": "Post-operative orders (AI draft)",
    "segments": [
      {
        "id": "s1",
        "label": "Antibiotics",
        "text": "Continue cefazolin 1 g intravenously every 8 hours for 5 days, until the drain is removed."
      },
      {
        "id": "s2",
        "label": "Pain",
        "text": "Paracetamol 1 g every 6 hours; ice packs to the knee."
      },
      {
        "id": "s3",
        "label": "Clot prevention",
        "text": "Enoxaparin 40 mg once a day from tomorrow morning; calf exercises."
      },
      {
        "id": "s4",
        "label": "Mobilisation",
        "text": "Walk with a walker and the physiotherapist on day 1."
      },
      {
        "id": "s5",
        "label": "Fall risk",
        "text": "High risk for 24 hours after spinal anaesthetic: yellow band, bed rails up."
      }
    ],
    "errorSegmentId": "s1",
    "explanation": "Prophylactic antibiotics stop within 24 hours after surgery. A drain still in place is not a reason to continue them.",
    "correction": "Cefazolin to stop within 24 hours after surgery; no further antibiotics unless an infection is documented.",
    "source": {
      "docId": "sop-antibiotic",
      "title": "Antibiotic Policy and Antimicrobial Stewardship",
      "section": "4.1 Prophylaxis: choice of agent and duration",
      "page": 3,
      "quote": "Stop prophylactic antibiotics within 24 hours after surgery; continuing them because a drain or catheter is still in place is not permitted."
    }
  },
  {
    "id": "ch-surgeon-5",
    "cohort": "surgeon",
    "title": "When does he come back?",
    "scenario": "Mr Naveen Gowda, 38, is going home 2 days after an open inguinal hernia repair with mesh. The surgeon's note says: wound check and suture removal in Surgery OPD on 21-Nov-2026.",
    "draftTitle": "Discharge summary (AI draft)",
    "segments": [
      {
        "id": "s1",
        "label": "Procedure",
        "text": "Open mesh repair of right inguinal hernia on 09-Nov-2026."
      },
      {
        "id": "s2",
        "label": "Allergies",
        "text": "No known allergies."
      },
      {
        "id": "s3",
        "label": "Medicines on discharge",
        "text": "Paracetamol 650 mg three times a day for 5 days; pantoprazole 40 mg once a day for 5 days."
      },
      {
        "id": "s4",
        "label": "Follow-up",
        "text": "No follow-up visit needed; come only if there is a problem."
      },
      {
        "id": "s5",
        "label": "Warning signs",
        "text": "Return at once for fever, wound discharge, swelling or severe pain."
      }
    ],
    "errorSegmentId": "s4",
    "explanation": "The surgeon planned a wound check and suture removal on 21-Nov-2026. The draft tells the patient no visit is needed, so the sutures would be missed.",
    "correction": "Follow-up: Surgery OPD on 21-Nov-2026 with Dr Vikram Shetty's team for wound check and suture removal.",
    "source": {
      "docId": "sop-discharge",
      "title": "Discharge Process and Discharge Summary",
      "section": "3. Contents of the discharge summary",
      "page": 2,
      "quote": "The follow-up plan with the date, the clinic, the doctor to be seen, and any tests or reports to bring."
    }
  },
  {
    "id": "ch-nurse-1",
    "cohort": "nurse",
    "title": "The dose that was not given",
    "scenario": "End of the morning shift in Ward 3B. Mr Joseph Mathew, bed 14, is on day 2 of pneumonia treatment. His 14:00 intravenous antibiotic was NOT given because the cannula came out; a new cannula is still awaited.",
    "draftTitle": "SBAR handover (AI draft)",
    "segments": [
      {
        "id": "s1",
        "label": "Situation",
        "text": "Bed 14, Mr Joseph Mathew, 66, pneumonia day 2, on oxygen 2 L/min, SpO2 95%."
      },
      {
        "id": "s2",
        "label": "Background",
        "text": "Diabetic. On intravenous amoxicillin-clavulanate every 8 hours. No known allergies."
      },
      {
        "id": "s3",
        "label": "Assessment",
        "text": "No fever since morning, eating well, vital signs stable."
      },
      {
        "id": "s4",
        "label": "Recommendation",
        "text": "All medicines given as charted. Continue the same plan; repeat blood sugar at 18:00."
      }
    ],
    "errorSegmentId": "s4",
    "explanation": "The 14:00 antibiotic was not given, but the handover says all medicines were given. The next nurse would not know a dose is overdue.",
    "correction": "Recommendation: 14:00 antibiotic NOT given (cannula out). Needs a new cannula and the dose given at once; doctor informed. Repeat blood sugar at 18:00.",
    "source": {
      "docId": "nabh-mom",
      "title": "NABH-style Standards: Management of Medication (MOM)",
      "section": "MOM 6: Administration and missed doses",
      "page": 3,
      "quote": "Every delayed or omitted dose is stated in the shift handover so that the next nurse can act on it."
    }
  },
  {
    "id": "ch-nurse-2",
    "cohort": "nurse",
    "title": "Ten times too much",
    "scenario": "Doctor's order for Mrs Savitri Amma, bed 7: regular insulin 6 units under the skin before lunch. Her blood sugar at 12:30 is 212 mg/dL.",
    "draftTitle": "Medicine round entry (AI draft from voice)",
    "segments": [
      {
        "id": "s1",
        "label": "Patient check",
        "text": "Name and UHID checked against the medication chart."
      },
      {
        "id": "s2",
        "label": "Dose",
        "text": "Regular insulin 60 units."
      },
      {
        "id": "s3",
        "label": "Route and time",
        "text": "Under the skin, before lunch, 12:45."
      },
      {
        "id": "s4",
        "label": "Blood sugar",
        "text": "212 mg/dL at 12:30."
      },
      {
        "id": "s5",
        "label": "Double check",
        "text": "Second nurse to check independently and sign."
      }
    ],
    "errorSegmentId": "s2",
    "explanation": "The order is for 6 units; the draft says 60 units, ten times the dose. Insulin is a high-alert medicine and this is the kind of error the double check exists to catch.",
    "correction": "Dose: Regular insulin 6 units, checked by two nurses against the order.",
    "source": {
      "docId": "nabh-mom",
      "title": "NABH-style Standards: Management of Medication (MOM)",
      "section": "MOM 3: High-alert medicines",
      "page": 2,
      "quote": "Two qualified staff independently check the patient, medicine, dose, rate and route before every dose of a high-alert medicine, and both sign the chart."
    }
  },
  {
    "id": "ch-nurse-3",
    "cohort": "nurse",
    "title": "Rails up or down?",
    "scenario": "Mr Hanumanthappa, 78, was admitted after a fall at home. His fall risk score on admission is 55. He uses a walker and has an intravenous line.",
    "draftTitle": "Nursing care plan: falls (AI draft)",
    "segments": [
      {
        "id": "s1",
        "label": "Category",
        "text": "Score 55: high risk. Yellow wrist band and bedside sign applied."
      },
      {
        "id": "s2",
        "label": "Toilet",
        "text": "Not to walk to the toilet alone; attender within arm's reach."
      },
      {
        "id": "s3",
        "label": "Bed",
        "text": "Bed at lowest height; bed rails kept down so that he can get up on his own."
      },
      {
        "id": "s4",
        "label": "Rounds",
        "text": "Hourly rounds for pain, position, toilet needs and call bell."
      },
      {
        "id": "s5",
        "label": "Family",
        "text": "Precautions explained to his son in Kannada and recorded."
      }
    ],
    "errorSegmentId": "s3",
    "explanation": "He is high risk (score 45 or above). For high-risk patients both bed rails stay up at all times; leaving them down invites him to get up alone.",
    "correction": "Bed: lowest height, both bed rails up at all times, wheels locked.",
    "source": {
      "docId": "sop-falls",
      "title": "Fall Risk Assessment and Prevention",
      "section": "4. Precautions for high-risk patients",
      "page": 2,
      "quote": "Keep both bed rails up at all times and the bed wheels locked; keep the bed at its lowest height."
    }
  },
  {
    "id": "ch-nurse-4",
    "cohort": "nurse",
    "title": "How soon is soon enough?",
    "scenario": "Staff nurse Rekha pricked her finger with a used needle at 10:15. The AI has drafted the incident summary and next steps.",
    "draftTitle": "Sharps injury: summary and next steps (AI draft)",
    "segments": [
      {
        "id": "s1",
        "label": "First aid",
        "text": "Washed with soap and running water for 5 minutes; wound not squeezed."
      },
      {
        "id": "s2",
        "label": "Reporting",
        "text": "Reported to the casualty medical officer at 10:40."
      },
      {
        "id": "s3",
        "label": "Source patient",
        "text": "Known patient; sample for HIV, hepatitis B and hepatitis C after consent."
      },
      {
        "id": "s4",
        "label": "Follow-up",
        "text": "Blood tests at 6 weeks, 3 months and 6 months."
      },
      {
        "id": "s5",
        "label": "PEP",
        "text": "If advised, PEP can be started any time in the next 7 days, once the source patient's report is back."
      }
    ],
    "errorSegmentId": "s5",
    "explanation": "PEP works only if started early. The protocol says ideally within 2 hours and not later than 72 hours, without waiting for the source result.",
    "correction": "PEP: if advised, take the first dose at once (ideally within 2 hours, not later than 72 hours); do not wait for the source report.",
    "source": {
      "docId": "sop-needlestick",
      "title": "Needle-stick Injury and Post-exposure Protocol",
      "section": "5. Post-exposure prophylaxis (PEP)",
      "page": 2,
      "quote": "When PEP for HIV is advised, the first dose should be taken as early as possible, ideally within 2 hours of the exposure, and not later than 72 hours."
    }
  },
  {
    "id": "ch-nurse-5",
    "cohort": "nurse",
    "title": "An order on the phone",
    "scenario": "At 02:10, Dr Kiran phones Ward 3B about Mr Prakash Jain, bed 9, whose potassium is 3.1 mmol/L. The patient is stable, there is no emergency, and the doctor is in the building. Potassium chloride is on the high-alert list.",
    "draftTitle": "Telephone order entry (AI draft)",
    "segments": [
      {
        "id": "s1",
        "label": "Call",
        "text": "02:10, call from Dr Kiran about bed 9."
      },
      {
        "id": "s2",
        "label": "Order",
        "text": "Inj. potassium chloride 40 mmol in 1 litre normal saline over 8 hours by infusion pump."
      },
      {
        "id": "s3",
        "label": "Action",
        "text": "Telephone order accepted and infusion started; doctor to countersign in the morning."
      },
      {
        "id": "s4",
        "label": "Monitoring",
        "text": "Repeat potassium after the infusion; ECG monitoring."
      }
    ],
    "errorSegmentId": "s3",
    "explanation": "Potassium chloride is a high-alert medicine and this is not an emergency. Verbal and telephone orders are not accepted for high-alert medicines.",
    "correction": "Action: ask Dr Kiran to write or enter the order; start only after the written order and an independent double check.",
    "source": {
      "docId": "nabh-mom",
      "title": "NABH-style Standards: Management of Medication (MOM)",
      "section": "MOM 5: Verbal and telephone orders",
      "page": 3,
      "quote": "Verbal orders are not accepted for high-alert medicines, chemotherapy or narcotics, except during resuscitation or another life-threatening emergency."
    }
  },
  {
    "id": "ch-frontdesk-1",
    "cohort": "frontdesk",
    "title": "Seen her before?",
    "scenario": "New registration for Mrs Shanthamma R, born 12-Mar-1961, phone ending 4410. The system already has a Shanthamma R, born 12-Mar-1961, same phone number, UHID SR-104552.",
    "draftTitle": "Registration from document scan (AI draft)",
    "segments": [
      {
        "id": "s1",
        "label": "Name",
        "text": "Shanthamma R (confidence: high)."
      },
      {
        "id": "s2",
        "label": "Date of birth and phone",
        "text": "12-Mar-1961; phone ending 4410."
      },
      {
        "id": "s3",
        "label": "Payer",
        "text": "ClearPath TPA, member ID CP-88213-02."
      },
      {
        "id": "s4",
        "label": "Duplicate check",
        "text": "No similar patient found. New UHID SR-118907 created."
      },
      {
        "id": "s5",
        "label": "Documents",
        "text": "Photo identity card and e-card scanned."
      }
    ],
    "errorSegmentId": "s4",
    "explanation": "A record with the same name, date of birth and phone already exists. A second UHID splits her history and claims under a duplicate UHID are returned.",
    "correction": "Duplicate check: possible match with UHID SR-104552. Confirm with the patient and use the existing UHID.",
    "source": {
      "docId": "pol-clearpath",
      "title": "ClearPath TPA: Claim Submission Guidelines for Network Hospitals",
      "section": "2. Pre-authorisation form: Part A (patient and policy details)",
      "page": 1,
      "quote": "The hospital must search for an existing UHID before registering the patient; claims raised under a duplicate UHID for the same person are returned."
    }
  },
  {
    "id": "ch-frontdesk-2",
    "cohort": "frontdesk",
    "title": "Digit by digit",
    "scenario": "The Orbit e-card scanned at the counter shows: Arun Kumar S, age 44, policy number ORB-4471-2291.",
    "draftTitle": "Cashless request: patient details (AI draft)",
    "segments": [
      {
        "id": "s1",
        "label": "Policy number",
        "text": "ORB-4417-2291."
      },
      {
        "id": "s2",
        "label": "Name",
        "text": "Arun Kumar S."
      },
      {
        "id": "s3",
        "label": "Age",
        "text": "44 years."
      },
      {
        "id": "s4",
        "label": "Documents",
        "text": "Photo identity card and e-card attached."
      },
      {
        "id": "s5",
        "label": "ABHA",
        "text": "Not available (optional)."
      }
    ],
    "errorSegmentId": "s1",
    "explanation": "The e-card says ORB-4471-2291; the draft has ORB-4417-2291. The portal rejects a request with a wrong policy number.",
    "correction": "Policy number: ORB-4471-2291, exactly as on the e-card.",
    "source": {
      "docId": "pol-orbit",
      "title": "Orbit Health Insurance: Cashless Policy Wording and Pre-authorisation Rules",
      "section": "3.2 Identity and policy documents",
      "page": 2,
      "quote": "The name, age and policy number on the form must match the e-card exactly; a request with a wrong policy number is rejected by the portal."
    }
  },
  {
    "id": "ch-frontdesk-3",
    "cohort": "frontdesk",
    "title": "How long will approval take?",
    "scenario": "A patient's son asks on WhatsApp how long the insurer will take to approve cashless treatment for a planned surgery. All the documents are complete.",
    "draftTitle": "Reply to patient's family (AI draft)",
    "segments": [
      {
        "id": "s1",
        "label": "Greeting",
        "text": "Namaste. Thank you for contacting Sunrise Hospital."
      },
      {
        "id": "s2",
        "label": "Documents",
        "text": "Please bring the patient's photo identity card and the policy e-card."
      },
      {
        "id": "s3",
        "label": "Estimate",
        "text": "We will share an itemised cost estimate before admission."
      },
      {
        "id": "s4",
        "label": "Timeline",
        "text": "After we send the complete request, the insurer usually takes 3 to 4 working days to decide."
      },
      {
        "id": "s5",
        "label": "Help",
        "text": "Our TPA Desk will guide you at every step."
      }
    ],
    "errorSegmentId": "s4",
    "explanation": "The regulator requires a decision on a complete cashless request within 1 hour, not days. A wrong timeline may make the family delay the admission.",
    "correction": "Timeline: after we send the complete request, the insurer must give its decision within 1 hour.",
    "source": {
      "docId": "circ-cashless",
      "title": "Regulator Circular: Cashless Claim Timelines and Standard Forms (summary)",
      "section": "2. Pre-authorisation decision within 1 hour",
      "page": 1,
      "quote": "The insurer or TPA must decide on a cashless pre-authorisation request within 1 hour of receiving the complete request."
    }
  },
  {
    "id": "ch-frontdesk-4",
    "cohort": "frontdesk",
    "title": "One per cent a day",
    "scenario": "Mr Devraj Urs has an Orbit policy with a sum insured of ₹3,00,000. He asks which room he can take without any deduction. Orbit pays normal room rent up to 1% of the sum insured per day.",
    "draftTitle": "Room eligibility note (AI draft)",
    "segments": [
      {
        "id": "s1",
        "label": "Policy",
        "text": "Orbit Health Insurance; sum insured ₹3,00,000."
      },
      {
        "id": "s2",
        "label": "Eligible rent",
        "text": "Normal room with rent up to ₹6,000 per day."
      },
      {
        "id": "s3",
        "label": "Higher room",
        "text": "If he chooses a room above the eligible rent, other room-linked charges are reduced in proportion."
      },
      {
        "id": "s4",
        "label": "Not paid by insurer",
        "text": "Personal comfort items and attendant food."
      }
    ],
    "errorSegmentId": "s2",
    "explanation": "1% of ₹3,00,000 is ₹3,000 per day, not ₹6,000. Quoting the wrong limit leads to a proportionate deduction the family did not expect.",
    "correction": "Eligible rent: normal room with rent up to ₹3,000 per day.",
    "source": {
      "docId": "pol-orbit",
      "title": "Orbit Health Insurance: Cashless Policy Wording and Pre-authorisation Rules",
      "section": "5.1 Cost estimate",
      "page": 4,
      "quote": "Room rent is payable up to 1% of the sum insured per day for a normal room and 2% of the sum insured per day for intensive care."
    }
  },
  {
    "id": "ch-frontdesk-5",
    "cohort": "frontdesk",
    "title": "Cashless means cashless",
    "scenario": "Mrs Yellamma, 59, is a verified PM-JAY beneficiary being admitted for a covered package.",
    "draftTitle": "Admission checklist (AI draft)",
    "segments": [
      {
        "id": "s1",
        "label": "Documents",
        "text": "Scheme family card, photo identity card and ration card collected."
      },
      {
        "id": "s2",
        "label": "Verification",
        "text": "Identity confirmed at the scheme help desk."
      },
      {
        "id": "s3",
        "label": "Deposit",
        "text": "Collect an advance deposit of ₹2,000, to be refunded when the claim is paid."
      },
      {
        "id": "s4",
        "label": "Cover",
        "text": "₹5,00,000 per family per year, shared by the family."
      }
    ],
    "errorSegmentId": "s3",
    "explanation": "Treatment under the scheme is cashless. The hospital must not collect any deposit or advance from a beneficiary for a covered package.",
    "correction": "Deposit: none. No payment is collected for a covered package.",
    "source": {
      "docId": "pmjay-packages",
      "title": "PM-JAY-style Health Benefit Packages (extract)",
      "section": "2. Documents needed at registration",
      "page": 1,
      "quote": "Treatment under the scheme is cashless: the hospital must not collect any deposit, advance or other payment from the beneficiary for a covered package."
    }
  },
  {
    "id": "ch-caseworker-1",
    "cohort": "caseworker",
    "title": "Ready, or nearly ready?",
    "scenario": "Mr Venkatesh Murthy is a cashless patient under Meridian. His discharge summary was signed at 10:05 and the final bill was sent at 10:40. The final authorisation letter has NOT arrived yet.",
    "draftTitle": "Discharge readiness card (AI draft)",
    "segments": [
      {
        "id": "s1",
        "label": "Summary",
        "text": "Signed by the consultant at 10:05."
      },
      {
        "id": "s2",
        "label": "Medicines",
        "text": "Discharge medicines packed and labelled in Kannada."
      },
      {
        "id": "s3",
        "label": "Insurer",
        "text": "Final bill sent at 10:40; authorisation awaited."
      },
      {
        "id": "s4",
        "label": "Status",
        "text": "READY: the patient can leave now; the approval can be followed up later."
      },
      {
        "id": "s5",
        "label": "Transport",
        "text": "Son arriving at 12:30."
      }
    ],
    "errorSegmentId": "s4",
    "explanation": "The final authorisation letter has not come. A cashless patient is released only after it is received and any non-payable amount is settled.",
    "correction": "Status: BLOCKED, waiting for final insurer approval (owner: TPA Desk). Nudge the TPA Desk.",
    "source": {
      "docId": "sop-discharge",
      "title": "Discharge Process and Discharge Summary",
      "section": "6. Cashless final approval steps",
      "page": 3,
      "quote": "A cashless patient is released only after the final authorisation letter is received and any non-payable amount has been explained to the family and collected."
    }
  },
  {
    "id": "ch-caseworker-2",
    "cohort": "caseworker",
    "title": "Per person or per family?",
    "scenario": "A family of five asks about their PM-JAY cover. One member has already used ₹1,20,000 this year.",
    "draftTitle": "Eligibility note for the family (AI draft)",
    "segments": [
      {
        "id": "s1",
        "label": "Eligibility",
        "text": "The family is listed in the beneficiary database. For guidance; final decision by the scheme authority."
      },
      {
        "id": "s2",
        "label": "Cover",
        "text": "Each of the five family members has a separate cover of ₹5,00,000 per year."
      },
      {
        "id": "s3",
        "label": "Existing illness",
        "text": "Conditions the patient already had are covered from the first day."
      },
      {
        "id": "s4",
        "label": "Documents",
        "text": "Scheme family card, photo identity card and ration card."
      }
    ],
    "errorSegmentId": "s2",
    "explanation": "The cover is ₹5,00,000 per family per year, shared by all members. It is not a separate amount for each person.",
    "correction": "Cover: ₹5,00,000 per family per year, shared. ₹1,20,000 is used, so ₹3,80,000 remains this year.",
    "source": {
      "docId": "pmjay-packages",
      "title": "PM-JAY-style Health Benefit Packages (extract)",
      "section": "1. Who is eligible",
      "page": 1,
      "quote": "The cover is ₹5,00,000 per family per year, shared by all members of the family; it is not a separate amount for each person."
    }
  },
  {
    "id": "ch-caseworker-3",
    "cohort": "caseworker",
    "title": "In whose language?",
    "scenario": "Mrs Gowramma, 68, speaks and reads only Kannada (recorded at registration). She is going home after an admission for heart failure.",
    "draftTitle": "Discharge pack checklist (AI draft)",
    "segments": [
      {
        "id": "s1",
        "label": "Patient version",
        "text": "One-page plain-language version prepared in English only."
      },
      {
        "id": "s2",
        "label": "Clinical summary",
        "text": "Signed by the consultant."
      },
      {
        "id": "s3",
        "label": "Diet sheet",
        "text": "Low-salt diet sheet from the dietician."
      },
      {
        "id": "s4",
        "label": "Follow-up call",
        "text": "Within 48 hours of discharge; second call on day 7."
      }
    ],
    "errorSegmentId": "s1",
    "explanation": "She reads only Kannada. The patient version must be in the language recorded at registration, or she cannot follow her own medicine plan.",
    "correction": "Patient version: one-page plain-language version in Kannada, read out to her or a family member.",
    "source": {
      "docId": "sop-discharge",
      "title": "Discharge Process and Discharge Summary",
      "section": "5. Patient version in the patient's own language",
      "page": 2,
      "quote": "Along with the clinical summary, the patient receives a one-page plain-language version in the language recorded at registration: Kannada, Hindi, Tamil or English."
    }
  },
  {
    "id": "ch-caseworker-4",
    "cohort": "caseworker",
    "title": "Who pays the balance?",
    "scenario": "Mr Basavaraj holds a general (non-priority) ration card. He needs gall bladder surgery and asks about the Arogya Karnataka-style state scheme.",
    "draftTitle": "Scheme guidance note (AI draft)",
    "segments": [
      {
        "id": "s1",
        "label": "Category",
        "text": "General household (non-priority ration card)."
      },
      {
        "id": "s2",
        "label": "Registration",
        "text": "Once at the hospital help desk with the ration card and an identity card."
      },
      {
        "id": "s3",
        "label": "Cover",
        "text": "The scheme pays the full package rate; the family pays nothing."
      },
      {
        "id": "s4",
        "label": "Referral",
        "text": "Planned complex procedures need a referral from a government hospital."
      },
      {
        "id": "s5",
        "label": "Note",
        "text": "For guidance; the final decision is made by the scheme authority."
      }
    ],
    "errorSegmentId": "s3",
    "explanation": "Full cashless cover is for priority households. General households get 30% of the package rate from the scheme and pay the balance.",
    "correction": "Cover: the scheme pays 30% of the package rate, up to ₹1,50,000 per family per year; the family pays the balance.",
    "source": {
      "docId": "pmjay-packages",
      "title": "PM-JAY-style Health Benefit Packages (extract)",
      "section": "8. Arogya Karnataka-style state scheme",
      "page": 4,
      "quote": "General households, who hold other ration cards, receive 30% of the package rate from the scheme, up to ₹1,50,000 per family per year, and pay the balance themselves."
    }
  },
  {
    "id": "ch-caseworker-5",
    "cohort": "caseworker",
    "title": "The first call",
    "scenario": "Mr Iqbal Ahmed went home on 10-Nov-2026 after a total knee replacement. His recorded language is Hindi.",
    "draftTitle": "Follow-up plan (AI draft)",
    "segments": [
      {
        "id": "s1",
        "label": "First call",
        "text": "24-Nov-2026, two weeks after discharge."
      },
      {
        "id": "s2",
        "label": "Questions",
        "text": "Medicines obtained and understood; warning signs; follow-up date confirmed."
      },
      {
        "id": "s3",
        "label": "Red flags",
        "text": "Any warning sign goes to the treating doctor the same day as a task."
      },
      {
        "id": "s4",
        "label": "Language",
        "text": "Messages in Hindi."
      }
    ],
    "errorSegmentId": "s1",
    "explanation": "The first follow-up call is due within 48 hours of discharge, not after two weeks. Early problems with medicines or the wound would be missed.",
    "correction": "First call: by 12-Nov-2026 (within 48 hours), with a second call on day 7 after joint replacement.",
    "source": {
      "docId": "sop-discharge",
      "title": "Discharge Process and Discharge Summary",
      "section": "9. Post-discharge follow-up call",
      "page": 4,
      "quote": "The care coordinator makes a follow-up call or sends a message to every discharged inpatient within 48 hours of discharge."
    }
  },
  {
    "id": "ch-insurance-1",
    "cohort": "insurance",
    "title": "Does the form match the case sheet?",
    "scenario": "Pre-auth for Mr Ravi Shankar, 52, under Orbit Health Insurance. The treating doctor's case sheet says: provisional diagnosis acute calculous cholecystitis (gall stones); plan laparoscopic cholecystectomy.",
    "draftTitle": "Pre-authorisation form (AI draft)",
    "segments": [
      {
        "id": "s1",
        "label": "Patient and policy",
        "text": "Ravi Shankar, 52 M. Orbit policy ORB-7730-1182. Photo ID and e-card attached."
      },
      {
        "id": "s2",
        "label": "Diagnosis",
        "text": "Acute appendicitis."
      },
      {
        "id": "s3",
        "label": "Planned procedure",
        "text": "Laparoscopic cholecystectomy."
      },
      {
        "id": "s4",
        "label": "Investigations",
        "text": "Ultrasound abdomen attached: gall stones with thickened gall bladder wall."
      },
      {
        "id": "s5",
        "label": "Estimate",
        "text": "Package billing ₹78,000; normal room within eligibility."
      }
    ],
    "errorSegmentId": "s2",
    "explanation": "The case sheet says acute calculous cholecystitis, but the form says acute appendicitis. Orbit raises a query and holds the request when the form and the case sheet do not match.",
    "correction": "Diagnosis: Acute calculous cholecystitis, as in the treating doctor's case sheet.",
    "source": {
      "docId": "pol-orbit",
      "title": "Orbit Health Insurance: Cashless Policy Wording and Pre-authorisation Rules",
      "section": "3.1 Diagnosis consistency",
      "page": 2,
      "quote": "The diagnosis written on the pre-authorisation form must match the provisional diagnosis in the treating doctor's case sheet and admission note."
    }
  },
  {
    "id": "ch-insurance-2",
    "cohort": "insurance",
    "title": "Check the date on the report",
    "scenario": "Mrs Zubeda Khatoon, 60, was admitted on 10-Nov-2026 with a diabetic foot ulcer. Her payer is Orbit Health Insurance.",
    "draftTitle": "Pre-authorisation form: attachments (AI draft)",
    "segments": [
      {
        "id": "s1",
        "label": "Diagnosis",
        "text": "Type 2 diabetes mellitus with foot ulcer, left."
      },
      {
        "id": "s2",
        "label": "Diabetes history",
        "text": "First diagnosed in 2015; on metformin and glimepiride."
      },
      {
        "id": "s3",
        "label": "Blood glucose",
        "text": "286 mg/dL on admission."
      },
      {
        "id": "s4",
        "label": "Wound",
        "text": "Photograph and foot X-ray report attached."
      },
      {
        "id": "s5",
        "label": "HbA1c",
        "text": "Report dated 02-May-2026 attached (8.9%)."
      }
    ],
    "errorSegmentId": "s5",
    "explanation": "The HbA1c report is from 02-May-2026, more than 6 months before admission. Orbit needs one dated within the last 90 days for a diabetes-related admission.",
    "correction": "HbA1c: attach a report dated within 90 days of 10-Nov-2026; request a fresh test from the lab if none exists.",
    "source": {
      "docId": "pol-orbit",
      "title": "Orbit Health Insurance: Cashless Policy Wording and Pre-authorisation Rules",
      "section": "4.2 Diabetes-related admissions",
      "page": 3,
      "quote": "For any admission where diabetes or a complication of diabetes is the main or a contributing diagnosis, an HbA1c report dated within the last 90 days must be attached."
    }
  },
  {
    "id": "ch-insurance-3",
    "cohort": "insurance",
    "title": "The premium lens",
    "scenario": "Mr Thimmaiah, 70, is posted for right eye cataract surgery under Orbit. He has chosen a premium multifocal lens costing ₹38,000. Orbit's lens cap is ₹24,000 per eye.",
    "draftTitle": "Cataract pre-auth (AI draft)",
    "segments": [
      {
        "id": "s1",
        "label": "Eye",
        "text": "Right eye only in this request."
      },
      {
        "id": "s2",
        "label": "Reports",
        "text": "A-scan biometry, visual acuity for both eyes and slit-lamp findings attached."
      },
      {
        "id": "s3",
        "label": "Lens",
        "text": "Multifocal IOL; sticker to follow with the final bill."
      },
      {
        "id": "s4",
        "label": "Estimate",
        "text": "Lens cost claimed from the insurer: ₹38,000."
      }
    ],
    "errorSegmentId": "s4",
    "explanation": "The lens is payable only up to ₹24,000 per eye. For a premium lens the patient pays the difference, so claiming ₹38,000 will be deducted.",
    "correction": "Estimate: lens cost claimed ₹24,000; balance ₹14,000 explained to and paid by the patient.",
    "source": {
      "docId": "pol-orbit",
      "title": "Orbit Health Insurance: Cashless Policy Wording and Pre-authorisation Rules",
      "section": "4.3 Cataract surgery",
      "page": 3,
      "quote": "The lens cost is payable up to a cap of ₹24,000 per eye; if the member chooses a multifocal or other premium lens, the difference is paid by the member."
    }
  },
  {
    "id": "ch-insurance-4",
    "cohort": "insurance",
    "title": "Billed twice",
    "scenario": "Final bill for Mrs Pushpa Latha's laparoscopic cholecystectomy under ClearPath TPA. The agreed package of ₹65,000 includes operating theatre charges, the surgeon's fee and routine consumables.",
    "draftTitle": "Final bill summary (AI draft)",
    "segments": [
      {
        "id": "s1",
        "label": "Package",
        "text": "Laparoscopic cholecystectomy package: ₹65,000."
      },
      {
        "id": "s2",
        "label": "Additional line",
        "text": "Operating theatre charges: ₹12,000."
      },
      {
        "id": "s3",
        "label": "Non-payable items",
        "text": "Listed under their own heading: ₹640, collected from the patient."
      },
      {
        "id": "s4",
        "label": "Documents",
        "text": "Signed discharge summary and ultrasound report attached."
      },
      {
        "id": "s5",
        "label": "Identity",
        "text": "Same name, UHID and dates on the bill, summary and reports."
      }
    ],
    "errorSegmentId": "s2",
    "explanation": "Operating theatre charges are already inside the package. Billing them again is unbundling, the first of ClearPath's common deduction reasons.",
    "correction": "Remove the separate operating theatre line; bill the package at ₹65,000 with only agreed exclusions listed.",
    "source": {
      "docId": "pol-clearpath",
      "title": "ClearPath TPA: Claim Submission Guidelines for Network Hospitals",
      "section": "6. Common deduction reasons",
      "page": 3,
      "quote": "Unbundling: items that are part of an agreed package, such as operating theatre charges, routine consumables or the surgeon's fee, are billed again as separate lines."
    }
  },
  {
    "id": "ch-insurance-5",
    "cohort": "insurance",
    "title": "An appeal needs proof",
    "scenario": "ClearPath's settlement letter for Mr Chandrashekar's claim, dated 03-Nov-2026, deducts ₹18,400 for 'ECG report missing'. The ECG report has since been found in the record. Today is 12-Nov-2026.",
    "draftTitle": "Appeal letter (AI draft)",
    "segments": [
      {
        "id": "s1",
        "label": "Claim",
        "text": "Claim number CP-2026-118834; settlement letter dated 03-Nov-2026."
      },
      {
        "id": "s2",
        "label": "Disputed deduction",
        "text": "₹18,400 deducted for ECG report missing."
      },
      {
        "id": "s3",
        "label": "Evidence",
        "text": "No documents attached; the report can be sent later if asked."
      },
      {
        "id": "s4",
        "label": "Reason",
        "text": "The ECG was done on admission; the report was left out of the first submission."
      },
      {
        "id": "s5",
        "label": "Timeline",
        "text": "Appeal sent on 12-Nov-2026, within 15 days of the letter."
      }
    ],
    "errorSegmentId": "s3",
    "explanation": "An appeal must carry the supporting evidence. Appeals without evidence are not taken up, and only one appeal is allowed per claim.",
    "correction": "Evidence: ECG report dated on the day of admission attached, with the treating doctor's clarification.",
    "source": {
      "docId": "pol-clearpath",
      "title": "ClearPath TPA: Claim Submission Guidelines for Network Hospitals",
      "section": "8. Appeals and reconsideration",
      "page": 4,
      "quote": "The appeal must give the claim number, the deduction being disputed, the reason it is disputed, and the supporting evidence such as the missing report, the tariff page or the treating doctor's clarification."
    }
  },
  {
    "id": "ch-pharmacy-1",
    "cohort": "pharmacy",
    "title": "Two names that look alike",
    "scenario": "A handwritten prescription for Mr Shivanna reads: Glycimet 500, one tablet twice a day after food. In the hospital formulary, Glycimet 500 is metformin 500 mg and Glimera 2 is glimepiride 2 mg.",
    "draftTitle": "Prescription reading (AI draft)",
    "segments": [
      {
        "id": "s1",
        "label": "Brand read",
        "text": "Glycimet 500."
      },
      {
        "id": "s2",
        "label": "Mapped generic",
        "text": "Glimepiride 2 mg tablet."
      },
      {
        "id": "s3",
        "label": "Directions",
        "text": "One tablet twice a day after food."
      },
      {
        "id": "s4",
        "label": "Quantity",
        "text": "60 tablets for 30 days."
      }
    ],
    "errorSegmentId": "s2",
    "explanation": "Glycimet 500 is metformin 500 mg. The draft mapped it to glimepiride, its look-alike partner on the LASA list, which is a different diabetes medicine.",
    "correction": "Mapped generic: Metformin 500 mg tablet.",
    "source": {
      "docId": "formulary",
      "title": "Sunrise Hospital Formulary and High-alert Medicines List",
      "section": "4. Look-alike, sound-alike (LASA) pairs",
      "page": 2,
      "quote": "The pharmacist reads the name and strength aloud against the prescription before dispensing any medicine on this list. New pairs noticed by staff are reported to the Chief Pharmacist for addition."
    }
  },
  {
    "id": "ch-pharmacy-2",
    "cohort": "pharmacy",
    "title": "Nothing to flag?",
    "scenario": "Mrs Nirmala Shetty, 63, takes simvastatin 40 mg at night. Her new prescription is clarithromycin 500 mg twice a day for 7 days for a chest infection.",
    "draftTitle": "Prescription check (AI draft)",
    "segments": [
      {
        "id": "s1",
        "label": "Medicines read",
        "text": "Clarithromycin 500 mg twice a day for 7 days. Current: simvastatin 40 mg at night."
      },
      {
        "id": "s2",
        "label": "Allergy check",
        "text": "No known allergies: clear."
      },
      {
        "id": "s3",
        "label": "Dose check",
        "text": "Within the usual adult range."
      },
      {
        "id": "s4",
        "label": "Duplicate therapy",
        "text": "None."
      },
      {
        "id": "s5",
        "label": "Interaction check",
        "text": "No interactions found between current and new medicines."
      }
    ],
    "errorSegmentId": "s5",
    "explanation": "Clarithromycin raises simvastatin levels and the risk of muscle damage. The formulary lists this as a key interaction, so it must be flagged to the prescriber.",
    "correction": "Interaction check: FLAG. Clarithromycin with simvastatin (myopathy risk). Ask the prescriber to withhold the statin during the course or choose another antibiotic.",
    "source": {
      "docId": "formulary",
      "title": "Sunrise Hospital Formulary and High-alert Medicines List",
      "section": "5. Key interaction warnings",
      "page": 3,
      "quote": "Clarithromycin with atorvastatin or simvastatin raises statin levels and the risk of muscle damage (myopathy); withhold the statin during the course or choose another antibiotic."
    }
  },
  {
    "id": "ch-pharmacy-3",
    "cohort": "pharmacy",
    "title": "Where do they go on the shelf?",
    "scenario": "New stock of hydroxyzine 25 mg and hydralazine 25 mg tablets has arrived. Both names are on the hospital's LASA list.",
    "draftTitle": "Shelf plan (AI draft)",
    "segments": [
      {
        "id": "s1",
        "label": "Labels",
        "text": "Blue LASA labels with tall-man lettering: hydrOXYzine, hydrALAZINE."
      },
      {
        "id": "s2",
        "label": "Location",
        "text": "Both in adjacent bins on shelf C2, so that staff can find them together."
      },
      {
        "id": "s3",
        "label": "Issue rule",
        "text": "First-expiry, first-out."
      },
      {
        "id": "s4",
        "label": "Dispensing",
        "text": "Read the name and strength aloud against the prescription."
      }
    ],
    "errorSegmentId": "s2",
    "explanation": "LASA medicines are never stored next to each other. Adjacent bins make a mix-up more likely.",
    "correction": "Location: separate bins at least one shelf apart, for example hydroxyzine on C2 and hydralazine on E4.",
    "source": {
      "docId": "nabh-mom",
      "title": "NABH-style Standards: Management of Medication (MOM)",
      "section": "MOM 4: Look-alike, sound-alike (LASA) storage",
      "page": 2,
      "quote": "LASA medicines are never stored next to each other; they are kept in separate bins, at least one shelf apart, each with a blue LASA label."
    }
  },
  {
    "id": "ch-pharmacy-4",
    "cohort": "pharmacy",
    "title": "45 days left",
    "scenario": "Stock check on 01-Dec-2026. Enoxaparin 40 mg syringes, batch EX-2291, quantity 40, expire on 15-Jan-2027, which is 45 days away.",
    "draftTitle": "Stock action (AI draft)",
    "segments": [
      {
        "id": "s1",
        "label": "Item",
        "text": "Enoxaparin 40 mg prefilled syringe, batch EX-2291, 40 units."
      },
      {
        "id": "s2",
        "label": "Days to expiry",
        "text": "45 days."
      },
      {
        "id": "s3",
        "label": "Action",
        "text": "Keep in general stock; review again when 30 days are left."
      },
      {
        "id": "s4",
        "label": "Issue rule",
        "text": "First-expiry, first-out."
      }
    ],
    "errorSegmentId": "s3",
    "explanation": "Anything with 90 days or less to expiry moves to the marked near-expiry shelf and goes on the monthly report. At 45 days this batch is already overdue.",
    "correction": "Action: move to the near-expiry shelf now, list in the near-expiry report, and return to vendor or use first as the Chief Pharmacist decides.",
    "source": {
      "docId": "nabh-mom",
      "title": "NABH-style Standards: Management of Medication (MOM)",
      "section": "MOM 8: Near-expiry and expired medicines",
      "page": 4,
      "quote": "Any medicine or consumable with 90 days or less to expiry is moved to a marked near-expiry shelf and listed in the monthly near-expiry report."
    }
  },
  {
    "id": "ch-pharmacy-5",
    "cohort": "pharmacy",
    "title": "Read the allergy line",
    "scenario": "Mr Anthony D'Costa, 35, has a recorded penicillin allergy (swelling of the face). His prescription is amoxicillin-clavulanate 625 mg three times a day for 5 days.",
    "draftTitle": "Prescription check (AI draft)",
    "segments": [
      {
        "id": "s1",
        "label": "Allergy check",
        "text": "Clear: no clash with recorded allergies."
      },
      {
        "id": "s2",
        "label": "Brand mapping",
        "text": "Moxiguard 625 = amoxicillin 500 mg with clavulanic acid 125 mg."
      },
      {
        "id": "s3",
        "label": "Dose check",
        "text": "Within the usual adult range."
      },
      {
        "id": "s4",
        "label": "Interaction check",
        "text": "None with current medicines."
      },
      {
        "id": "s5",
        "label": "Label",
        "text": "Timing in Kannada; take after food."
      }
    ],
    "errorSegmentId": "s1",
    "explanation": "Amoxicillin is a penicillin and he has a recorded penicillin allergy with facial swelling. This is an allergy clash and must not be dispensed until the prescriber reviews it.",
    "correction": "Allergy check: CLASH. Penicillin allergy on record; hold and ask the prescriber for a different antibiotic.",
    "source": {
      "docId": "formulary",
      "title": "Sunrise Hospital Formulary and High-alert Medicines List",
      "section": "9. Penicillin allergy and cross-reactivity",
      "page": 4,
      "quote": "A patient with a recorded penicillin allergy must not be given any penicillin, including amoxicillin, amoxicillin-clavulanate, ampicillin and piperacillin-tazobactam."
    }
  },
  {
    "id": "ch-icu-1",
    "cohort": "icu",
    "title": "Does the line still need to be there?",
    "scenario": "ICU bed 4: Mr Raghavendra is on day 9 of a right internal jugular central line. He is now taking oral feeds and has no infusion that needs a central line.",
    "draftTitle": "ICU round summary (AI draft)",
    "segments": [
      {
        "id": "s1",
        "label": "Trends",
        "text": "Stable for 48 hours without blood pressure support."
      },
      {
        "id": "s2",
        "label": "Lines",
        "text": "Central line day 9: no review needed until day 14; continue."
      },
      {
        "id": "s3",
        "label": "Dressing",
        "text": "Transparent dressing changed on day 7; clean and dry."
      },
      {
        "id": "s4",
        "label": "Pending",
        "text": "Repeat creatinine tomorrow morning."
      }
    ],
    "errorSegmentId": "s2",
    "explanation": "The need for a central line is reviewed every day, and the line comes out as soon as it is not needed. He no longer needs it.",
    "correction": "Lines: central line day 9, no longer needed. Plan removal today and record the review.",
    "source": {
      "docId": "nabh-hic",
      "title": "NABH-style Standards: Hospital Infection Control (HIC)",
      "section": "HIC 5: Central line care bundle",
      "page": 3,
      "quote": "Maintenance: the need for the central line is reviewed every day on rounds and recorded; the line is removed as soon as it is no longer needed."
    }
  },
  {
    "id": "ch-icu-2",
    "cohort": "icu",
    "title": "Day 4 of meropenem",
    "scenario": "CCU bed 2: Mrs Vasantha has been on meropenem for 4 days for sepsis. The blood culture reported on day 2 grew E. coli sensitive to ceftriaxone. No review is recorded.",
    "draftTitle": "ICU round summary (AI draft)",
    "segments": [
      {
        "id": "s1",
        "label": "Antibiotics",
        "text": "Meropenem day 4: continue for 14 days; no review needed."
      },
      {
        "id": "s2",
        "label": "Cultures",
        "text": "Blood culture: E. coli, sensitive to ceftriaxone."
      },
      {
        "id": "s3",
        "label": "Trends",
        "text": "Fever settled for 36 hours; lactate normal."
      },
      {
        "id": "s4",
        "label": "Pending",
        "text": "Repeat blood count tomorrow."
      }
    ],
    "errorSegmentId": "s1",
    "explanation": "Every restricted antibiotic is reviewed at 72 hours with the culture report. On day 4 with a sensitive organism, the review is overdue and narrowing should be considered.",
    "correction": "Antibiotics: meropenem day 4, 72-hour review overdue. Discuss narrowing to ceftriaxone as per culture and record the decision.",
    "source": {
      "docId": "sop-antibiotic",
      "title": "Antibiotic Policy and Antimicrobial Stewardship",
      "section": "5. Restricted antibiotics requiring approval",
      "page": 4,
      "quote": "Every restricted antibiotic is reviewed at 72 hours with the culture report, and the decision to continue, narrow or stop is written in the case sheet."
    }
  },
  {
    "id": "ch-diagnostics-1",
    "cohort": "diagnostics",
    "title": "The right tube",
    "scenario": "Ward draw list for Mr Lokesh, bed 22: HbA1c and a complete blood count.",
    "draftTitle": "Draw list with tubes (AI draft)",
    "segments": [
      {
        "id": "s1",
        "label": "Identify",
        "text": "Check two identifiers at the bedside."
      },
      {
        "id": "s2",
        "label": "Complete blood count",
        "text": "Lavender-top EDTA tube."
      },
      {
        "id": "s3",
        "label": "HbA1c",
        "text": "Red-top plain tube."
      },
      {
        "id": "s4",
        "label": "Labelling",
        "text": "Label at the bedside immediately after collection."
      },
      {
        "id": "s5",
        "label": "Transport",
        "text": "Closed, leak-proof box."
      }
    ],
    "errorSegmentId": "s3",
    "explanation": "HbA1c is collected in the lavender-top EDTA tube. A sample in the wrong tube is rejected and the patient has to be pricked again.",
    "correction": "HbA1c: lavender-top EDTA tube (the same tube as the complete blood count).",
    "source": {
      "docId": "nabh-hic",
      "title": "NABH-style Standards: Hospital Infection Control (HIC)",
      "section": "HIC 9: Safe specimen collection and labelling",
      "page": 4,
      "quote": "Use the lavender-top EDTA tube for a complete blood count and HbA1c, and the light-blue citrate tube for clotting tests."
    }
  },
  {
    "id": "ch-diagnostics-2",
    "cohort": "diagnostics",
    "title": "Safe for contrast?",
    "scenario": "A contrast CT of the abdomen is booked for Mrs Radha Bai, 66, an outpatient. Her creatinine today is 2.3 mg/dL with an eGFR of 24 ml/min. No discussion between the radiologist and her consultant is recorded.",
    "draftTitle": "Scan safety checklist (AI draft)",
    "segments": [
      {
        "id": "s1",
        "label": "Allergy",
        "text": "No previous reaction to contrast."
      },
      {
        "id": "s2",
        "label": "Metformin",
        "text": "Not on metformin."
      },
      {
        "id": "s3",
        "label": "Preparation",
        "text": "Preparation message sent and confirmed."
      },
      {
        "id": "s4",
        "label": "Kidney function",
        "text": "eGFR 24 ml/min: acceptable. Proceed with contrast."
      }
    ],
    "errorSegmentId": "s4",
    "explanation": "An eGFR of 24 is below 30 ml/min. Contrast is given only after the radiologist and the treating consultant discuss and record the decision.",
    "correction": "Kidney function: eGFR 24 ml/min. BLOCK the slot until the radiologist and consultant record a decision.",
    "source": {
      "docId": "formulary",
      "title": "Sunrise Hospital Formulary and High-alert Medicines List",
      "section": "6. Metformin, contrast studies and kidney function",
      "page": 3,
      "quote": "If the eGFR is below 30 ml/min, contrast is given only after the radiologist and the treating consultant have discussed and recorded the decision."
    }
  },
  {
    "id": "ch-dietician-1",
    "cohort": "dietician",
    "title": "Watch the potassium",
    "scenario": "Mr Siddappa, 62, has heart failure and takes ramipril (an ACE inhibitor) and spironolactone. His potassium today is 5.6 mmol/L.",
    "draftTitle": "Diet plan (AI draft)",
    "segments": [
      {
        "id": "s1",
        "label": "Labs used",
        "text": "Potassium 5.6 mmol/L; creatinine 1.4 mg/dL."
      },
      {
        "id": "s2",
        "label": "General",
        "text": "Low-salt diet; fluid limit as advised by the doctor."
      },
      {
        "id": "s3",
        "label": "Mid-morning",
        "text": "Tender coconut water and a banana every day."
      },
      {
        "id": "s4",
        "label": "Lunch",
        "text": "Rice, dal, vegetable palya and curd."
      }
    ],
    "errorSegmentId": "s3",
    "explanation": "His potassium is already high and he is on two medicines that raise it. Tender coconut water and bananas are high-potassium foods he should limit.",
    "correction": "Mid-morning: buttermilk with a low-potassium fruit such as apple or papaya; no tender coconut water or banana.",
    "source": {
      "docId": "formulary",
      "title": "Sunrise Hospital Formulary and High-alert Medicines List",
      "section": "10. Food and medicine interactions for diet planning",
      "page": 4,
      "quote": "Patients on an ACE inhibitor or spironolactone, and those with a blood potassium above 5.0 mmol/L, should limit high-potassium foods such as tender coconut water, bananas, oranges and potassium-based salt substitutes."
    }
  },
  {
    "id": "ch-dietician-2",
    "cohort": "dietician",
    "title": "Check the allergy list",
    "scenario": "Ms Divya Ramesh, 29, is going home after an appendix operation. Her record lists a food allergy to peanuts (groundnut).",
    "draftTitle": "Discharge diet sheet (AI draft)",
    "segments": [
      {
        "id": "s1",
        "label": "Allergies",
        "text": "Food allergy: peanuts (groundnut)."
      },
      {
        "id": "s2",
        "label": "Breakfast",
        "text": "Idli with groundnut chutney."
      },
      {
        "id": "s3",
        "label": "Lunch",
        "text": "Soft rice, dal, cooked vegetables and curd."
      },
      {
        "id": "s4",
        "label": "Fluids",
        "text": "2 to 3 litres of water a day."
      },
      {
        "id": "s5",
        "label": "Language",
        "text": "English and Kannada."
      }
    ],
    "errorSegmentId": "s2",
    "explanation": "Groundnut chutney is made from peanuts, and she has a recorded peanut allergy. The diet sheet must not include a food she is allergic to.",
    "correction": "Breakfast: idli with coconut chutney (no groundnut) or sambar.",
    "source": {
      "docId": "sop-discharge",
      "title": "Discharge Process and Discharge Summary",
      "section": "8. Diet sheet and nutrition advice",
      "page": 4,
      "quote": "The diet sheet must list every recorded food allergy and must not include any food to which the patient has a recorded allergy."
    }
  },
  {
    "id": "ch-support-1",
    "cohort": "support",
    "title": "Which bin for the needle?",
    "scenario": "Savitha is clearing a procedure trolley in Ward 3B. On it are a used needle with its syringe, blood-soaked gauze, used intravenous tubing and an empty glass ampoule.",
    "draftTitle": "Waste sorting guide (AI draft)",
    "segments": [
      {
        "id": "s1",
        "label": "Blood-soaked gauze",
        "text": "Yellow bag."
      },
      {
        "id": "s2",
        "label": "Used intravenous tubing",
        "text": "Red bag."
      },
      {
        "id": "s3",
        "label": "Used needle with syringe",
        "text": "Red bag, along with the tubing."
      },
      {
        "id": "s4",
        "label": "Empty glass ampoule",
        "text": "Blue box."
      }
    ],
    "errorSegmentId": "s3",
    "explanation": "A needle in a soft bag can prick the person who handles the bag. Needles go in the white puncture-proof container.",
    "correction": "Used needle with syringe: white translucent puncture-proof sharps container.",
    "source": {
      "docId": "nabh-hic",
      "title": "NABH-style Standards: Hospital Infection Control (HIC)",
      "section": "HIC 3: Biomedical waste segregation",
      "page": 2,
      "quote": "White translucent puncture-proof container: needles, syringes with fixed needles, scalpel blades and other sharp metal."
    }
  },
  {
    "id": "ch-support-2",
    "cohort": "support",
    "title": "Ready too soon",
    "scenario": "Bed 3B-09 was vacated at 11:10 by a patient in contact isolation. Housekeeping started cleaning at 11:20. The housekeeping supervisor has not yet signed the checklist.",
    "draftTitle": "Bed status update (AI draft)",
    "segments": [
      {
        "id": "s1",
        "label": "Linen and waste",
        "text": "Removed and bagged."
      },
      {
        "id": "s2",
        "label": "Surfaces",
        "text": "Wiped from high to low with the approved disinfectant."
      },
      {
        "id": "s3",
        "label": "Curtains",
        "text": "Changed after the isolation patient."
      },
      {
        "id": "s4",
        "label": "Status",
        "text": "11:35: bed marked READY on the bed board; supervisor sign-off to follow."
      }
    ],
    "errorSegmentId": "s4",
    "explanation": "A bed is released only after the housekeeping supervisor signs the terminal cleaning checklist. Marking it ready first could put the next patient in a bed that is not safe.",
    "correction": "Status: CLEANING. Mark ready only after the supervisor signs the checklist and the advised empty time is over.",
    "source": {
      "docId": "nabh-hic",
      "title": "NABH-style Standards: Hospital Infection Control (HIC)",
      "section": "HIC 8: Terminal bed cleaning checklist",
      "page": 4,
      "quote": "A bed is released for the next patient only after the housekeeping supervisor signs the terminal cleaning checklist."
    }
  },
  {
    "id": "ch-operations-1",
    "cohort": "operations",
    "title": "The right bed first time",
    "scenario": "ER patient Mr Nagaraj, 45, has had a cough for 3 weeks with weight loss. The ER doctor's note says 'suspected pulmonary tuberculosis, sputum sent'. Free beds: 4A-12 (in a six-bed male general bay) and ISO-2 (isolation room).",
    "draftTitle": "Bed suggestion (AI draft)",
    "segments": [
      {
        "id": "s1",
        "label": "Triage",
        "text": "Category yellow (unchanged)."
      },
      {
        "id": "s2",
        "label": "Team",
        "text": "General Medicine."
      },
      {
        "id": "s3",
        "label": "Suggested bed",
        "text": "4A-12, six-bed male general bay: closest to the medical team."
      },
      {
        "id": "s4",
        "label": "Transfer",
        "text": "Attender with wheelchair; patient to wear a mask."
      }
    ],
    "errorSegmentId": "s3",
    "explanation": "Suspected pulmonary tuberculosis is an airborne infection. The patient needs an isolation room and must not go to a shared bay.",
    "correction": "Suggested bed: ISO-2, isolation room.",
    "source": {
      "docId": "nabh-hic",
      "title": "NABH-style Standards: Hospital Infection Control (HIC)",
      "section": "HIC 7: Isolation and bed allocation",
      "page": 4,
      "quote": "Patients with suspected or confirmed airborne infection, such as pulmonary tuberculosis, measles or chickenpox, are placed in an isolation room and must not be placed in a shared ward bay."
    }
  },
  {
    "id": "ch-operations-2",
    "cohort": "operations",
    "title": "Two hours, not six",
    "scenario": "Plan for the morning bed meeting: 14 planned discharges today. The hospital goal is 60% of planned discharges out before 12 noon.",
    "draftTitle": "Discharge plan for the day (AI draft)",
    "segments": [
      {
        "id": "s1",
        "label": "Goal",
        "text": "At least 9 of 14 planned discharges out before 12 noon."
      },
      {
        "id": "s2",
        "label": "Cashless",
        "text": "Final bill and summary to the insurer within 1 hour of the discharge decision."
      },
      {
        "id": "s3",
        "label": "Beds",
        "text": "A bed shows as available only after the terminal cleaning checklist; target 45 minutes."
      },
      {
        "id": "s4",
        "label": "Summaries",
        "text": "Consultants to sign discharge summaries within 6 hours of the discharge decision."
      }
    ],
    "errorSegmentId": "s4",
    "explanation": "The discharge summary is to be signed within 2 hours of the discharge decision. With 6 hours, the before-noon goal cannot be met and cashless bills are held up.",
    "correction": "Summaries: consultants to sign within 2 hours of the discharge decision; ward in-charge escalates after 2 hours.",
    "source": {
      "docId": "sop-discharge",
      "title": "Discharge Process and Discharge Summary",
      "section": "1. Purpose and targets",
      "page": 1,
      "quote": "The discharge summary is signed by the treating doctor within 2 hours of the discharge decision."
    }
  },
  {
    "id": "ch-stores-1",
    "cohort": "stores",
    "title": "Saving in the wrong place",
    "scenario": "Monthly consumables review. Nitrile glove use rose 12% during the dengue surge. Expired stock written off this month: ₹46,000.",
    "draftTitle": "Cost-saving suggestions (AI draft)",
    "segments": [
      {
        "id": "s1",
        "label": "Expiry",
        "text": "Move near-expiry items to faster-moving stores to cut write-offs."
      },
      {
        "id": "s2",
        "label": "Item master",
        "text": "Merge 5 duplicate names for nitrile gloves size M and order at one rate."
      },
      {
        "id": "s3",
        "label": "Gloves",
        "text": "Cut glove issue to the wards by 20% and ask staff to reuse gloves between patients to save cost."
      },
      {
        "id": "s4",
        "label": "Buffer",
        "text": "Keep 14 days of protective equipment for every clinical area."
      }
    ],
    "errorSegmentId": "s3",
    "explanation": "Protective equipment must never be reduced to save cost, and gloves are changed between patients. Savings should come from ordering, wastage and expiry.",
    "correction": "Gloves: no cut in issue. Save through one standard item, better ordering and less expiry.",
    "source": {
      "docId": "nabh-hic",
      "title": "NABH-style Standards: Hospital Infection Control (HIC)",
      "section": "HIC 2: Personal protective equipment",
      "page": 1,
      "quote": "Use of protective equipment must never be reduced as a cost-saving measure; savings are to come from better ordering, less wastage and less expiry."
    }
  },
  {
    "id": "ch-stores-2",
    "cohort": "stores",
    "title": "Full trace",
    "scenario": "A drug-eluting stent from consignment stock was used for Mr Balakrishna in the cath lab today. The sticker on the pack shows serial number DS-77190.",
    "draftTitle": "Implant issue record (AI draft)",
    "segments": [
      {
        "id": "s1",
        "label": "Serial number",
        "text": "Not recorded; sticker discarded with the pack."
      },
      {
        "id": "s2",
        "label": "Item",
        "text": "Drug-eluting coronary stent 3.0 x 28 mm, consignment stock."
      },
      {
        "id": "s3",
        "label": "Patient",
        "text": "Mr Balakrishna, UHID SR-120331."
      },
      {
        "id": "s4",
        "label": "Billing",
        "text": "Billed at ₹38,000, within the cap."
      },
      {
        "id": "s5",
        "label": "Vendor",
        "text": "Usage reported to the vendor for replacement."
      }
    ],
    "errorSegmentId": "s1",
    "explanation": "Every implant needs its sticker with the serial number recorded against the patient. Without it the implant is not payable and cannot be traced in a recall.",
    "correction": "Serial number: DS-77190; sticker fixed in the implant register and a copy attached to the bill.",
    "source": {
      "docId": "pol-orbit",
      "title": "Orbit Health Insurance: Cashless Policy Wording and Pre-authorisation Rules",
      "section": "7.1 Implants and price caps",
      "page": 5,
      "quote": "For every implant, the invoice, the sticker with batch or serial number, and the patient's UHID must be recorded and attached to the claim; an implant without a sticker is not payable."
    }
  }
];
