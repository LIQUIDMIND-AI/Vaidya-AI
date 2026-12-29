import { daysAgo, hoursAgo, minsAgo } from "@/lib/format";
import type { Cohort, Language, Patient, TimelineEvent } from "@/lib/types";

// 40 synthetic patients (18 inpatients, 22 OPD) shared by every workspace.
// All names, numbers and histories are invented. Story patients used by the demo script:
//   P001 Lakshmi Devi   → insurance pre-auth at readiness 70; nurse voice charting at bed 12
//   P002 Ramesh Babu    → discharge summary (doctor) → discharge board (case worker) → final approval (insurance)
//   P006 Mohammed Rafiq → pharmacy interaction alert (warfarin + NSAID), penicillin allergy
//   P019 Geetha Krishnan→ ambient scribe; says "no allergies", record shows penicillin allergy
//   P007–P011           → today's OT list (P008 pre-auth gap, P010 implant gap)

const ev = (mins: number, cohort: Cohort, actor: string, text: string): TimelineEvent => ({ at: minsAgo(mins), cohort, actor, text });

type Seed = Omit<Patient, "uhid" | "abhaMasked" | "timeline" | "kind"> & { timeline?: TimelineEvent[] };

const P = (n: number, kind: Patient["kind"], s: Seed): Patient => ({
  ...s,
  kind,
  uhid: `SMH-26-${String(104200 + n * 37).padStart(6, "0")}`,
  abhaMasked: `XX-XXXX-XXXX-${String(1000 + ((n * 2713) % 9000))}`,
  timeline: s.timeline ?? [],
});

const ANANYA = "Dr Ananya Rao";
const VIKRAM = "Dr Vikram Shetty";

