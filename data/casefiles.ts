// FILES-01: patient files. A persona adds a patient's papers (lab reports, old consultations, scans)
// and asks Vaidya about them. Every answer is grounded in five kinds of source and shows each one.
// Everything here is synthetic and scripted: no document is really read and no model is called.

export type Ground = "record" | "knowledge" | "web" | "feedback" | "cases";

export const GROUNDS: Record<Ground, { label: string; short: string; icon: string; blurb: string }> = {
  record: { label: "This patient's documents", short: "Patient documents", icon: "FileText", blurb: "The reports and notes added to this file. Each answer points to the page and line." },
  knowledge: { label: "Medical knowledge", short: "Medical knowledge", icon: "BookOpenCheck", blurb: "The hospital's SOPs, formulary and approved clinical references in the knowledge hub." },
  web: { label: "Crawled web sources", short: "Web sources", icon: "Globe", blurb: "Regulator, drug-label and insurer pages that the crawler watches and keeps a dated copy of." },
  feedback: { label: "Clinician feedback", short: "Clinician feedback", icon: "MessageSquareHeart", blurb: "Corrections and reports from staff here. A confirmed correction changes later answers." },
  cases: { label: "Similar past cases", short: "Similar cases", icon: "Users", blurb: "De-identified cases from this hospital that match on age band, findings and treatment." },
};

export type DocKind = "Lab report" | "Consultation" | "Imaging" | "ECG" | "Prescription" | "Discharge summary" | "Pathology" | "Insurance" | "Uploaded";

export interface CaseDoc {
  id: string;
  kind: DocKind;
  title: string;
  from: string;
  date: string;
  pages: number;
  /** What the page says, as label and value rows. */
  lines: [string, string][];
}

export interface Evidence {
  ground: Ground;
  title: string;
  ref: string;
  quote: string;
  /** For patient documents: the document to open, and the row to highlight. */
  docId?: string;
  line?: number;
}

export type CaseFigure =
  | { kind: "trend"; title: string; caption: string; unit: string; points: { label: string; value: number }[]; target?: { value: number; label: string } }
  | { kind: "xray"; title: string; caption: string; zone: "right-lower" | "left-upper"; label: string }
  | { kind: "ecg"; title: string; caption: string; leads: { name: string; raised: boolean }[] }
  | { kind: "smear"; title: string; caption: string; notes: string[] };

export interface CaseAnswer {
  id: string;
  q: string;
  keywords: string[];
  text: string;
  figure?: CaseFigure;
  evidence: Evidence[];
  /** Only offered after this document has been added. */
  needs?: string;
}

export interface CaseFile {
  id: string;
  patient: { name: string; age: number; sex: "M" | "F"; uhid: string };
  reason: string;
  /** Personas for whom this is the default file. */
  for: string[];
  docs: CaseDoc[];
  /** A sample document that can be added during the demo. */
  sample: CaseDoc;
  answers: CaseAnswer[];
}

const REVIEW = "This is a reading aid for the treating doctor, not a diagnosis.";

