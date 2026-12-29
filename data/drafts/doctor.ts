import { cite } from "@/lib/adapters/knowledge";
import type { AIDraft } from "@/lib/types";

// Prepared AI drafts for the doctor workspace. The mock AI adapter streams these (lib/adapters/ai.ts).
// Drafts only write up what the doctor said, entered or what a device printed. Interpretation of
// tracings and images is always labelled as device or partner output (BR-20).
// Specialty reports carry no patientId, so a lookup by patient from another workspace never
// picks them up by accident; the widget adds the timeline event itself.

const d = (id: string, kind: AIDraft["kind"], patientId: string | undefined, content: Record<string, string>, extra: Partial<Pick<AIDraft, "sources" | "flags">> = {}): AIDraft => ({
  id,
  kind,
  patientId,
  content,
  sources: extra.sources ?? [],
  flags: extra.flags ?? [],
  status: "draft",
});

export const drafts: AIDraft[] = [
  /* ---------------------------------------------------------------------------------------- */
  /* DOC-03: consultation notes                                                               */
  /* ---------------------------------------------------------------------------------------- */
  d(
    "note-P019",
    "note",
    "P019",
    {
      "Chief complaints": "Fever for 4 days. Cough with yellowish phlegm for 4 days. Mild sore throat.",
      History:
        "Fever up to 101 °F at home last night; comes down partly with paracetamol. Cough is productive. No breathlessness; chest feels heavy at night. Known hypertension on telmisartan 40 mg once daily, taken regularly.\nAllergies: patient says none. Record shows penicillin allergy (rash with amoxicillin, recorded 190 days ago).",
      Examination: "Temperature 38.4 °C. Pulse 96/min. BP 138/86 mmHg. SpO2 97% on room air.\nThroat mildly congested. Chest: a few crepitations at the right base; no wheeze.",
      Assessment: "Lower respiratory tract infection (as stated by the doctor in the consult).",
      Plan: "1. Chest X-ray (PA view) and complete blood count today.\n2. Antibiotic for 5 days; paracetamol for fever; steam inhalation; plenty of fluids.\n3. Rest for 2 days.\n4. Review in 3 days, or earlier if breathing becomes difficult or fever is above 102 °F.",
      Prescription:
        "1. Azithromycin 500 mg, 1 tablet once daily after food for 5 days. (Doctor said “the usual antibiotic”; the usual first choice is amoxicillin, which is not drafted because of the recorded penicillin allergy. Please confirm or change.)\n2. Paracetamol 650 mg, 1 tablet up to 4 times a day if fever, for 3 days.\n3. Telmisartan 40 mg once daily: continue.",
    },
    {
      flags: [{ type: "conflict", text: "Patient says no allergies; record shows penicillin allergy (recorded 190 days ago). Amoxicillin not suggested; azithromycin drafted instead." }],
      sources: [cite("sop-antibiotic", "3. Community", "use doxycycline or azithromycin if a penicillin allergy is recorded")],
    },
  ),
  d(
    "note-P038",
    "note",
    "P038",
    {
      "Chief complaints": "Reduced hearing in the left ear for about 2 months. Occasional whistling sound in the left ear.",
      History: "Started after a cold. No ear pain, no discharge, no giddiness. Uses ear buds regularly. Allergies: none stated; none on record.",
      "Ear examination": "Right ear: canal clear; tympanic membrane intact and shiny.\nLeft ear: canal clear; tympanic membrane dull and retracted; no perforation.\nTuning fork: Rinne negative on the left; Weber lateralised to the left.",
      "Nose and throat examination": "Nose: septum central, mild mucosal congestion. Throat: normal. Neck: no nodes felt.",
      "Hearing test": "Audiometer printout is on the record (device output, 2 days ago). See the audiogram report draft for the device values.",
      Assessment: "Fluid behind the left ear drum following a cold (as stated by the doctor in the consult).",
      Plan: "1. Steam inhalation twice daily for 2 weeks.\n2. No ear buds; keep water out of the ear.\n3. Repeat audiogram in 3 weeks.",
      Prescription: "1. Nasal spray once daily in each nostril for 2 weeks (doctor did not name the spray: please complete).",
    },
    { flags: [{ type: "missing", text: "The doctor said “nasal spray” without naming the medicine or the dose. Please complete the prescription before signing." }] },
  ),

  /* ---------------------------------------------------------------------------------------- */
  /* DOC-04: discharge summaries                                                              */
  /* ---------------------------------------------------------------------------------------- */
  d(
    "discharge-P002",
    "discharge",
    "P002",
    {
      Diagnosis: "Community-acquired pneumonia, right lower lobe. CURB-65 score 2 at admission.",
      "Presenting complaint": "Fever, cough with phlegm and breathlessness for 3 days. Admitted from OPD 5 days ago under Dr Ananya Rao, General Medicine.",
      "Course in hospital":
        "Treated with intravenous amoxicillin-clavulanate 1.2 g 8-hourly and oral azithromycin 500 mg once daily, with salbutamol nebulisation as needed. Oxygen by nasal prongs for the first 36 hours. Fever settled by day 3. Intravenous antibiotic changed to oral on day 4 after 24 hours without fever. Azithromycin course of 5 days completed in hospital.",
      Investigations:
        "Chest X-ray (day 1): right lower zone consolidation, as reported by the radiologist.\nTotal white cell count: 16,400/µL on day 1; 9,200/µL on day 4.\nC-reactive protein: 118 mg/L on day 1; 22 mg/L on day 4.\nBlood urea 46 mg/dL, creatinine 1.0 mg/dL. Blood culture: no growth at 48 hours.",
      "Condition at discharge": "Afebrile for 48 hours. SpO2 97% on room air. Pulse 82/min, BP 128/78 mmHg. Eating normally and walking without breathlessness.",
      "Medicines on discharge":
        "1. Amoxicillin-clavulanate 625 mg, three times daily after food, for 3 more days (total 7 days).\n2. Pantoprazole 40 mg, once daily before breakfast, for 5 days.\n3. Salbutamol inhaler, 2 puffs if breathless.\nStopped: azithromycin (course completed), salbutamol nebulisation.",
      Allergies: "Sulfonamides (from the admission record).",
      "Follow-up advice": "Review in Dr Ananya Rao's OPD after 7 days with a repeat chest X-ray. Return at once for fever, breathlessness, chest pain or blood in the phlegm. Emergency desk: 080-5550-0142.",
    },
    { sources: [cite("sop-discharge", "3. Contents"), cite("sop-antibiotic", "3.2")] },
  ),
  d(
    "discharge-P003",
    "discharge",
    "P003",
    {
      Diagnosis: "Heart failure with reduced ejection fraction, acute decompensation.",
      "Presenting complaint": "Breathlessness on lying down and swelling of both feet for 1 week. Admitted 4 days ago under Dr Ananya Rao, General Medicine.",
      "Course in hospital":
        "Treated with intravenous furosemide for 2 days, then oral furosemide 40 mg twice daily. Ramipril, spironolactone and bisoprolol continued. Daily weight and fluid balance charted; fluid limit 1.5 L a day. Low-salt cardiac diet plan from the dietician. Weight fell from 68.4 kg to 65.2 kg.",
      Investigations:
        "Echocardiography (day 2), as reported by the cardiologist: ejection fraction 35%.\nCreatinine 1.3 mg/dL on day 1; 1.2 mg/dL on day 4. Potassium 4.4 mmol/L on day 4.\nNT-proBNP on admission: 4,850 pg/mL.",
      "Condition at discharge": "No breathlessness at rest. Mild ankle swelling only. Pulse 72/min, BP 112/70 mmHg, SpO2 96% on room air. Weight 65.2 kg.",
      "Medicines on discharge": "1. Furosemide 40 mg, twice daily (morning and afternoon).\n2. Ramipril 2.5 mg, once daily at night.\n3. Spironolactone 25 mg, once daily.\n4. Bisoprolol 2.5 mg, once daily.",
      Allergies: "No known allergies.",
      "Follow-up advice":
        "Heart failure clinic after 7 days with creatinine and potassium. Daily weight at home, sent by WhatsApp. Fluid limit 1.5 L a day; low-salt diet. Return at once for weight gain of 2 kg in 3 days, breathlessness on lying down or fainting.",
    },
    {
      sources: [cite("sop-discharge", "3. Contents"), cite("pmjay-packages", "4. Medical")],
      flags: [{ type: "missing", text: "Potassium was last checked 2 days ago, while spironolactone and ramipril continue. No repeat value is on the lab system: please confirm whether one is needed before discharge." }],
    },
  ),

  /* ---------------------------------------------------------------------------------------- */
  /* Specialty report drafts (SPEC-02 to SPEC-07)                                             */
  /* ---------------------------------------------------------------------------------------- */
  d(
    "report-cath-P013",
    "report",
    undefined,
    {
      Procedure: "Coronary angiography and primary angioplasty to the left anterior descending artery (LAD). Right radial access, 6F sheath.",
      Indication: "Anterior wall ST-elevation myocardial infarction. Door-to-balloon time 68 minutes (from the STEMI pathway clock).",
      "Findings (as entered by Dr Arjun Menon)": "Left main: normal.\nLAD: 100% occlusion in the proximal segment with thrombus.\nLeft circumflex: 30% plaque in the mid segment.\nRight coronary artery: dominant; 40% stenosis in the mid segment.",
      Intervention: "Lesion crossed with a 0.014″ guidewire. Pre-dilated with a 2.0 × 12 mm balloon. One drug-eluting stent 3.0 × 28 mm deployed in the proximal LAD at 14 atm. Post-dilated with a 3.25 × 15 mm non-compliant balloon. TIMI 3 flow at the end, as entered by the operator.",
      "Implants used": "Drug-eluting coronary stent 3.0 × 28 mm. Serial DES-3028-K7741. Scanned to patient SMH-26-104681 in the cath lab.",
      "Medicines and contrast": "Heparin 7,000 IU. Contrast 110 mL. Aspirin 325 mg and ticagrelor 180 mg loading doses given in the ER.",
      Complications: "None recorded.",
      "Plan (as entered)": "CCU monitoring for 24 hours. Dual antiplatelet therapy as charted. Echocardiography before discharge.",
    },
    { sources: [cite("pol-meridian", "7.")] },
  ),
  d(
    "report-pft-P034",
    "report",
    undefined,
    {
      Test: "Spirometry before and after bronchodilator. 3 acceptable and repeatable blows, as graded by the device (quality grade A).",
      "Device values": "FVC 3.42 L (96% of predicted).\nFEV1 2.31 L (76% of predicted).\nFEV1/FVC 0.68.\nPEF 5.1 L/s (72% of predicted).",
      "After bronchodilator": "FEV1 2.68 L: a change of +370 mL (+16%), as calculated by the device.\nFEV1/FVC 0.76.",
      "Device interpretation (printed on the report)": "“Obstructive pattern with significant bronchodilator response.” This line is the spirometer's automated output, not Vaidya's reading.",
      "Clinical context": "Asthma review. On budesonide-formoterol inhaler twice daily. Inhaler technique checked by the nurse today: 5 of 7 steps correct.",
      Impression: "To be completed by Dr Kavya Reddy.",
    },
    { flags: [{ type: "missing", text: "Impression is left blank for the doctor. Vaidya does not interpret lung function tests." }] },
  ),
  d(
    "report-pft-XP1",
    "report",
    undefined,
    {
      Test: "Spirometry before and after bronchodilator. 3 acceptable blows; repeatability within 150 mL, as graded by the device (quality grade B).",
      "Device values": "FVC 2.74 L (82% of predicted).\nFEV1 1.38 L (54% of predicted).\nFEV1/FVC 0.50.\nPEF 3.2 L/s (48% of predicted).",
      "After bronchodilator": "FEV1 1.45 L: a change of +70 mL (+5%), as calculated by the device.\nFEV1/FVC 0.52.",
      "Device interpretation (printed on the report)": "“Obstructive pattern; no significant bronchodilator response.” This line is the spirometer's automated output, not Vaidya's reading.",
      "Clinical context": "COPD review. 30 pack-years, stopped smoking 4 years ago. On tiotropium once daily and salbutamol if needed.",
      Impression: "To be completed by Dr Kavya Reddy.",
    },
    { flags: [{ type: "missing", text: "Impression is left blank for the doctor. Vaidya does not interpret lung function tests." }] },
  ),
  d(
    "report-endo-XG5",
    "report",
    undefined,
    {
      Procedure: "Colonoscopy up to the caecum. Sedation by the anaesthetist. Scope COL-2 (serial CF-7Q2-11834).",
      Indication: "Surveillance 1 year after polyp removal.",
      "Bowel preparation": "Adequate. Boston score 8 of 9 (right 2, transverse 3, left 3), as scored by the endoscopist.",
      "Findings (as entered by Dr Fatima Sheikh)": "Caecum and ileocaecal valve: normal. Ascending colon: normal.\nTransverse colon: one 4 mm sessile polyp.\nDescending and sigmoid colon: normal. Rectum: small internal haemorrhoids.",
      "Procedures done": "Cold snare removal of the transverse colon polyp; retrieved and sent for histopathology (1 container).",
      Images: "6 images selected by the doctor are attached: caecum, ileocaecal valve, polyp before and after removal, sigmoid, rectum.",
      Complications: "None recorded. Withdrawal time 9 minutes.",
      "Advice (as entered)": "Histopathology report in 5 days. Next colonoscopy interval to be decided by the doctor after the report.",
    },
    { sources: [cite("nabh-hic", "HIC 6")] },
  ),
  d(
    "report-audio-P038",
    "report",
    undefined,
    {
      Test: "Pure tone audiometry in a sound-treated room. Air and bone conduction, with masking where needed. Test reliability marked “good” by the audiologist.",
      "Right ear (device values)": "Air conduction thresholds: 250 Hz 15 dB, 500 Hz 15 dB, 1 kHz 10 dB, 2 kHz 15 dB, 4 kHz 20 dB, 8 kHz 20 dB.\nPure tone average (500, 1k, 2k Hz): 13 dB HL.",
      "Left ear (device values)": "Air conduction thresholds: 250 Hz 40 dB, 500 Hz 40 dB, 1 kHz 35 dB, 2 kHz 35 dB, 4 kHz 40 dB, 8 kHz 45 dB.\nBone conduction: 500 Hz 10 dB, 1 kHz 10 dB, 2 kHz 15 dB, 4 kHz 20 dB.\nPure tone average (500, 1k, 2k Hz): 37 dB HL. Air-bone gap 22 to 30 dB.",
      Tympanometry: "Right: type A curve. Left: type B curve (flat), as classified by the tympanometer.",
      "Device interpretation (printed on the report)": "“Right: hearing within normal limits. Left: mild conductive hearing loss.” This line is the audiometer's automated output, not Vaidya's reading.",
      Impression: "To be completed by Dr Rohan Joshi.",
    },
    { flags: [{ type: "missing", text: "Impression is left blank for the doctor. Vaidya does not interpret audiograms." }] },
  ),
  d(
    "report-eeg-XU3",
    "report",
    undefined,
    {
      Recording: "Routine awake and sleep EEG, 32 minutes. 21 channels, international 10–20 system. Activation: hyperventilation for 3 minutes and photic stimulation.",
      Indication: "First unprovoked seizure 9 days ago.",
      "Background (as entered by Dr Lakshmi Narayan)": "Posterior dominant rhythm of 9 to 10 Hz, symmetrical, reactive to eye opening. Normal sleep features seen in stage 2 sleep.",
      "Findings (as entered by Dr Lakshmi Narayan)": "Generalised 3 to 4 Hz spike-and-wave discharges, 4 bursts of 1 to 3 seconds each, more in drowsiness. No focal slowing.",
      Activation: "Hyperventilation: one further burst of 2 seconds. Photic stimulation: no change, as entered.",
      "Events during recording": "None reported by the technician. No clinical change seen on video during the bursts.",
      Impression: "To be completed by Dr Lakshmi Narayan.",
    },
    { flags: [{ type: "missing", text: "Impression is left blank for the doctor. Vaidya writes up the findings you entered; it does not read EEG tracings." }] },
  ),

  /* ---------------------------------------------------------------------------------------- */
  /* SPEC-07: seizure diary summaries from WhatsApp                                           */
  /* ---------------------------------------------------------------------------------------- */
  d(
    "summary-diary-P039",
    "summary",
    undefined,
    {
      "Diary period": "Last 8 weeks, from the patient's WhatsApp diary. 52 of 56 daily check-ins answered.",
      "Seizures reported": "5 events in 8 weeks: 3 in the first 4 weeks and 2 in the last 4 weeks. All described by the patient's wife as lasting under 2 minutes with full recovery in about 15 minutes. 4 of 5 happened between 5 am and 8 am.",
      "Medicine taking": "Levetiracetam 500 mg twice daily. 6 missed doses reported, 5 of them evening doses. 2 of the 5 seizures came within a day of a missed dose.",
      "What the patient linked them to": "Short sleep (night shift weeks) on 3 occasions. One event after skipping dinner.",
      "Questions the patient typed for the doctor": "“Can I ride my two-wheeler to work?” and “Should I change the timing of the night tablet on night shifts?”",
    },
    { flags: [{ type: "risk", text: "4 daily check-ins were not answered (week 6). Events in that week may be under-reported." }] },
  ),
  d(
    "summary-diary-XU3",
    "summary",
    undefined,
    {
      "Diary period": "Last 9 days, since the first seizure. 9 of 9 daily check-ins answered.",
      "Seizures reported": "No further events reported.",
      "Medicine taking": "No regular medicine started yet (as per the ER note).",
      "What the patient linked it to": "Exam week: slept under 4 hours for 3 nights before the event.",
      "Questions the patient typed for the doctor": "“Can I write my exams next week?”",
    },
  ),
];