const inpatients: Patient[] = [
  P(1, "inpatient", {
    id: "P001", name: "Lakshmi Devi", age: 58, sex: "F", language: "kn",
    payer: { type: "insurer", name: "Orbit Health Insurance", policyNo: "OHI/BLR/2291847" },
    ward: "Ward 3B", bed: "12", allergies: [], doctor: ANANYA, department: "General Medicine", admittedOn: daysAgo(1), phone: "98450 1XX42",
    diagnosis: "Diabetic foot infection (cellulitis), right foot; Type 2 diabetes mellitus",
    activeMeds: ["Insulin glargine 14 U at night", "Metformin 500 mg twice daily", "Amoxicillin-clavulanate 1.2 g IV 8-hourly", "Paracetamol 650 mg if needed"],
    timeline: [
      ev(35, "nurse", "Sister Mary Thomas", "Vitals charted: BP 136/84, pulse 92, temp 37.9 °C"),
      ev(140, "insurance", "Suresh Kumar", "Pre-auth draft started for Orbit Health Insurance (readiness 70)"),
      ev(300, "doctor", ANANYA, "Admission note signed: diabetic foot infection, start IV antibiotics"),
      ev(60 * 22, "frontdesk", "Priya Nair", "Registered by document scan; Orbit e-card and Aadhaar attached"),
    ],
  }),
  P(2, "inpatient", {
    id: "P002", name: "Ramesh Babu", age: 64, sex: "M", language: "kn",
    payer: { type: "tpa", name: "ClearPath TPA", policyNo: "CP/MGI/5530912" },
    ward: "Ward 3B", bed: "04", allergies: ["Sulfonamides"], doctor: ANANYA, department: "General Medicine", admittedOn: daysAgo(5), phone: "99000 3XX18",
    diagnosis: "Community-acquired pneumonia, right lower lobe",
    activeMeds: ["Amoxicillin-clavulanate 625 mg three times daily", "Azithromycin 500 mg once daily", "Pantoprazole 40 mg once daily", "Salbutamol nebulisation if needed"],
    timeline: [
      ev(50, "doctor", ANANYA, "Ward round: afebrile 48 h, SpO2 97% on room air. Fit for discharge today"),
      ev(55, "caseworker", "Rahul Menon", "Discharge planned; waiting for summary and final approval"),
      ev(60 * 26, "nurse", "Sister Mary Thomas", "IV antibiotics switched to oral as per order"),
      ev(60 * 24 * 5, "insurance", "Suresh Kumar", "Pre-auth approved by ClearPath TPA: ₹62,000"),
      ev(60 * 24 * 5 + 90, "doctor", ANANYA, "Admitted from OPD with fever, cough and breathlessness"),
    ],
  }),
  P(3, "inpatient", {
    id: "P003", name: "Fatima Begum", age: 71, sex: "F", language: "hi",
    payer: { type: "scheme", name: "PM-JAY", policyNo: "PMJAY-KA-88104427" },
    ward: "Ward 3B", bed: "07", allergies: [], doctor: ANANYA, department: "General Medicine", admittedOn: daysAgo(4), phone: "97400 6XX31",
    diagnosis: "Heart failure with reduced ejection fraction, acute decompensation",
    activeMeds: ["Furosemide 40 mg twice daily", "Ramipril 2.5 mg once daily", "Spironolactone 25 mg once daily", "Bisoprolol 2.5 mg once daily"],
    timeline: [
      ev(95, "doctor", ANANYA, "Ward round: weight down 3.2 kg, no breathlessness at rest. Likely discharge today"),
      ev(60 * 5, "dietician", "Shruti Patil", "Low-salt cardiac diet plan approved; fluid limit 1.5 L"),
      ev(60 * 24 * 4, "caseworker", "Rahul Menon", "PM-JAY card verified; package MG-029 pre-authorised"),
    ],
  }),
  P(4, "inpatient", {
    id: "P004", name: "Suresh Patil", age: 52, sex: "M", language: "kn",
    payer: { type: "insurer", name: "Meridian General Insurance", policyNo: "MGI/HL/7741203" },
    ward: "Ward 3B", bed: "02", allergies: [], doctor: ANANYA, department: "General Medicine", admittedOn: daysAgo(2),
    diagnosis: "Acute pancreatitis, mild",
    activeMeds: ["IV fluids (Ringer lactate)", "Tramadol 50 mg if needed", "Pantoprazole 40 mg IV once daily"],
    timeline: [ev(180, "nurse", "Sister Mary Thomas", "Pain score 3/10; oral sips started"), ev(60 * 30, "doctor", ANANYA, "Admission note signed")],
  }),
  P(5, "inpatient", {
    id: "P005", name: "Anjali Hegde", age: 34, sex: "F", language: "en",
    payer: { type: "self", name: "Self-pay" },
    ward: "Ward 3B", bed: "09", allergies: [], doctor: ANANYA, department: "General Medicine", admittedOn: daysAgo(2),
    diagnosis: "Dengue fever with warning signs",
    activeMeds: ["IV fluids as per chart", "Paracetamol 650 mg 6-hourly"],
    timeline: [ev(75, "diagnostics", "Kiran Kumar", "Platelet count 62,000/µL reported"), ev(60 * 40, "doctor", ANANYA, "Admission note signed")],
  }),
  P(6, "inpatient", {
    id: "P006", name: "Mohammed Rafiq", age: 67, sex: "M", language: "hi",
    payer: { type: "insurer", name: "Orbit Health Insurance", policyNo: "OHI/BLR/1873355" },
    ward: "Ward 3B", bed: "05", allergies: ["Penicillin"], doctor: ANANYA, department: "General Medicine", admittedOn: daysAgo(3),
    diagnosis: "COPD, acute exacerbation; atrial fibrillation on anticoagulation",
    activeMeds: ["Warfarin 3 mg once daily", "Salbutamol + ipratropium nebulisation 6-hourly", "Prednisolone 30 mg once daily", "Doxycycline 100 mg twice daily"],
    timeline: [
      ev(25, "pharmacy", "Farhan Ali", "New prescription received: Diclofenac 50 mg for knee pain. Interaction check running"),
      ev(60 * 20, "diagnostics", "Kiran Kumar", "INR 2.6 reported"),
      ev(60 * 70, "doctor", ANANYA, "Admission note signed"),
    ],
  }),
  P(7, "inpatient", {
    id: "P007", name: "Venkatesh Murthy", age: 68, sex: "M", language: "kn",
    payer: { type: "insurer", name: "Orbit Health Insurance", policyNo: "OHI/BLR/3310276" },
    ward: "Ward 3B", bed: "01", allergies: [], doctor: VIKRAM, department: "Orthopaedics", admittedOn: daysAgo(1),
    diagnosis: "Osteoarthritis, right knee: for total knee replacement",
    activeMeds: ["Amlodipine 5 mg once daily", "Cefuroxime 1.5 g IV at induction"],
    timeline: [ev(200, "insurance", "Suresh Kumar", "Pre-auth approved by Orbit Health Insurance: ₹2,10,000"), ev(60 * 18, "surgeon", VIKRAM, "Consent signed; right knee marked")],
  }),
  P(8, "inpatient", {
    id: "P008", name: "Sunita Sharma", age: 55, sex: "F", language: "hi",
    payer: { type: "insurer", name: "Meridian General Insurance", policyNo: "MGI/HL/6620981" },
    ward: "Ward 3B", bed: "03", allergies: ["Latex"], doctor: VIKRAM, department: "Orthopaedics", admittedOn: daysAgo(1),
    diagnosis: "Fracture neck of femur, left: for hemiarthroplasty",
    activeMeds: ["Enoxaparin 40 mg once daily", "Paracetamol 1 g IV 8-hourly"],
    timeline: [ev(160, "insurance", "Suresh Kumar", "Pre-auth sent to Meridian General Insurance; decision awaited"), ev(60 * 20, "surgeon", VIKRAM, "Admitted from ER after a fall at home")],
  }),
  P(9, "inpatient", {
    id: "P009", name: "Thomas Mathew", age: 60, sex: "M", language: "en",
    payer: { type: "tpa", name: "ClearPath TPA", policyNo: "CP/OHI/4471830" },
    ward: "Ward 3B", bed: "06", allergies: [], doctor: VIKRAM, department: "Orthopaedics", admittedOn: daysAgo(1),
    diagnosis: "Lumbar disc prolapse L4–L5: for microdiscectomy",
    activeMeds: ["Pregabalin 75 mg at night", "Paracetamol 650 mg 8-hourly"],
  }),
  P(10, "inpatient", {
    id: "P010", name: "Kavitha Rajan", age: 43, sex: "F", language: "ta",
    payer: { type: "insurer", name: "Orbit Health Insurance", policyNo: "OHI/BLR/2954410" },
    ward: "Ward 3B", bed: "08", allergies: [], doctor: VIKRAM, department: "Orthopaedics", admittedOn: daysAgo(1),
    diagnosis: "Distal radius fracture, left: for open reduction and plating",
    activeMeds: ["Paracetamol 650 mg 8-hourly"],
  }),
  P(11, "inpatient", {
    id: "P011", name: "Abdul Kareem", age: 49, sex: "M", language: "hi",
    payer: { type: "self", name: "Self-pay" },
    ward: "Ward 3B", bed: "10", allergies: [], doctor: VIKRAM, department: "Orthopaedics", admittedOn: daysAgo(2),
    diagnosis: "Closed tibial shaft fracture, right: for intramedullary nailing",
    activeMeds: ["Enoxaparin 40 mg once daily", "Tramadol 50 mg if needed"],
  }),
  P(12, "inpatient", {
    id: "P012", name: "Shanthamma", age: 76, sex: "F", language: "kn",
    payer: { type: "scheme", name: "PM-JAY", policyNo: "PMJAY-KA-77120934" },
    ward: "Ward 3B", bed: "11", allergies: [], doctor: ANANYA, department: "General Medicine", admittedOn: daysAgo(3),
    diagnosis: "Urinary tract infection with delirium; high fall risk",
    activeMeds: ["Ceftriaxone 1 g IV once daily", "Tamsulosin 0.4 mg at night"],
    timeline: [ev(110, "nurse", "Sister Mary Thomas", "Fall risk reassessed: high. Bed rails up, yellow band on")],
  }),
  P(13, "inpatient", {
    id: "P013", name: "Gopal Reddy", age: 59, sex: "M", language: "kn",
    payer: { type: "insurer", name: "Meridian General Insurance", policyNo: "MGI/HL/5512047" },
    ward: "CCU", bed: "C2", allergies: [], doctor: "Dr Arjun Menon", department: "Cardiology", admittedOn: hoursAgo(9),
    diagnosis: "Anterior wall STEMI; primary angioplasty with one drug-eluting stent to LAD",
    activeMeds: ["Aspirin 75 mg once daily", "Ticagrelor 90 mg twice daily", "Atorvastatin 80 mg at night", "Metoprolol 25 mg twice daily"],
    timeline: [ev(60 * 8, "doctor", "Dr Arjun Menon", "Primary PCI done. Door-to-balloon 68 minutes"), ev(60 * 9, "frontdesk", "Priya Nair", "ER registration: chest pain, STEMI pathway started")],
  }),
  P(14, "inpatient", {
    id: "P014", name: "Meenakshi Iyer", age: 66, sex: "F", language: "ta",
    payer: { type: "insurer", name: "Orbit Health Insurance", policyNo: "OHI/BLR/4402718" },
    ward: "ICU", bed: "I4", allergies: ["Iodinated contrast"], doctor: "Dr Kavya Reddy", department: "Pulmonology", admittedOn: daysAgo(2),
    diagnosis: "Severe pneumonia with sepsis; on high-flow oxygen",
    activeMeds: ["Piperacillin-tazobactam 4.5 g IV 6-hourly", "Noradrenaline infusion", "Enoxaparin 40 mg once daily"],
  }),
  P(15, "inpatient", {
    id: "P015", name: "Joseph D'Costa", age: 72, sex: "M", language: "en",
    payer: { type: "tpa", name: "ClearPath TPA", policyNo: "CP/MGI/6019284" },
    ward: "ICU", bed: "I7", allergies: [], doctor: "Dr Lakshmi Narayan", department: "Neurology", admittedOn: daysAgo(1),
    diagnosis: "Acute ischaemic stroke, left MCA territory; thrombolysed",
    activeMeds: ["Aspirin 150 mg once daily (from day 2)", "Atorvastatin 40 mg at night"],
  }),
  P(16, "inpatient", {
    id: "P016", name: "Nagaraj Gowda", age: 54, sex: "M", language: "kn",
    payer: { type: "scheme", name: "PM-JAY", policyNo: "PMJAY-KA-90218856" },
    ward: "Ward 4A", bed: "03", allergies: [], doctor: "Dr Sanjay Gupta", department: "Nephrology", admittedOn: daysAgo(2),
    diagnosis: "Chronic kidney disease stage 5 on maintenance haemodialysis; fluid overload",
    activeMeds: ["Erythropoietin 4,000 IU with dialysis", "Sevelamer 800 mg three times daily", "Amlodipine 10 mg once daily"],
  }),
  P(17, "inpatient", {
    id: "P017", name: "Rekha Nambiar", age: 38, sex: "F", language: "en",
    payer: { type: "insurer", name: "Orbit Health Insurance", policyNo: "OHI/BLR/3877120" },
    ward: "Ward 4A", bed: "08", allergies: [], doctor: "Dr Fatima Sheikh", department: "Gastroenterology", admittedOn: daysAgo(1),
    diagnosis: "Symptomatic gallstones; laparoscopic cholecystectomy, post-op day 1",
    activeMeds: ["Paracetamol 1 g 8-hourly", "Ondansetron 4 mg if needed"],
  }),
  P(18, "inpatient", {
    id: "P018", name: "Aarav Kulkarni", age: 6, sex: "M", language: "kn",
    payer: { type: "insurer", name: "Meridian General Insurance", policyNo: "MGI/HL/8830155" },
    ward: "Paediatric ward", bed: "P2", allergies: ["Egg"], doctor: "Dr Kavya Reddy", department: "Paediatrics", admittedOn: daysAgo(1),
    diagnosis: "Acute asthma exacerbation",
    activeMeds: ["Salbutamol nebulisation 4-hourly", "Prednisolone 20 mg once daily"],
  }),
];