export const caseFiles: CaseFile[] = [
  // ---------------------------------------------------------------- diabetes review
  {
    id: "imran",
    patient: { name: "Imran Sheikh", age: 49, sex: "M", uhid: "SH-204817" },
    reason: "Diabetes review, tiredness for a month",
    for: ["ananya", "farhan"],
    docs: [
      {
        id: "imran-lab",
        kind: "Lab report",
        title: "Outside lab report",
        from: "Clearview Diagnostics",
        date: "28 Dec 2026",
        pages: 2,
        lines: [
          ["Glycosylated haemoglobin (HbA1c)", "8.6 %"],
          ["Fasting blood sugar", "168 mg/dL"],
          ["Serum creatinine", "0.9 mg/dL"],
          ["eGFR", "92 mL/min/1.73 m²"],
          ["Urine albumin to creatinine ratio", "22 mg/g"],
        ],
      },
      {
        id: "imran-consult",
        kind: "Consultation",
        title: "Previous consultation note",
        from: "Dr P. Kamath, family physician",
        date: "14 Sep 2026",
        pages: 1,
        lines: [
          ["Complaint", "Routine diabetes follow-up, no new symptoms"],
          ["HbA1c today", "7.9 % (was 7.4 % in June 2026)"],
          ["Medicines", "Metformin 500 mg twice daily, continued"],
          ["Advice", "Diet review, walk daily, repeat HbA1c in 3 months"],
        ],
      },
      {
        id: "imran-rx",
        kind: "Prescription",
        title: "Current prescription",
        from: "Photo taken at the front desk",
        date: "14 Sep 2026",
        pages: 1,
        lines: [
          ["1", "Metformin 500 mg, twice daily after food"],
          ["2", "Telmisartan 40 mg, once daily"],
          ["Allergies noted", "None known"],
        ],
      },
    ],
    sample: {
      id: "imran-eye",
      kind: "Consultation",
      title: "Eye screening report",
      from: "Sunrise Hospital, Ophthalmology",
      date: "30 Dec 2026",
      pages: 1,
      lines: [
        ["Test", "Dilated fundus photograph, both eyes"],
        ["Right eye", "No diabetic retinopathy seen"],
        ["Left eye", "No diabetic retinopathy seen"],
        ["Advice", "Repeat screening in 12 months"],
      ],
    },
    answers: [
      {
        id: "imran-summary",
        q: "Summarise what he has brought with him",
        keywords: ["summarise", "summary", "brought", "overview", "documents"],
        text: "Three documents, read in full.\n\n• Outside lab report (28 Dec): HbA1c 8.6 %, fasting sugar 168 mg/dL, creatinine 0.9 mg/dL, eGFR 92.\n• Previous consultation (14 Sep): HbA1c was 7.9 %, up from 7.4 % in June. Metformin 500 mg twice daily was continued.\n• Current prescription: metformin and telmisartan. No allergies noted.\n\nThe one change across the papers is HbA1c, which has risen at each of the last three tests.",
        evidence: [
          { ground: "record", title: "Outside lab report", ref: "Page 1, Biochemistry", quote: "Glycosylated haemoglobin (HbA1c): 8.6 %", docId: "imran-lab", line: 0 },
          { ground: "record", title: "Previous consultation note", ref: "Page 1", quote: "HbA1c today: 7.9 % (was 7.4 % in June 2026)", docId: "imran-consult", line: 1 },
          { ground: "record", title: "Current prescription", ref: "Page 1", quote: "Metformin 500 mg, twice daily after food", docId: "imran-rx", line: 0 },
          { ground: "feedback", title: "Correction by Dr Ananya Rao, General Medicine", ref: "Reported 3 weeks ago, confirmed", quote: "A skewed scan was read as 6.8 % when the page said 8.6 %. Numbers on low-quality pages are now read twice and shown with the page." },
        ],
      },
      {
        id: "imran-trend",
        q: "Show how his HbA1c has moved",
        keywords: ["hba1c", "trend", "moved", "chart", "graph", "sugar"],
        text: "HbA1c has risen at each test: 7.4 % in June, 7.9 % in September and 8.6 % now, on the same dose of metformin throughout. The hospital's diabetes guideline uses under 7 % as the usual target for most adults.",
        figure: { kind: "trend", title: "HbA1c, last three tests", caption: "Drawn from the values in two of his documents.", unit: "%", points: [{ label: "Jun 2026", value: 7.4 }, { label: "Sep 2026", value: 7.9 }, { label: "Dec 2026", value: 8.6 }], target: { value: 7, label: "Usual target, under 7 %" } },
        evidence: [
          { ground: "record", title: "Outside lab report", ref: "Page 1, Biochemistry", quote: "Glycosylated haemoglobin (HbA1c): 8.6 %", docId: "imran-lab", line: 0 },
          { ground: "record", title: "Previous consultation note", ref: "Page 1", quote: "HbA1c today: 7.9 % (was 7.4 % in June 2026)", docId: "imran-consult", line: 1 },
          { ground: "knowledge", title: "Standard treatment guideline, type 2 diabetes", ref: "Knowledge hub, section 3.1", quote: "An HbA1c below 7 % is the usual target for most non-pregnant adults. Individualise for age and other illness." },
          { ground: "cases", title: "23 similar adults at Sunrise Hospital, last 12 months", ref: "HbA1c 8 to 9 % on one medicine", quote: "In 17 of 23 the plan was changed at the same visit. Median HbA1c three months later was 7.6 %." },
        ],
      },
      {
        id: "imran-kidney",
        q: "Is his kidney function a concern for his current medicines?",
        keywords: ["kidney", "renal", "egfr", "creatinine", "metformin"],
        text: "Nothing in his documents suggests one. eGFR is 92 and creatinine is 0.9 mg/dL, both inside the range printed on the report. The formulary asks for a metformin dose review only when eGFR falls below 45, and the drug label says the same.",
        evidence: [
          { ground: "record", title: "Outside lab report", ref: "Page 2, Renal profile", quote: "eGFR: 92 mL/min/1.73 m²", docId: "imran-lab", line: 3 },
          { ground: "knowledge", title: "Hospital Formulary, metformin", ref: "Knowledge hub, renal dosing table", quote: "Review the dose when eGFR is below 45. Do not use when eGFR is below 30." },
          { ground: "web", title: "Drug label, metformin tablets", ref: "Regulator's label register, copy dated 12 Dec 2026", quote: "Assess renal function before starting and at least once a year. Contraindicated when eGFR is below 30 mL/min/1.73 m²." },
        ],
      },
      {
        id: "imran-similar",
        q: "What happened in similar cases here?",
        keywords: ["similar", "cases", "others", "past", "usually"],
        text: "Twenty-three adults seen here in the last 12 months match him on age band, HbA1c between 8 and 9 % and treatment with one medicine. In 17 the plan was changed at the same visit and in 6 after a repeat test. Three months later the median HbA1c was 7.6 %.\n\nThis describes what was done, not what should be done for him.",
        evidence: [
          { ground: "cases", title: "23 similar adults at Sunrise Hospital", ref: "De-identified, Jan to Dec 2026", quote: "Match on age 40 to 59, HbA1c 8 to 9 %, one oral medicine, eGFR above 60." },
          { ground: "knowledge", title: "Standard treatment guideline, type 2 diabetes", ref: "Knowledge hub, section 4.2", quote: "If the target is not met after three months at the full tolerated dose, review adherence and consider adding a second medicine." },
          { ground: "feedback", title: "Note from the Medicine department review", ref: "Agreed in the November audit", quote: "Similar-case summaries must state the match rules and must never be worded as advice." },
        ],
      },
      {
        id: "imran-eye-q",
        q: "What does the new eye screening report add?",
        keywords: ["eye", "retina", "screening", "new"],
        needs: "imran-eye",
        text: "The eye screening report of 30 Dec shows no diabetic retinopathy in either eye, with a repeat advised in 12 months. That matches the guideline's yearly screening interval, so nothing is overdue.",
        evidence: [
          { ground: "record", title: "Eye screening report", ref: "Page 1", quote: "Right eye: No diabetic retinopathy seen", docId: "imran-eye", line: 1 },
          { ground: "knowledge", title: "Standard treatment guideline, type 2 diabetes", ref: "Knowledge hub, section 6.1", quote: "Screen for retinopathy at diagnosis and every year after that." },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------- cough, chest X-ray
  {
    id: "lakshmi",
    patient: { name: "Lakshmi Devi", age: 62, sex: "F", uhid: "SH-198220" },
    reason: "Cough for three weeks, not better after one course of tablets",
    for: ["rohit", "mary"],
    docs: [
      {
        id: "lakshmi-xray",
        kind: "Imaging",
        title: "Chest X-ray report",
        from: "City Scan Centre",
        date: "27 Dec 2026",
        pages: 1,
        lines: [
          ["View", "PA, erect"],
          ["Lungs", "Patchy opacity in the right lower zone. Left lung clear."],
          ["Heart", "Normal size"],
          ["Pleura", "No effusion"],
          ["Impression", "Right lower zone consolidation. Suggest clinical correlation and follow-up film."],
        ],
      },
      {
        id: "lakshmi-cbc",
        kind: "Lab report",
        title: "Complete blood count",
        from: "City Scan Centre",
        date: "27 Dec 2026",
        pages: 1,
        lines: [
          ["Haemoglobin", "12.1 g/dL"],
          ["Total white cell count", "13,200 /µL (reference 4,000 to 11,000)"],
          ["Neutrophils", "78 %"],
          ["Platelets", "2.9 lakh /µL"],
        ],
      },
      {
        id: "lakshmi-consult",
        kind: "Consultation",
        title: "Previous consultation note",
        from: "Dr S. Hebbar, neighbourhood clinic",
        date: "12 Dec 2026",
        pages: 1,
        lines: [
          ["Complaint", "Cough with sputum for one week, mild fever"],
          ["Given", "Amoxicillin for 5 days, cough syrup"],
          ["Allergies", "None known"],
          ["Advice", "Chest X-ray if not better in a week"],
        ],
      },
    ],
    sample: {
      id: "lakshmi-sputum",
      kind: "Pathology",
      title: "Sputum report",
      from: "Sunrise Hospital, Microbiology",
      date: "30 Dec 2026",
      pages: 1,
      lines: [
        ["Sample", "Sputum, early morning, good quality"],
        ["Gram stain", "Many pus cells, gram-positive cocci in pairs"],
        ["Test for tuberculosis", "Not detected"],
        ["Culture", "In progress, report in 48 hours"],
      ],
    },
    answers: [
      {
        id: "lakshmi-summary",
        q: "Summarise her papers for me",
        keywords: ["summarise", "summary", "papers", "overview", "documents"],
        text: "Three documents.\n\n• Clinic note (12 Dec): one week of cough with sputum, given amoxicillin for 5 days. No allergies.\n• Chest X-ray report (27 Dec): patchy opacity in the right lower zone, left lung clear, no effusion.\n• Blood count (27 Dec): white cell count 13,200, above the reference range. Haemoglobin and platelets are in range.\n\nShe is now in the third week of cough and has completed one course of antibiotic.",
        evidence: [
          { ground: "record", title: "Previous consultation note", ref: "Page 1", quote: "Given: Amoxicillin for 5 days, cough syrup", docId: "lakshmi-consult", line: 1 },
          { ground: "record", title: "Chest X-ray report", ref: "Page 1, Impression", quote: "Right lower zone consolidation. Suggest clinical correlation and follow-up film.", docId: "lakshmi-xray", line: 4 },
          { ground: "record", title: "Complete blood count", ref: "Page 1", quote: "Total white cell count: 13,200 /µL (reference 4,000 to 11,000)", docId: "lakshmi-cbc", line: 1 },
        ],
      },
      {
        id: "lakshmi-xray-q",
        q: "Show me where the X-ray finding is",
        keywords: ["x-ray", "xray", "where", "finding", "opacity", "show", "image"],
        text: "The report places the finding in the right lower zone. The sketch below marks that zone. It is drawn from the words of the report: the film itself was not sent, so I cannot show or read the actual image.",
        figure: { kind: "xray", title: "Where the report places the finding", caption: "A schematic drawn from the report's text. It is not the patient's film.", zone: "right-lower", label: "Patchy opacity, right lower zone" },
        evidence: [
          { ground: "record", title: "Chest X-ray report", ref: "Page 1, Lungs", quote: "Patchy opacity in the right lower zone. Left lung clear.", docId: "lakshmi-xray", line: 1 },
          { ground: "feedback", title: "Correction by Dr Rohit Bhandari, Radiology", ref: "Reported last month, confirmed", quote: "Right and left are the patient's, not the viewer's. Schematics now label both sides and show the patient's right on the left of the picture." },
          { ground: "knowledge", title: "Radiology reporting SOP", ref: "Knowledge hub, section 2.4", quote: "State the side and the zone for every focal finding, and compare with earlier films when they exist." },
        ],
      },
      {
        id: "lakshmi-policy",
        q: "What does our policy say when a first antibiotic course has not worked?",
        keywords: ["policy", "antibiotic", "course", "not worked", "failed", "next"],
        text: "The antibiotic policy asks for three things before a second course: confirm the first course was taken in full, send a sputum sample before any new antibiotic, and review the choice at 48 to 72 hours once results are back. It does not name a second-line medicine without a culture result.",
        evidence: [
          { ground: "knowledge", title: "Antibiotic Policy and Antimicrobial Stewardship", ref: "Knowledge hub, section 5.4, page 15", quote: "All antibiotic prescriptions are reviewed at 48 to 72 hours. Send cultures before changing therapy wherever possible." },
          { ground: "record", title: "Previous consultation note", ref: "Page 1", quote: "Given: Amoxicillin for 5 days, cough syrup", docId: "lakshmi-consult", line: 1 },
          { ground: "web", title: "National treatment guidelines for antimicrobial use", ref: "Health ministry site, copy dated 3 Dec 2026", quote: "Non-resolving pneumonia after a full course needs reassessment of the diagnosis before a change of antibiotic." },
        ],
      },
      {
        id: "lakshmi-similar",
        q: "What happened in similar cases here?",
        keywords: ["similar", "cases", "others", "past", "usually"],
        text: "Fourteen patients over 60 seen here in the last 12 months had a lower-zone opacity that had not cleared after one course of antibiotic. Sputum was sent in 12. Eleven had a follow-up film within six weeks, and it had cleared in 9.\n\nThis describes what was done, not what should be done for her.",
        evidence: [
          { ground: "cases", title: "14 similar patients at Sunrise Hospital", ref: "De-identified, Jan to Dec 2026", quote: "Match on age over 60, lower-zone opacity on chest X-ray, one completed antibiotic course." },
          { ground: "knowledge", title: "Radiology reporting SOP", ref: "Knowledge hub, section 5.1", quote: "Advise a follow-up film at six weeks for consolidation in adults over 50." },
        ],
      },
      {
        id: "lakshmi-sputum-q",
        q: "What does the new sputum report add?",
        keywords: ["sputum", "new", "culture", "gram"],
        needs: "lakshmi-sputum",
        text: "The sample was good quality. The stain shows many pus cells with gram-positive cocci in pairs, and the test for tuberculosis is negative. The culture is still running and is due in 48 hours, which is when the policy asks for the antibiotic to be reviewed.",
        evidence: [
          { ground: "record", title: "Sputum report", ref: "Page 1", quote: "Gram stain: Many pus cells, gram-positive cocci in pairs", docId: "lakshmi-sputum", line: 1 },
          { ground: "record", title: "Sputum report", ref: "Page 1", quote: "Culture: In progress, report in 48 hours", docId: "lakshmi-sputum", line: 3 },
          { ground: "knowledge", title: "Antibiotic Policy and Antimicrobial Stewardship", ref: "Knowledge hub, section 5.4, page 15", quote: "All antibiotic prescriptions are reviewed at 48 to 72 hours." },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------- chest pain, ECG
  {
    id: "ramesh",
    patient: { name: "Ramesh Babu", age: 58, sex: "M", uhid: "SH-176403" },
    reason: "Chest pain since morning, stent placed in 2024",
    for: ["arjun", "meenal", "sameer", "suresh"],
    docs: [
      {
        id: "ramesh-ecg",
        kind: "ECG",
        title: "ECG, emergency room",
        from: "Sunrise Hospital, ER",
        date: "31 Dec 2026, 9:42 am",
        pages: 1,
        lines: [
          ["Rate and rhythm", "88 per minute, sinus rhythm"],
          ["Machine reading", "ST elevation in II, III and aVF"],
          ["Other leads", "No ST change in V1 to V6"],
          ["Status", "Machine reading only. Not yet confirmed by a doctor."],
        ],
      },
      {
        id: "ramesh-discharge",
        kind: "Discharge summary",
        title: "Discharge summary, 2024",
        from: "Sunrise Hospital, Cardiology",
        date: "18 Mar 2024",
        pages: 3,
        lines: [
          ["Procedure", "Angioplasty with one stent to the left anterior descending artery"],
          ["ECG at discharge", "Sinus rhythm, no ST change"],
          ["Medicines", "Aspirin, clopidogrel, atorvastatin, metoprolol"],
          ["Allergies", "Iodinated contrast: mild rash in 2024, pre-medication given"],
        ],
      },
      {
        id: "ramesh-echo",
        kind: "Imaging",
        title: "Echocardiogram report",
        from: "Sunrise Hospital, Cardiology",
        date: "9 Jun 2026",
        pages: 1,
        lines: [
          ["Ejection fraction", "45 %"],
          ["Wall motion", "Mild hypokinesia of the anterior wall"],
          ["Valves", "Normal"],
        ],
      },
      {
        id: "ramesh-policy",
        kind: "Insurance",
        title: "Insurance card and policy schedule",
        from: "Orbit Health Insurance",
        date: "Valid to 31 Mar 2027",
        pages: 2,
        lines: [
          ["Sum insured", "₹5,00,000, cashless at network hospitals"],
          ["Room category", "Single private room"],
          ["Emergency admission", "Intimation within 24 hours of admission"],
        ],
      },
    ],
    sample: {
      id: "ramesh-trop",
      kind: "Lab report",
      title: "Troponin result",
      from: "Sunrise Hospital, Laboratory",
      date: "31 Dec 2026, 10:05 am",
      pages: 1,
      lines: [
        ["High-sensitivity troponin I", "412 ng/L (reference below 34)"],
        ["Flag", "Critical value, phoned to ER at 10:07 am"],
        ["Acknowledged by", "Dr Meenal Kulkarni, 10:08 am"],
      ],
    },
    answers: [
      {
        id: "ramesh-ecg-q",
        q: "What does today's ECG show against his old one?",
        keywords: ["ecg", "old", "compare", "against", "today", "st"],
        text: "Today's machine reading reports ST elevation in leads II, III and aVF. His ECG at discharge in 2024 showed no ST change, so this is new compared with the last one on file. The strips below show the three leads the machine flagged.\n\nThe reading is the machine's and has not been confirmed by a doctor.",
        figure: { kind: "ecg", title: "Leads flagged by the machine", caption: "A schematic of the pattern the machine describes. It is not the patient's tracing.", leads: [{ name: "II", raised: true }, { name: "III", raised: true }, { name: "aVF", raised: true }, { name: "V2", raised: false }] },
        evidence: [
          { ground: "record", title: "ECG, emergency room", ref: "Page 1, machine reading", quote: "ST elevation in II, III and aVF", docId: "ramesh-ecg", line: 1 },
          { ground: "record", title: "Discharge summary, 2024", ref: "Page 2", quote: "ECG at discharge: Sinus rhythm, no ST change", docId: "ramesh-discharge", line: 1 },
          { ground: "knowledge", title: "Chest Pain Pathway, Emergency Department", ref: "Knowledge hub, step 2", quote: "A doctor reads every ECG within 10 minutes of arrival. A machine reading is never acted on alone." },
          { ground: "feedback", title: "Correction by Dr Arjun Menon, Cardiology", ref: "Reported 2 months ago, confirmed", quote: "Always say whether a reading is the machine's or a doctor's, and compare with the last ECG on file." },
        ],
      },
      {
        id: "ramesh-summary",
        q: "Summarise his history from these papers",
        keywords: ["summarise", "summary", "history", "overview", "papers"],
        text: "Four documents.\n\n• 2024 discharge summary: one stent to the left anterior descending artery. On aspirin, clopidogrel, atorvastatin and metoprolol.\n• Echo (June 2026): ejection fraction 45 %, mild hypokinesia of the anterior wall.\n• Today's ECG: machine reading of ST elevation in II, III and aVF, not yet confirmed.\n• Insurance: Orbit Health Insurance, cashless, valid to March 2027.\n\nOne thing to see before any scan with dye: a contrast allergy is recorded in the 2024 summary.",
        evidence: [
          { ground: "record", title: "Discharge summary, 2024", ref: "Page 1", quote: "Angioplasty with one stent to the left anterior descending artery", docId: "ramesh-discharge", line: 0 },
          { ground: "record", title: "Discharge summary, 2024", ref: "Page 3, Allergies", quote: "Iodinated contrast: mild rash in 2024, pre-medication given", docId: "ramesh-discharge", line: 3 },
          { ground: "record", title: "Echocardiogram report", ref: "Page 1", quote: "Ejection fraction: 45 %", docId: "ramesh-echo", line: 0 },
          { ground: "knowledge", title: "Contrast Media Safety SOP", ref: "Knowledge hub, section 3", quote: "Ask about and record any earlier contrast reaction before every contrast study." },
        ],
      },
      {
        id: "ramesh-insurer",
        q: "What will the insurer need for this admission?",
        keywords: ["insurer", "insurance", "cashless", "preauth", "pre-auth", "orbit", "need"],
        text: "For an emergency admission, Orbit Health Insurance needs intimation within 24 hours, then the pre-authorisation form with the admission note, the ECG and the treating doctor's estimate. Its website added one requirement this month: a copy of the earlier stent's implant sticker for any repeat cardiac procedure.",
        evidence: [
          { ground: "record", title: "Insurance card and policy schedule", ref: "Page 2", quote: "Emergency admission: Intimation within 24 hours of admission", docId: "ramesh-policy", line: 2 },
          { ground: "knowledge", title: "Orbit Health Insurance, cashless policy", ref: "Knowledge hub, clause 4.2", quote: "Emergency pre-authorisation requests carry the admission note, first investigations and a cost estimate signed by the treating doctor." },
          { ground: "web", title: "Orbit Health Insurance, provider circulars page", ref: "Crawled 22 Dec 2026, change detected", quote: "From 1 January, repeat cardiac interventions require the implant sticker or invoice of the earlier device." },
          { ground: "cases", title: "31 cardiac cashless claims with this insurer", ref: "Sunrise TPA desk, last 6 months", quote: "9 of 31 received a query. The most common was a missing estimate signature (5 of 9)." },
        ],
      },
      {
        id: "ramesh-similar",
        q: "What happened in similar cases here?",
        keywords: ["similar", "cases", "others", "past", "usually"],
        text: "Nineteen patients with an earlier stent came to this emergency room with chest pain and a machine reading of ST elevation in the last 12 months. A doctor confirmed the reading in 15 and changed it in 4. For the 15, the median time from arrival to the cath lab was 52 minutes.\n\nThis describes what was done, not what should be done for him.",
        evidence: [
          { ground: "cases", title: "19 similar patients at Sunrise Hospital", ref: "De-identified, Jan to Dec 2026", quote: "Match on earlier stent, chest pain at arrival, machine reading of ST elevation." },
          { ground: "knowledge", title: "Chest Pain Pathway, Emergency Department", ref: "Knowledge hub, step 4", quote: "Target from arrival to cath lab is within 90 minutes when the doctor confirms ST elevation." },
          { ground: "feedback", title: "Emergency department audit note", ref: "Agreed in the October audit", quote: "4 of 19 machine readings were changed by a doctor. Similar-case answers must show this number." },
        ],
      },
      {
        id: "ramesh-trop-q",
        q: "What does the new troponin result add?",
        keywords: ["troponin", "new", "critical", "result"],
        needs: "ramesh-trop",
        text: "Troponin I is 412 ng/L against a reference of below 34. The lab marked it a critical value, phoned the ER at 10:07 am, and Dr Meenal Kulkarni acknowledged it at 10:08 am. The call-back loop required by the lab's SOP is complete.",
        evidence: [
          { ground: "record", title: "Troponin result", ref: "Page 1", quote: "High-sensitivity troponin I: 412 ng/L (reference below 34)", docId: "ramesh-trop", line: 0 },
          { ground: "record", title: "Troponin result", ref: "Page 1", quote: "Acknowledged by: Dr Meenal Kulkarni, 10:08 am", docId: "ramesh-trop", line: 2 },
          { ground: "knowledge", title: "Critical Value Reporting SOP, Laboratory", ref: "Knowledge hub, section 2", quote: "Critical values are phoned to the treating team within 15 minutes and the name of the person who acknowledged is recorded." },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------- anaemia work-up
  {
    id: "anil",
    patient: { name: "Anil Shetty", age: 49, sex: "M", uhid: "SH-211095" },
    reason: "Tiredness, low haemoglobin found before planned knee surgery",
    for: ["kavita", "vikram"],
    docs: [
      {
        id: "anil-cbc",
        kind: "Lab report",
        title: "Complete blood count",
        from: "Sunrise Hospital, Laboratory",
        date: "29 Dec 2026",
        pages: 1,
        lines: [
          ["Haemoglobin", "8.4 g/dL (reference 13 to 17)"],
          ["Mean cell volume (MCV)", "68 fL (reference 80 to 100)"],
          ["Total white cell count", "7,100 /µL"],
          ["Platelets", "4.6 lakh /µL"],
        ],
      },
      {
        id: "anil-smear",
        kind: "Pathology",
        title: "Peripheral smear report",
        from: "Sunrise Hospital, Pathology",
        date: "29 Dec 2026",
        pages: 1,
        lines: [
          ["Red cells", "Microcytic, hypochromic. A few pencil cells seen."],
          ["White cells", "Normal in number and form"],
          ["Platelets", "Adequate, mildly increased"],
          ["Impression", "Microcytic hypochromic anaemia. Advise iron studies."],
        ],
      },
      {
        id: "anil-iron",
        kind: "Lab report",
        title: "Iron studies",
        from: "Sunrise Hospital, Laboratory",
        date: "30 Dec 2026",
        pages: 1,
        lines: [
          ["Serum ferritin", "6 ng/mL (reference 30 to 400)"],
          ["Serum iron", "28 µg/dL (reference 60 to 170)"],
          ["Transferrin saturation", "7 %"],
        ],
      },
      {
        id: "anil-consult",
        kind: "Consultation",
        title: "Pre-operative consultation",
        from: "Dr Vikram Shetty, Orthopaedics",
        date: "22 Dec 2026",
        pages: 1,
        lines: [
          ["Plan", "Right total knee replacement, date to be fixed"],
          ["Earlier haemoglobin", "10.9 g/dL in March 2026, 9.6 g/dL in August 2026 (outside reports)"],
          ["Medicines", "Painkiller tablets most days for knee pain, for about two years"],
          ["Advice", "Pre-operative blood tests and physician review"],
        ],
      },
    ],
    sample: {
      id: "anil-stool",
      kind: "Lab report",
      title: "Stool test report",
      from: "Sunrise Hospital, Laboratory",
      date: "31 Dec 2026",
      pages: 1,
      lines: [
        ["Occult blood", "Positive"],
        ["Ova and cysts", "Not seen"],
        ["Comment", "Suggest clinical review"],
      ],
    },
    answers: [
      {
        id: "anil-smear-q",
        q: "Show me what the smear report describes",
        keywords: ["smear", "show", "describes", "cells", "image", "picture"],
        text: "The report describes red cells that are smaller than normal (microcytic) and paler than normal (hypochromic), with a few pencil-shaped cells. White cells are normal. The sketch below illustrates those words next to a normal field.\n\nIt is drawn from the report's text. The slide image was not attached, so I cannot show or read the actual smear.",
        figure: { kind: "smear", title: "What the words in the report mean", caption: "An illustration of the report's description. It is not the patient's slide.", notes: ["Smaller cells (microcytic)", "Wide pale centre (hypochromic)", "A few pencil cells"] },
        evidence: [
          { ground: "record", title: "Peripheral smear report", ref: "Page 1, Red cells", quote: "Microcytic, hypochromic. A few pencil cells seen.", docId: "anil-smear", line: 0 },
          { ground: "knowledge", title: "Haematology reporting SOP, Laboratory", ref: "Knowledge hub, section 4.3", quote: "Describe red cell size, colour and shape in that order, and advise the next test in the impression." },
          { ground: "feedback", title: "Correction by Dr Kavita Deshpande, Pathology", ref: "Reported 5 weeks ago, confirmed", quote: "Illustrations must be labelled as illustrations and shown next to a normal field, so nobody mistakes them for the slide." },
        ],
      },
      {
        id: "anil-trend",
        q: "Show how his haemoglobin has moved this year",
        keywords: ["haemoglobin", "hemoglobin", "hb", "trend", "moved", "chart", "graph"],
        text: "Haemoglobin has fallen at each test this year: 10.9 g/dL in March, 9.6 in August and 8.4 now. The first two values come from outside reports quoted in the orthopaedic note, so their original pages are not in this file.",
        figure: { kind: "trend", title: "Haemoglobin, 2026", caption: "Two earlier values are quoted in the pre-operative note, not seen on a lab page.", unit: "g/dL", points: [{ label: "Mar 2026", value: 10.9 }, { label: "Aug 2026", value: 9.6 }, { label: "Dec 2026", value: 8.4 }], target: { value: 13, label: "Lower reference limit, 13 g/dL" } },
        evidence: [
          { ground: "record", title: "Complete blood count", ref: "Page 1", quote: "Haemoglobin: 8.4 g/dL (reference 13 to 17)", docId: "anil-cbc", line: 0 },
          { ground: "record", title: "Pre-operative consultation", ref: "Page 1", quote: "Earlier haemoglobin: 10.9 g/dL in March 2026, 9.6 g/dL in August 2026 (outside reports)", docId: "anil-consult", line: 1 },
          { ground: "knowledge", title: "Pre-operative Assessment SOP", ref: "Knowledge hub, section 2.2", quote: "Anaemia found before planned surgery is investigated and treated before a date is fixed." },
        ],
      },
      {
        id: "anil-summary",
        q: "Summarise the work-up so far",
        keywords: ["summarise", "summary", "work-up", "workup", "overview", "so far"],
        text: "Four documents.\n\n• Blood count (29 Dec): haemoglobin 8.4 g/dL, MCV 68 fL, platelets mildly raised.\n• Smear (29 Dec): microcytic hypochromic anaemia, a few pencil cells.\n• Iron studies (30 Dec): ferritin 6 ng/mL, serum iron 28 µg/dL, saturation 7 %, all below range.\n• Orthopaedic note (22 Dec): knee replacement planned. Painkiller tablets most days for two years.\n\nThe reports agree with each other. None of them says where the iron is being lost, and the pathologist's impression stops at advising iron studies, which are now done.",
        evidence: [
          { ground: "record", title: "Iron studies", ref: "Page 1", quote: "Serum ferritin: 6 ng/mL (reference 30 to 400)", docId: "anil-iron", line: 0 },
          { ground: "record", title: "Peripheral smear report", ref: "Page 1, Impression", quote: "Microcytic hypochromic anaemia. Advise iron studies.", docId: "anil-smear", line: 3 },
          { ground: "record", title: "Pre-operative consultation", ref: "Page 1", quote: "Painkiller tablets most days for knee pain, for about two years", docId: "anil-consult", line: 2 },
          { ground: "web", title: "Drug label, non-steroidal pain medicines", ref: "Regulator's label register, copy dated 12 Dec 2026", quote: "Long-term use can cause bleeding from the stomach or bowel, which may be silent." },
        ],
      },
      {
        id: "anil-similar",
        q: "What happened in similar cases here?",
        keywords: ["similar", "cases", "others", "past", "usually"],
        text: "Twenty-six adults found to have iron-deficiency anaemia at a pre-operative check here in the last 12 months. Surgery was postponed in 24. The physician asked for tests to find a source of blood loss in 21, and the median delay to surgery was 7 weeks.\n\nThis describes what was done, not what should be done for him.",
        evidence: [
          { ground: "cases", title: "26 similar patients at Sunrise Hospital", ref: "De-identified, Jan to Dec 2026", quote: "Match on planned joint surgery, haemoglobin below 10 g/dL, ferritin below 30 ng/mL." },
          { ground: "knowledge", title: "Pre-operative Assessment SOP", ref: "Knowledge hub, section 2.2", quote: "Anaemia found before planned surgery is investigated and treated before a date is fixed." },
        ],
      },
      {
        id: "anil-stool-q",
        q: "What does the new stool test add?",
        keywords: ["stool", "occult", "new", "blood"],
        needs: "anil-stool",
        text: "The stool test of 31 Dec is positive for occult blood, and no ova or cysts were seen. The lab asks for clinical review. With the long painkiller use recorded in the orthopaedic note, this is the first document in the file that points to where blood may be lost.",
        evidence: [
          { ground: "record", title: "Stool test report", ref: "Page 1", quote: "Occult blood: Positive", docId: "anil-stool", line: 0 },
          { ground: "record", title: "Pre-operative consultation", ref: "Page 1", quote: "Painkiller tablets most days for knee pain, for about two years", docId: "anil-consult", line: 2 },
          { ground: "cases", title: "26 similar patients at Sunrise Hospital", ref: "De-identified, Jan to Dec 2026", quote: "A source of blood loss was looked for in 21 of 26 and found in 13." },
        ],
      },
    ],
  },
];

export const REVIEW_NOTE = REVIEW;
export const caseFor = (personaId: string | undefined) => caseFiles.find((c) => personaId && c.for.includes(personaId)) ?? caseFiles[0];

export const NOT_IN_FILE = "I could not find this in the documents in this file, the knowledge hub or past cases, so I will not guess. Try asking about a report, a value or a date that is in the file, or add the document that has it.";

/** Find a scripted answer for a typed question: an exact match, or two or more keywords. */
export function matchCaseAnswer(file: CaseFile, question: string, have: Set<string>) {
  const n = question.toLowerCase().replace(/[^a-z0-9\s-]/g, " ").replace(/\s+/g, " ").trim();
  const open = file.answers.filter((a) => !a.needs || have.has(a.needs));
  return open.find((a) => a.q.toLowerCase().replace(/[^a-z0-9\s-]/g, " ").replace(/\s+/g, " ").trim() === n) ?? open.find((a) => a.keywords.filter((k) => n.includes(k)).length >= 2) ?? null;
}