const opdSeed: [string, number, "M" | "F", Language, Patient["payer"]["type"], string, string, string, string[], string[]][] = [
  // name, age, sex, language, payer type, payer name, reason / diagnosis, doctor, allergies, meds
  ["Geetha Krishnan", 46, "F", "en", "insurer", "Orbit Health Insurance", "Fever and cough for 4 days", ANANYA, ["Penicillin"], ["Telmisartan 40 mg once daily"]],
  ["Ravi Shankar", 51, "M", "kn", "self", "Self-pay", "Type 2 diabetes: 3-month review", ANANYA, [], ["Metformin 1 g twice daily", "Glimepiride 1 mg once daily"]],
  ["Padma Subramaniam", 63, "F", "ta", "insurer", "Meridian General Insurance", "Hypertension follow-up; ankle swelling", ANANYA, [], ["Amlodipine 10 mg once daily"]],
  ["Imtiaz Ahmed", 39, "M", "hi", "self", "Self-pay", "Acidity and upper abdominal pain", ANANYA, [], []],
  ["Shobha Rani", 57, "F", "kn", "scheme", "PM-JAY", "Hypothyroidism review; tiredness", ANANYA, [], ["Levothyroxine 75 mcg once daily"]],
  ["Dinesh Kamath", 44, "M", "kn", "tpa", "ClearPath TPA", "Pre-employment health check", ANANYA, [], []],
  ["Nirmala Joshi", 68, "F", "hi", "insurer", "Orbit Health Insurance", "Giddiness on standing; on 5 medicines", ANANYA, ["Aspirin"], ["Ramipril 5 mg once daily", "Hydrochlorothiazide 12.5 mg once daily", "Clopidogrel 75 mg once daily"]],
  ["Prakash Naik", 35, "M", "kn", "self", "Self-pay", "Viral fever with body ache", ANANYA, [], []],
  ["Sarala Devi", 61, "F", "kn", "scheme", "PM-JAY", "Knee pain; diabetes review", ANANYA, [], ["Metformin 500 mg twice daily"]],
  ["Harish Bhat", 29, "M", "en", "self", "Self-pay", "Migraine follow-up", ANANYA, [], ["Propranolol 20 mg twice daily"]],
  ["Zainab Khan", 48, "F", "hi", "insurer", "Meridian General Insurance", "Anaemia work-up", ANANYA, [], ["Ferrous sulphate 200 mg once daily"]],
  ["Krishnamurthy R", 74, "M", "kn", "tpa", "ClearPath TPA", "Cataract pre-op physician fitness", ANANYA, [], ["Tamsulosin 0.4 mg at night"]],
  ["Basavaraj Hiremath", 62, "M", "kn", "insurer", "Orbit Health Insurance", "Chest pain on exertion; post-angioplasty review", "Dr Arjun Menon", [], ["Aspirin 75 mg once daily", "Rosuvastatin 20 mg at night"]],
  ["Leela Menon", 70, "F", "en", "insurer", "Meridian General Insurance", "Heart failure clinic follow-up", "Dr Arjun Menon", [], ["Furosemide 40 mg once daily", "Sacubitril-valsartan 50 mg twice daily"]],
  ["Yusuf Pasha", 58, "M", "hi", "scheme", "PM-JAY", "Cough for 3 weeks with weight loss", "Dr Kavya Reddy", [], []],
  ["Deepika Rao", 31, "F", "kn", "self", "Self-pay", "Asthma review; inhaler technique", "Dr Kavya Reddy", [], ["Budesonide-formoterol inhaler twice daily"]],
  ["Hanumanthappa", 65, "M", "kn", "scheme", "PM-JAY", "CKD stage 4 review", "Dr Sanjay Gupta", [], ["Furosemide 40 mg once daily", "Calcium acetate 667 mg three times daily"]],
  ["Vidya Prabhu", 42, "F", "en", "insurer", "Orbit Health Insurance", "Screening colonoscopy: pre-procedure visit", "Dr Fatima Sheikh", [], []],
  ["Chandrashekar M", 55, "M", "kn", "tpa", "ClearPath TPA", "Fatty liver follow-up", "Dr Fatima Sheikh", [], []],
  ["Aisha Siddiqui", 27, "F", "hi", "self", "Self-pay", "Hearing loss, left ear; audiometry review", "Dr Rohan Joshi", [], []],
  ["Raghavendra Acharya", 36, "M", "kn", "insurer", "Meridian General Insurance", "Epilepsy review; seizure diary", "Dr Lakshmi Narayan", [], ["Levetiracetam 500 mg twice daily"]],
  ["Mallika Shenoy", 66, "F", "kn", "insurer", "Orbit Health Insurance", "6-week review after left knee replacement", VIKRAM, [], ["Paracetamol 650 mg if needed"]],
];

const deptOf = (doctor: string) =>
  ({ [ANANYA]: "General Medicine", "Dr Arjun Menon": "Cardiology", "Dr Kavya Reddy": "Pulmonology", "Dr Sanjay Gupta": "Nephrology", "Dr Fatima Sheikh": "Gastroenterology", "Dr Rohan Joshi": "ENT", "Dr Lakshmi Narayan": "Neurology", [VIKRAM]: "Orthopaedics" })[doctor] ?? "General Medicine";

const opd: Patient[] = opdSeed.map(([name, age, sex, language, ptype, pname, reason, doctor, allergies, meds], i) => {
  const n = 19 + i;
  const id = `P${String(n).padStart(3, "0")}`;
  const timeline: TimelineEvent[] = [ev(20 + i * 9, "frontdesk", "Priya Nair", `Checked in for OPD with ${doctor}`)];
  if (id === "P019") {
    timeline.push(ev(60 * 24 * 190, "doctor", ANANYA, "OPD visit: rash after amoxicillin. Penicillin allergy recorded"));
    timeline.push(ev(60 * 24 * 190 + 30, "pharmacy", "Farhan Ali", "Allergy alert added to pharmacy profile: Penicillin"));
  }
  return P(n, "opd", {
    id, name, age, sex, language,
    payer: { type: ptype, name: pname, policyNo: ptype === "self" ? undefined : `${pname.split(" ").map((w) => w[0]).join("").toUpperCase()}/${String(3301200 + n * 4127)}` },
    allergies, activeMeds: meds, diagnosis: reason, doctor, department: deptOf(doctor), timeline,
  });
});

export const patients: Patient[] = [...inpatients, ...opd];
export const patientById = (id: string | undefined | null) => patients.find((p) => p.id === id);
