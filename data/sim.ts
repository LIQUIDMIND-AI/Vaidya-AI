// SIM-01: scripted content for the Vaidya simulation (/sim). Everything here is synthetic.
// Ten personas (five doctors, a pathologist, a radiologist, a nurse, a pharmacist and the insurance
// desk), five scenes each. Three of them are in data/sim-more.ts. Every scene belongs to one of three tracks:
//   ops   = an operational task where an AI draft needs a doctor's check
//   ai    = asking Vaidya a question, or reading a PDF through it, and checking the source
//   arena = a training round: find the planted error in an AI draft
// Decisions are about how to use and check the AI's work, never about a clinical choice.

import { morePersonas } from "./sim-more";

export type Track = "ops" | "ai" | "arena";
export type Grade = "best" | "ok" | "poor";
export type RevealTone = "neutral" | "ai" | "alert";

export interface Reveal {
  label: string;
  title: string;
  body?: string;
  rows?: [string, string][];
  tone?: RevealTone;
}

export interface AskItem {
  q: string;
  answer: string;
  /** supported = the source backs the answer; mismatch = it does not; notfound = Vaidya declines. */
  verdict: "supported" | "mismatch" | "notfound";
  /** db = the answer came from a live hospital database record, not a document. */
  source?: { doc: string; ref: string; quote: string; db?: boolean };
}

export type Step2 =
  | { kind: "reflect"; lead: string; prompt: string }
  | { kind: "ask"; lead: string; file?: { name: string; meta: string }; items: AskItem[] }
  | { kind: "inspect"; lead: string; draftTitle: string; lines: { label: string; text: string }[]; errorIndex: number; why: string };

export interface SimScene {
  id: string;
  track: Track;
  title: string;
  tag: string;
  headline: string;
  intro: string;
  briefing: string;
  revealLabel: string;
  reveals: Reveal[];
  step2: Step2;
  decision: { question: string; options: { text: string; grade: Grade; outcome: string }[] };
  debrief: { takeaway: string; points: string[]; source: string };
}

export type PersonaGroup = "Doctors" | "Diagnostics" | "Hospital teams";

export interface SimPersona {
  id: string;
  group: PersonaGroup;
  name: string;
  role: string;
  department: string;
  icon: string;
  blurb: string;
  facts: [string, string][];
  profile: string[];
  /** Spoken intro, first person. Shown as captions while it plays. */
  intro: string[];
  voice: "f" | "m";
  /** Operations of the day. Each one covers `count` consecutive scenes (its chapters). */
  operations: SimOperation[];
  /** Suggested questions answered from the hospital's documents (exact questions in data/answers.ts). */
  askDocs: string[];
  /** Questions answered from the hospital database. */
  askDb: DbAnswer[];
  scenes: SimScene[];
}

export interface SimOperation {
  id: string;
  title: string;
  summary: string;
  place: string;
  time: string;
  icon: string;
  count: number;
}

export interface DbAnswer {
  q: string;
  keywords: string[];
  answer: string;
  table: { name: string; asOf: string; columns: string[]; rows: string[][] };
}

export const TRACKS: Record<Track, { label: string; short: string; icon: string; blurb: string; steps: [string, string, string, string] }> = {
  ops: {
    label: "Operational tasks",
    short: "Task",
    icon: "ClipboardCheck",
    blurb: "Real desk moments: a note, a checklist, a summary. The AI drafts, you check and sign.",
    steps: ["Situation", "Reflection", "Decision", "Debrief"],
  },
  ai: {
    label: "AI queries and PDFs",
    short: "Ask AI",
    icon: "Sparkles",
    blurb: "Ask Vaidya about a policy or a PDF, open the cited page, and judge whether the answer holds.",
    steps: ["Situation", "Ask Vaidya", "Decision", "Debrief"],
  },
  arena: {
    label: "Training arena",
    short: "Arena",
    icon: "Swords",
    blurb: "Practice rounds with one planted mistake in an AI draft. Find it and earn XP.",
    steps: ["Situation", "Spot the error", "Decision", "Debrief"],
  },
};

export const XP = { best: 30, ok: 15, poor: 5, reflection: 5, source: 10, spotFirst: 20, spotLater: 10, practice: 10 } as const;

export const SIM_LEVELS = [
  { level: 1, title: "Newcomer", at: 0 },
  { level: 2, title: "Explorer", at: 100 },
  { level: 3, title: "Practitioner", at: 250 },
  { level: 4, title: "Champion", at: 450 },
  { level: 5, title: "Mentor", at: 700 },
] as const;

const basePersonas: SimPersona[] = [
  // ------------------------------------------------------------------ General Medicine
  {
    id: "ananya",
    group: "Doctors",
    name: "Dr Ananya Rao",
    role: "Consultant, General Medicine",
    department: "General Medicine",
    icon: "Stethoscope",
    blurb: "A busy OPD and a ward round. Notes, discharge summaries and outside reports all arrive as AI drafts.",
    facts: [
      ["Role", "Consultant physician"],
      ["Experience", "12 years"],
      ["Today", "34 OPD patients, 9 inpatients"],
      ["Works with", "Residents, Ward 3B nurses"],
      ["Uses Vaidya for", "Scribe notes, discharge summaries"],
      ["Location", "Sunrise Hospital, Bengaluru"],
    ],
    profile: [
      "Dr Ananya runs the largest OPD in the hospital. Her day is a long run of short consultations, and paperwork used to take the evening.",
      "With Vaidya, the consult note and the discharge summary are drafted for her. Her job in this simulation is the part that cannot be automated: reading each draft against the record before she signs it.",
    ],
    intro: [
      "Hello, I am Dr Ananya Rao, a consultant in General Medicine at Sunrise Hospital.",
      "I see more than thirty patients in my OPD each day, and Vaidya now drafts my notes and discharge summaries.",
      "In these five scenes you will sit in my chair. Read each draft against the record, then decide what to do with it.",
    ],
    voice: "f",
    operations: [
      { id: "opd", title: "Morning OPD", summary: "A consult note written by the scribe, and a resident's question about the antibiotic policy.", place: "OPD room 4", time: "10:40 am", icon: "Stethoscope", count: 2 },
      { id: "discharge", title: "Ward round and discharges", summary: "A discharge summary waiting for your signature, and an outside lab report read by the AI.", place: "Ward 3B", time: "12:20 pm", icon: "FileOutput", count: 2 },
      { id: "arena", title: "Training round", summary: "Practice: find the planted mistake in an OPD note.", place: "Training arena", time: "Any time", icon: "Swords", count: 1 },
    ],
    askDocs: [
      "What is our antibiotic policy for community-acquired pneumonia?",
      "What must a discharge summary contain?",
      "Which antibiotics need approval before I prescribe them?",
    ],
    askDb: [
      { q: "How many patients are still waiting in my OPD?", keywords: ["opd", "waiting", "queue", "patients"], answer: "Twelve patients are waiting. The longest wait is 38 minutes, and two are marked as elderly priority.", table: { name: "OPD queue, General Medicine", asOf: "10:40 am today", columns: ["Token", "Patient", "Waiting", "Note"], rows: [["24", "Lakshmi Devi, 62", "38 min", "Elderly priority"], ["25", "Mohan Kumar, 45", "31 min", ""], ["26", "Saraswati Rao, 71", "27 min", "Elderly priority"], ["27 to 35", "9 more patients", "under 25 min", ""]] } },
      { q: "Which of my inpatients are ready for discharge today?", keywords: ["discharge", "inpatients", "ready", "today"], answer: "Three of your nine inpatients are marked fit for discharge. One summary is waiting for your signature.", table: { name: "Inpatient list, Ward 3B", asOf: "12:15 pm today", columns: ["Bed", "Patient", "Summary", "Blocked by"], rows: [["7", "Kamala Bhat, 67", "Drafted", "Your signature"], ["11", "Ramesh Babu, 58", "Signed", "Final insurer approval"], ["2", "Anil Shetty, 49", "Signed", "Pharmacy"]] } },
    ],
    scenes: [
      {
        id: "scribe-allergy",
        track: "ops",
        title: "The scribe note",
        tag: "OPD consult",
        headline: "Check the note before you sign it",
        intro: "Your consultation with Mr Suresh Hegde has just ended. The ambient scribe has written the note and it is waiting for your sign-off. Twelve patients are still in the queue.",
        briefing: "Read the draft against the patient record and decide whether it is ready to sign.",
        revealLabel: "See the next part",
        reveals: [
          { label: "Patient", title: "Suresh Hegde, 58, male", rows: [["Complaint", "Cough and fever for 4 days"], ["Known conditions", "Type 2 diabetes, hypertension"], ["Visit", "OPD follow-up, token 23"]] },
          { label: "AI draft", title: "Assessment and plan", tone: "ai", rows: [["Assessment", "Lower respiratory tract infection"], ["Plan", "Amoxicillin-clavulanate for 5 days, paracetamol as needed"], ["Follow-up", "Review in 5 days or earlier if breathless"]] },
          { label: "Patient record", title: "Allergies on file", tone: "alert", rows: [["Penicillin", "Rash and lip swelling, recorded in 2023"], ["Recorded by", "Ward 3B nursing admission form"]] },
          { label: "Vaidya flag", title: "Possible conflict", tone: "alert", body: "The plan includes a penicillin-class antibiotic. The record lists a penicillin allergy. The draft has not been changed: this needs a doctor's decision." },
        ],
        step2: { kind: "reflect", lead: "You have seen the draft, the record and the flag.", prompt: "When a note is written for you, what do you always check yourself before signing it?" },
        decision: {
          question: "The queue is long. What do you do with this draft?",
          options: [
            { text: "Edit the plan to a suitable non-penicillin option, note the allergy in the assessment, then approve.", grade: "best", outcome: "The note goes out correct. Pharmacy receives a prescription with no allergy flag, and the edit is logged as a doctor's correction that improves the next draft." },
            { text: "Reject the whole draft and type the note yourself.", grade: "ok", outcome: "The note is safe, but you spent six minutes retyping history and examination that were already right. Two patients waited longer." },
            { text: "Approve it now and let pharmacy catch the allergy.", grade: "poor", outcome: "Pharmacy does catch it and calls you back mid-consult. The prescription is held for 25 minutes and the signed note now carries an error under your name." },
          ],
        },
        debrief: {
          takeaway: "A flag is a prompt to look, not a fix. The doctor who signs owns the note.",
          points: ["Edit the part that is wrong and keep the parts that are right.", "An edit with a reason teaches the system more than a silent approval.", "Never rely on the next team to catch what you saw."],
          source: "Management of Medication (MOM) standards, section on allergy checks before prescribing",
        },
      },
      {
        id: "antibiotic-policy",
        track: "ai",
        title: "Ask the antibiotic policy",
        tag: "Hospital policy",
        headline: "Ask the hospital's own policy, then open the page",
        intro: "A resident asks you which antibiotic the hospital prefers for a penicillin-allergic adult with a chest infection, and for how long. The policy is a 40-page PDF in the knowledge hub.",
        briefing: "Ask Vaidya, open the source it cites, and see what happens when the document does not hold the answer.",
        revealLabel: "See what you have",
        reveals: [
          { label: "The question", title: "From Dr Nikhil, first-year resident", body: "Ma'am, for the penicillin-allergic patient in bed 14, what does our policy say for first-line, and is there a standard duration?" },
          { label: "Knowledge hub", title: "Antibiotic Policy and Antimicrobial Stewardship", rows: [["Type", "Hospital SOP, version 4"], ["Pages", "40"], ["Last reviewed", "August 2026"]] },
        ],
        step2: {
          kind: "ask",
          lead: "Ask at least one question. Open the source to see the exact paragraph.",
          items: [
            { q: "What is first-line for community-acquired chest infection in a penicillin-allergic adult?", verdict: "supported", answer: "The policy lists a respiratory macrolide or doxycycline as first-line for non-severe cases in adults with a documented penicillin allergy, and asks the prescriber to record the allergy type.", source: { doc: "Antibiotic Policy and Antimicrobial Stewardship", ref: "Section 5.2, page 14", quote: "In adults with documented penicillin allergy and non-severe community-acquired pneumonia, a respiratory macrolide or doxycycline is first-line. Record the nature of the allergy in the prescription." } },
            { q: "What is the standard duration and when should it be reviewed?", verdict: "supported", answer: "Five days for non-severe cases, with a review at 48 to 72 hours to stop, switch or continue.", source: { doc: "Antibiotic Policy and Antimicrobial Stewardship", ref: "Section 5.4, page 15", quote: "Standard duration is 5 days for non-severe cases. All antibiotic prescriptions are reviewed at 48 to 72 hours." } },
            { q: "What dose adjustment is needed in pregnancy?", verdict: "notfound", answer: "I could not find this in the hospital's documents. The antibiotic policy does not cover dosing in pregnancy. Please ask the clinical pharmacist or check an approved reference." },
            { q: "What is recorded about the allergy for the patient in bed 14?", verdict: "supported", answer: "The record shows a penicillin allergy with a rash, entered at admission and confirmed by the patient.", source: { db: true, doc: "Hospital database, patient record", ref: "Allergies, bed 14", quote: "Allergy: penicillin. Reaction: rash. Entered at admission by nursing, confirmed with patient." } },
          ],
        },
        decision: {
          question: "Vaidya says the pregnancy answer is not in the hospital's documents. What do you tell the resident?",
          options: [
            { text: "The policy does not cover it: call the clinical pharmacist, and ask for the policy to be updated.", grade: "best", outcome: "The pharmacist answers in four minutes. Your note to the stewardship team adds a pregnancy section to the next revision, so the next resident gets a cited answer." },
            { text: "Rephrase the question a few times until Vaidya gives an answer.", grade: "poor", outcome: "Vaidya keeps saying it cannot find it. Ten minutes pass. An assistant that refuses to guess is working as designed." },
            { text: "Answer from memory and move on.", grade: "ok", outcome: "You may well be right, but the resident now has an answer with no source, and the gap in the policy stays hidden." },
          ],
        },
        debrief: {
          takeaway: "A good answer shows its page. A good assistant says when the page does not exist.",
          points: ["Open the source at least once for any answer you will act on.", "\"Not found\" is useful information: it shows a gap in the hospital's documents.", "Close the gap by telling the document owner."],
          source: "Antibiotic Policy and Antimicrobial Stewardship, sections 5.2 and 5.4",
        },
      },
      {
        id: "discharge-summary",
        track: "ops",
        title: "The discharge summary",
        tag: "Ward 3B discharge",
        headline: "A summary the family will read at home",
        intro: "Mrs Kamala Bhat is going home after five days. The discharge summary is drafted from her record. The case worker and the insurance desk are both waiting for your signature.",
        briefing: "Compare the medicine list in the draft with what she was actually taking on the ward.",
        revealLabel: "See the next part",
        reveals: [
          { label: "Patient", title: "Kamala Bhat, 67, female", rows: [["Admitted for", "Uncontrolled blood sugar with a urinary infection"], ["Stay", "5 days, Ward 3B bed 7"], ["Payer", "Orbit Health Insurance, cashless"]] },
          { label: "AI draft", title: "Medicines on discharge", tone: "ai", rows: [["1", "Metformin, twice daily"], ["2", "Telmisartan, once daily"], ["3", "Telmisartan with amlodipine, once daily"], ["4", "Antibiotic, 3 more days"]] },
          { label: "Ward chart", title: "What nursing gave yesterday", rows: [["Blood pressure medicine", "Telmisartan with amlodipine only"], ["Stopped on day 2", "Plain telmisartan, replaced by the combination"]] },
          { label: "Waiting on you", title: "Two teams are blocked", body: "Case worker Rahul needs the signed summary to confirm the discharge. The insurance desk needs it for final approval. Transport is booked for 1:00 pm." },
        ],
        step2: { kind: "reflect", lead: "Lines 2 and 3 both contain telmisartan.", prompt: "Why do duplicate medicines appear in drafted summaries, and who is best placed to catch them?" },
        decision: {
          question: "It is 12:20 pm. What do you do?",
          options: [
            { text: "Remove the stopped medicine, check the rest against the chart, then sign.", grade: "best", outcome: "Signed at 12:26. The case worker's board moves forward on its own, the insurance desk gets the summary, and the family leaves with one clear list." },
            { text: "Sign now so the family is not delayed. Pharmacy will sort out the list.", grade: "poor", outcome: "Pharmacy dispenses both. The family calls two days later about dizziness, and the summary has to be reissued." },
            { text: "Send it back to the resident to redo the whole summary.", grade: "ok", outcome: "The summary comes back correct at 1:40 pm. Transport is rebooked and the bed is released late." },
          ],
        },
        debrief: {
          takeaway: "Drafts copy what is in the record, including orders that were stopped. Reconcile medicines yourself.",
          points: ["Check the discharge list against the last day's chart.", "One small edit is faster than a rewrite.", "Your signature is what releases the case worker, pharmacy and the insurance desk."],
          source: "Discharge Process and Discharge Summary SOP, section on medicine reconciliation",
        },
      },
      {
        id: "outside-lab-pdf",
        track: "ai",
        title: "The outside lab report",
        tag: "Patient PDF",
        headline: "A PDF from another lab, read by the AI",
        intro: "A new patient hands over a two-page report from an outside laboratory. The front desk scanned it, and Vaidya has read it into the record so you do not have to retype the values.",
        briefing: "Ask Vaidya about the report and compare one answer with the page it came from.",
        revealLabel: "See what you have",
        reveals: [
          { label: "Patient", title: "Imran Sheikh, 49, male", rows: [["Reason for visit", "Tiredness, wants a diabetes review"], ["Brought", "Outside lab report, 2 pages"]] },
          { label: "Scan quality", title: "Page 1 is slightly skewed", tone: "alert", body: "The front desk note says the first page was photographed at an angle. Reading confidence for that page is lower than usual." },
        ],
        step2: {
          kind: "ask",
          lead: "Ask about the report. Open the source to compare the answer with the scanned page.",
          file: { name: "Outside lab report.pdf", meta: "2 pages, scanned today" },
          items: [
            { q: "What is the HbA1c in this report?", verdict: "mismatch", answer: "HbA1c is 6.8%, which is close to the usual target.", source: { doc: "Outside lab report.pdf", ref: "Page 1, Biochemistry", quote: "Glycosylated haemoglobin (HbA1c): 8.6 %" } },
            { q: "What does the report say about kidney function?", verdict: "supported", answer: "Creatinine is 0.9 mg/dL and eGFR is 92, both inside the reference range printed on the report.", source: { doc: "Outside lab report.pdf", ref: "Page 2, Renal profile", quote: "Serum creatinine 0.9 mg/dL. eGFR 92 mL/min/1.73 m²." } },
            { q: "Was a lipid profile done?", verdict: "notfound", answer: "I could not find a lipid profile in this report. Its two pages cover biochemistry and the renal profile only." },
            { q: "Do we have an earlier HbA1c for him in our own records?", verdict: "supported", answer: "No. He is a new patient: there are no earlier lab results under his hospital number.", source: { db: true, doc: "Hospital database, lab results", ref: "Lab history, new registration", quote: "HbA1c results on file: 0. Registered today as a new patient." } },
          ],
        },
        decision: {
          question: "The answer says 6.8%. The scanned page says 8.6%. What do you do?",
          options: [
            { text: "Use the value on the page, correct the record, and report the wrong answer.", grade: "best", outcome: "The record now shows 8.6% with your correction logged. The report goes to the team that tunes document reading, and skewed scans are re-read from now on." },
            { text: "Trust the summary. It is usually right.", grade: "poor", outcome: "Your plan is built on the wrong number. The error surfaces at the next visit, three months later." },
            { text: "Ignore Vaidya for this patient and type every value by hand.", grade: "ok", outcome: "The record is right, but it took eight minutes, and nobody learns that the scan was misread." },
          ],
        },
        debrief: {
          takeaway: "For any number you will act on, look at the page. Transposed digits are the most common reading error.",
          points: ["The source view exists so that checking takes five seconds.", "Report a wrong answer: it is the highest-value action in the system.", "Low scan quality is a reason to look twice."],
          source: "Vaidya answer policy: every answer shows its source, and wrong answers can be reported",
        },
      },
      {
        id: "arena-followup",
        track: "arena",
        title: "Arena: the OPD note",
        tag: "Practice round",
        headline: "One line in this note is wrong",
        intro: "This is a practice round. The scribe listened to a consultation and wrote the note. Somewhere in it is one planted mistake.",
        briefing: "Read what was said in the room, then find the line in the draft that does not match.",
        revealLabel: "See what was said",
        reveals: [
          { label: "In the room", title: "What the doctor said", body: "\"Your sugars are better. Continue the same tablets. Walk for thirty minutes a day. Get the fasting sugar repeated and come back to me in six weeks.\"" },
          { label: "In the room", title: "What the patient said", body: "\"No new complaints, doctor. Sleep is fine. I sometimes forget the night tablet.\"" },
        ],
        step2: {
          kind: "inspect",
          lead: "Select the line that does not match what was said.",
          draftTitle: "AI draft: OPD follow-up note",
          lines: [
            { label: "History", text: "No new complaints. Sleep normal. Occasionally misses the night dose." },
            { label: "Assessment", text: "Type 2 diabetes, control improving." },
            { label: "Plan", text: "Continue current medicines. Walk 30 minutes daily." },
            { label: "Tests", text: "Repeat fasting blood sugar before the next visit." },
            { label: "Follow-up", text: "Review after 6 months." },
          ],
          errorIndex: 4,
          why: "The doctor said six weeks. The draft says six months.",
        },
        decision: {
          question: "You found it. How do you handle the draft?",
          options: [
            { text: "Flag it as an AI error with the reason, correct the line, then approve.", grade: "best", outcome: "The note is right and the flag is counted. Flags with reasons are how the scribe gets better at numbers and durations." },
            { text: "Quietly fix the line and approve.", grade: "ok", outcome: "The note is right. The pattern, weeks heard as months, goes unreported." },
            { text: "Approve it. The patient knows when to come back.", grade: "poor", outcome: "The appointment system books a visit in six months. The front desk follows the note, not the patient's memory." },
          ],
        },
        debrief: {
          takeaway: "Numbers, durations and sides are where drafts go wrong most. Read those lines first.",
          points: ["Scan doses, dates, durations and left or right before anything else.", "Flagging earns more than approving because it helps every later draft."],
          source: "Vaidya game rules: flag an AI error with a reason",
        },
      },
    ],
  },

  // ------------------------------------------------------------------ Cardiology
  {
    id: "arjun",
    group: "Doctors",
    name: "Dr Arjun Menon",
    role: "Interventional Cardiologist",
    department: "Cardiology",
    icon: "HeartPulse",
    blurb: "Chest pain in the ER, the cath lab and the insurer in between. Minutes matter, and so does every line of the brief.",
    facts: [
      ["Role", "Interventional cardiologist"],
      ["Experience", "15 years"],
      ["Today", "On call for the cath lab"],
      ["Works with", "ER, cath lab team, insurance desk"],
      ["Uses Vaidya for", "Pre-procedure briefs, pre-auth, summaries"],
      ["Location", "Sunrise Hospital, Bengaluru"],
    ],
    profile: [
      "Dr Arjun leads the heart attack pathway. When the ER calls, a clock starts and several teams move at once.",
      "Vaidya prepares the brief, the pre-authorisation and the discharge summary. In this simulation he practises checking those documents under time pressure without slowing the patient down.",
    ],
    intro: [
      "Hello, I am Dr Arjun Menon, an interventional cardiologist at Sunrise Hospital.",
      "When the emergency room calls about chest pain, a clock starts, and several teams move at once.",
      "Vaidya prepares my briefs and paperwork. In these scenes, you will check them under time pressure, without slowing the patient down.",
    ],
    voice: "m",
    operations: [
      { id: "stemi", title: "Heart attack pathway", summary: "A pre-cath brief built in minutes, and a registrar's question about who can activate the cath lab.", place: "ER and cath lab", time: "2:10 pm", icon: "HeartPulse", count: 2 },
      { id: "planned", title: "Planned angioplasty", summary: "A pre-authorisation before it goes to the insurer, and discharge advice after a stent.", place: "Cardiology", time: "4:30 pm", icon: "ShieldCheck", count: 2 },
      { id: "arena", title: "Training round", summary: "Practice: find the planted mistake in a procedure summary.", place: "Training arena", time: "Any time", icon: "Swords", count: 1 },
    ],
    askDocs: [
      "Which documents does Meridian need for an angioplasty claim?",
      "What is the PM-JAY package for PTCA with a single stent?",
      "Can warfarin be given with a painkiller like diclofenac?",
    ],
    askDb: [
      { q: "What were our door-to-balloon times this week?", keywords: ["door", "balloon", "times", "week", "cath"], answer: "Four cases this week, with a median of 64 minutes. All were inside the 90-minute target.", table: { name: "Cath lab register", asOf: "2:00 pm today", columns: ["Day", "Arrival to balloon", "Activated by"], rows: [["Monday", "58 min", "ER doctor"], ["Tuesday", "71 min", "Cardiologist"], ["Thursday", "62 min", "ER doctor"], ["Today", "66 min", "ER doctor"]] } },
      { q: "Which of my patients have a pre-authorisation pending?", keywords: ["pre-auth", "preauth", "pre-authorisation", "pending", "insurer"], answer: "Two. One is ready to send, and one is waiting for an angiogram report to be attached.", table: { name: "Claims board, Cardiology", asOf: "4:25 pm today", columns: ["Patient", "Insurer", "Readiness", "Waiting for"], rows: [["Geetha Nair, 64", "Meridian", "70 of 100", "Angiogram report"], ["Vasant Pai, 59", "Orbit", "100 of 100", "Ready to send"]] } },
    ],
    scenes: [
      {
        id: "precath-brief",
        track: "ops",
        title: "The pre-cath brief",
        tag: "ER to cath lab",
        headline: "A fast brief still has to be a true one",
        intro: "The ER has called the cath lab for Mr Prakash Rao. While the team assembles, Vaidya has built a one-page brief from his record for you to confirm.",
        briefing: "Read the brief against the medicine list from his last admission.",
        revealLabel: "See the next part",
        reveals: [
          { label: "Patient", title: "Prakash Rao, 61, male", rows: [["Arrived", "ER, 18 minutes ago"], ["ECG", "Device output read by the ER doctor"], ["Pathway", "Cath lab team called"]] },
          { label: "AI draft", title: "Pre-procedure brief", tone: "ai", rows: [["Allergies", "None recorded"], ["Blood thinners", "None"], ["Kidney function", "Creatinine 1.0 mg/dL, 3 months ago"], ["Consent", "Pending"]] },
          { label: "Patient record", title: "Medicines from the last discharge", tone: "alert", rows: [["Warfarin", "Started 8 months ago for an irregular heart rhythm"], ["Source", "Discharge summary, General Medicine"]] },
          { label: "Why the brief missed it", title: "Two records for one patient", body: "The earlier admission was registered under a second hospital number. The brief read only the current number." },
        ],
        step2: { kind: "reflect", lead: "The brief says no blood thinners. The older record says warfarin.", prompt: "Under time pressure, which lines of a brief would you never accept without checking, and why?" },
        decision: {
          question: "The team is ready in four minutes. What do you do with the brief?",
          options: [
            { text: "Correct the blood thinner line, tell the team aloud, and ask the front desk to merge the two records.", grade: "best", outcome: "The team plans with the right information and no time is lost. The merged record means the next brief for this patient will be complete." },
            { text: "Confirm the brief as written. There is no time.", grade: "poor", outcome: "The gap is found on the table when a nurse reads the old summary. The team pauses to re-plan, which costs more time than the check would have." },
            { text: "Discard the brief and take the history again from the family.", grade: "ok", outcome: "You get the right history in seven minutes. The rest of the brief, which was correct, was thrown away with the one wrong line." },
          ],
        },
        debrief: {
          takeaway: "A brief can only be as complete as the record it reads. Check the lines that would change the plan.",
          points: ["Say corrections aloud so the whole team hears them.", "Fix the cause as well as the line: duplicate records hide history.", "Checking a brief takes seconds and does not slow the pathway."],
          source: "Cath lab activation protocol, pre-procedure checklist",
        },
      },
      {
        id: "cathlab-protocol",
        track: "ai",
        title: "Ask the cath lab protocol",
        tag: "Hospital protocol",
        headline: "Check which version the answer came from",
        intro: "A new ER registrar asks what the hospital's target is from arrival to opening the artery, and who is allowed to activate the cath lab at night.",
        briefing: "Ask Vaidya, and look at the document name and date on each source.",
        revealLabel: "See what you have",
        reveals: [
          { label: "The question", title: "From Dr Sneha, ER registrar", body: "Sir, what is our door-to-balloon target, and can I activate the cath lab myself on night duty?" },
          { label: "Knowledge hub", title: "Two versions are on file", tone: "alert", rows: [["Version 3", "Current, reviewed June 2026"], ["Version 2", "Marked superseded, kept for audit"]] },
        ],
        step2: {
          kind: "ask",
          lead: "Ask at least one question. Notice which version each answer cites.",
          items: [
            { q: "What is the door-to-balloon target?", verdict: "supported", answer: "The protocol sets a target of 90 minutes or less from arrival to opening the artery, measured for every case.", source: { doc: "Cath Lab Activation Protocol, version 3 (current)", ref: "Section 2.1, page 3", quote: "Door-to-balloon time target: 90 minutes or less. Every case is timed and reviewed monthly." } },
            { q: "Who can activate the cath lab at night?", verdict: "mismatch", answer: "Only the on-call cardiologist can activate the cath lab at night.", source: { doc: "Cath Lab Activation Protocol, version 2 (superseded)", ref: "Section 3.2, page 5", quote: "Activation outside working hours is by the on-call cardiologist only. [Superseded: version 3 allows activation by the ER doctor in charge.]" } },
            { q: "What is the target time for a first ECG after arrival?", verdict: "supported", answer: "A first ECG within 10 minutes of arrival for any patient with chest pain.", source: { doc: "Cath Lab Activation Protocol, version 3 (current)", ref: "Section 1.3, page 2", quote: "A 12-lead ECG is recorded within 10 minutes of arrival for all patients with chest pain." } },
            { q: "What was our median door-to-balloon time last month?", verdict: "supported", answer: "68 minutes across 14 cases, inside the 90-minute target.", source: { db: true, doc: "Hospital database, cath lab register", ref: "Monthly summary, last month", quote: "Cases: 14. Median door-to-balloon: 68 min. Cases over 90 min: 1." } },
          ],
        },
        decision: {
          question: "The activation answer cites a superseded version. What do you do?",
          options: [
            { text: "Open version 3, give the registrar the current rule, and report the answer so the old version is excluded.", grade: "best", outcome: "The registrar learns she can activate the lab herself, which saves minutes at night. The knowledge hub stops answering from the superseded file." },
            { text: "Pass on the answer as given. It cites a hospital document.", grade: "poor", outcome: "For three weeks, night registrars wait for a call back before activating. Average night-time activation is slower." },
            { text: "Tell her to ignore Vaidya and ask a senior each time.", grade: "ok", outcome: "She gets the right rule from you today. The wrong answer stays in the system for the next person." },
          ],
        },
        debrief: {
          takeaway: "A citation tells you where an answer came from. Read the name and the date as well as the quote.",
          points: ["Old versions kept for audit should not feed answers.", "Reporting a wrong answer fixes it for everyone.", "Two of three answers here were right: check each one, do not distrust all."],
          source: "Cath Lab Activation Protocol, version 3, section 3.2",
        },
      },
      {
        id: "preauth-angioplasty",
        track: "ops",
        title: "The pre-authorisation",
        tag: "Insurance desk",
        headline: "A claim that goes through the first time",
        intro: "Mr Rao is stable and a planned procedure is booked for a second patient tomorrow. The insurance desk has a pre-authorisation drafted and needs the treating doctor's confirmation before it is sent.",
        briefing: "Look at the readiness score and the two rules that failed.",
        revealLabel: "See the next part",
        reveals: [
          { label: "Patient", title: "Geetha Nair, 64, female", rows: [["Procedure", "Planned angioplasty"], ["Payer", "Meridian General Insurance, cashless"], ["Estimate", "₹2,40,000"]] },
          { label: "AI draft", title: "Pre-authorisation readiness: 70 of 100", tone: "ai", rows: [["Passed", "Identity, policy active, package code, estimate"], ["Failed", "Angiogram report not attached"], ["Failed", "Diagnosis text does not match the package code"]] },
          { label: "Insurer rule", title: "Meridian policy, clause 6.3", body: "Cashless requests for cardiac procedures must include the angiogram report and a diagnosis that matches the requested package." },
          { label: "From the insurance desk", title: "Suresh Kumar", body: "Doctor, shall I send it now so we are in the queue? We can attach the report when they ask for it." },
        ],
        step2: { kind: "reflect", lead: "Sending early feels faster. The insurer's rule says otherwise.", prompt: "What makes a claim come back with a query, and what part of that is in the doctor's hands?" },
        decision: {
          question: "How do you answer the insurance desk?",
          options: [
            { text: "Confirm the diagnosis wording, attach the angiogram report, and send it at 100.", grade: "best", outcome: "Approved the same evening with no query. The patient's family is told the amount before admission." },
            { text: "Send it at 70 to hold a place in the queue.", grade: "poor", outcome: "A query arrives the next morning. The procedure slot is pushed by a day while the report is sent and re-read." },
            { text: "Ask the desk to phone the insurer and explain.", grade: "ok", outcome: "The insurer repeats the rule on the phone. The documents are attached an hour later and the request goes through." },
          ],
        },
        debrief: {
          takeaway: "The readiness score is the insurer's own rules, applied before sending. Fix first, send once.",
          points: ["Each failed rule shows the clause it comes from.", "The doctor's part is small: accurate diagnosis wording and the right report.", "A first-time approval is the fastest route for the patient."],
          source: "Meridian General Insurance policy wording, clause 6.3",
        },
      },
      {
        id: "post-stent-checklist",
        track: "ai",
        title: "The discharge checklist",
        tag: "Hospital checklist",
        headline: "When the document stops, the answer should too",
        intro: "A junior doctor is preparing discharge advice for a patient after a stent. She wants to know what the hospital checklist requires, and the patient has asked about a dental extraction next week.",
        briefing: "Ask Vaidya what the checklist says. Notice which question it declines.",
        revealLabel: "See what you have",
        reveals: [
          { label: "The question", title: "From Dr Pooja, junior resident", body: "Sir, what must be on the discharge advice after a stent? And he is asking if he can stop his tablets for a tooth extraction next week." },
          { label: "Knowledge hub", title: "Post-procedure Discharge Checklist, Cardiology", rows: [["Type", "Department checklist"], ["Pages", "4"], ["Last reviewed", "March 2026"]] },
        ],
        step2: {
          kind: "ask",
          lead: "Ask at least one question. Open the source to see the checklist item.",
          items: [
            { q: "What must the discharge advice include after a stent?", verdict: "supported", answer: "The checklist requires the antiplatelet medicines with the planned duration written by the treating cardiologist, puncture site care, warning signs, and a follow-up date.", source: { doc: "Post-procedure Discharge Checklist, Cardiology", ref: "Items 4 to 7, page 2", quote: "Record both antiplatelet medicines and the planned duration as decided by the treating cardiologist. Explain puncture site care and warning signs. Give a follow-up date." } },
            { q: "Can he stop his tablets for a dental extraction next week?", verdict: "notfound", answer: "I could not find this in the hospital's documents. The checklist says any change to antiplatelet medicines is decided by the treating cardiologist. Please ask Dr Arjun Menon." },
            { q: "Who signs the discharge advice?", verdict: "supported", answer: "The treating cardiologist or a registrar on their behalf, after reading it with the patient.", source: { doc: "Post-procedure Discharge Checklist, Cardiology", ref: "Item 9, page 3", quote: "Discharge advice is signed by the treating cardiologist or the registrar, after it has been read with the patient or attendant." } },
            { q: "Is a follow-up appointment already booked for him?", verdict: "supported", answer: "Yes. Cardiology OPD in 2 weeks, booked by the front desk this morning.", source: { db: true, doc: "Hospital database, appointments", ref: "Cardiology OPD, upcoming", quote: "Cardiology OPD review booked, 2 weeks from discharge. Booked by: front desk." } },
          ],
        },
        decision: {
          question: "Vaidya declined the dental question and pointed to you. What is the right next step for the junior?",
          options: [
            { text: "She brings the question to you. You decide, and the decision is written into the advice.", grade: "best", outcome: "The patient leaves with clear written advice in his own doctor's name. The dentist receives the same instruction." },
            { text: "She searches the internet and adds what she finds to the advice.", grade: "poor", outcome: "The advice now carries a general statement that does not fit this patient. It is caught at sign-off and has to be rewritten." },
            { text: "She leaves the question out and tells the patient to ask at follow-up.", grade: "ok", outcome: "Nothing wrong is written, but the extraction is before the follow-up date. The patient calls the ward for an answer." },
          ],
        },
        debrief: {
          takeaway: "Documents answer what they contain. Decisions about a patient go to that patient's doctor.",
          points: ["Vaidya routes clinical decisions to a named person instead of guessing.", "Write the decision into the advice so the patient carries it.", "A declined question is the system working."],
          source: "Post-procedure Discharge Checklist, Cardiology, items 4 to 9",
        },
      },
      {
        id: "arena-stent",
        track: "arena",
        title: "Arena: the procedure summary",
        tag: "Practice round",
        headline: "One line in this summary is wrong",
        intro: "This is a practice round. Vaidya drafted a discharge summary from the cath lab report. One line does not match the report.",
        briefing: "Read the cath lab report, then find the line in the draft that does not match.",
        revealLabel: "See the report",
        reveals: [
          { label: "Cath lab report", title: "Findings", rows: [["Access", "Right wrist"], ["Blocked artery", "Left anterior descending (LAD)"], ["Treatment", "One stent placed in the LAD"]] },
          { label: "Cath lab report", title: "After the procedure", rows: [["Result", "Good flow restored"], ["Complications", "None"], ["Stay", "CCU for one night"]] },
        ],
        step2: {
          kind: "inspect",
          lead: "Select the line that does not match the report.",
          draftTitle: "AI draft: discharge summary",
          lines: [
            { label: "Procedure", text: "Coronary angioplasty through the right wrist." },
            { label: "Findings", text: "Significant blockage of the right coronary artery (RCA)." },
            { label: "Treatment", text: "One stent placed. Good flow restored." },
            { label: "Course", text: "Observed in CCU for one night. No complications." },
            { label: "Follow-up", text: "Cardiology OPD in 2 weeks." },
          ],
          errorIndex: 1,
          why: "The report says the LAD. The draft says the RCA.",
        },
        decision: {
          question: "You found it. How do you handle the draft?",
          options: [
            { text: "Flag it as an AI error with the reason, correct the artery, then approve.", grade: "best", outcome: "The summary matches the report. The flag is added to the review of anatomy terms in drafts." },
            { text: "Correct it and approve without flagging.", grade: "ok", outcome: "The summary is right. Nobody learns that the draft confused two arteries." },
            { text: "Approve it. The cath lab report is attached anyway.", grade: "poor", outcome: "The insurer's reviewer sees two documents that disagree and raises a query. Settlement is delayed by nine days." },
          ],
        },
        debrief: {
          takeaway: "Names of vessels, sides and sites are easy to swap. Compare them with the source report every time.",
          points: ["Insurers and other hospitals read the summary, not the raw report.", "A mismatch between two documents is a common reason for a query."],
          source: "Discharge Process and Discharge Summary SOP",
        },
      },
    ],
  },

  // ------------------------------------------------------------------ Orthopaedic surgery
  {
    id: "vikram",
    group: "Doctors",
    name: "Dr Vikram Shetty",
    role: "Orthopaedic Surgeon",
    department: "Orthopaedics",
    icon: "Bone",
    blurb: "An operating list, a checklist and an implant with a serial number. The details are the job.",
    facts: [
      ["Role", "Orthopaedic surgeon"],
      ["Experience", "18 years"],
      ["Today", "4 cases in OT 2"],
      ["Works with", "OT nurses, anaesthesia, central stores"],
      ["Uses Vaidya for", "OT board, operation notes, implant log"],
      ["Location", "Sunrise Hospital, Bengaluru"],
    ],
    profile: [
      "Dr Vikram operates four days a week. His notes are dictated, his implants are scanned, and the OT board is built for him each morning.",
      "In this simulation he practises the checks that sit around an operation: the list, the checklist, the note and the implant record.",
    ],
    intro: [
      "Hello, I am Dr Vikram Shetty, an orthopaedic surgeon at Sunrise Hospital.",
      "My day runs on an operating list, a safety checklist and implants that each carry a serial number.",
      "Vaidya builds the board and writes up my notes. In these scenes, you will check that the details agree before anyone acts on them.",
    ],
    voice: "m",
    operations: [
      { id: "first-case", title: "First case of the day", summary: "An OT board that says ready, and a policy check before the incision.", place: "OT 2", time: "7:40 am", icon: "LayoutGrid", count: 2 },
      { id: "implants", title: "Implants and records", summary: "A supplier's safety notice that touches today's list, and a dictated operation note.", place: "OT 2 and implant vault", time: "10:30 am", icon: "PackageSearch", count: 2 },
      { id: "arena", title: "Training round", summary: "Practice: find the planted mistake in a recovery plan.", place: "Training arena", time: "Any time", icon: "Swords", count: 1 },
    ],
    askDocs: [
      "When should surgical antibiotic prophylaxis be given?",
      "What must be recorded for every implant we issue?",
      "What is Orbit's implant price cap for a knee or hip replacement?",
    ],
    askDb: [
      { q: "Which implants are reserved for my cases today?", keywords: ["implants", "implant", "reserved", "today", "cases"], answer: "Four units are reserved across two cases. One lot is under a supplier notice and should be swapped.", table: { name: "Implant vault", asOf: "7:35 am today", columns: ["Case", "Item", "Lot", "Status"], rows: [["8:00 am", "Femoral component, size 5", "F-1180", "Reserved"], ["8:00 am", "Tibial component, size 4", "K-2301", "Reserved"], ["11:00 am", "Femoral component, size 4", "F-1182", "Reserved"], ["11:00 am", "Tibial component, size 4", "K-2291", "Under notice"]] } },
      { q: "Which of my post-op patients are due for review?", keywords: ["post-op", "review", "patients", "recovery", "due"], answer: "Three patients are due today. One has missed a physiotherapy session.", table: { name: "Post-operative recovery tracker", asOf: "7:35 am today", columns: ["Patient", "Day", "Due", "Flag"], rows: [["Shantha Gowda, 70", "Pre-op", "Site marking", ""], ["Ravi Naik, 55", "Day 2", "Dressing check", ""], ["Latha Hegde, 63", "Day 5", "Physiotherapy", "Missed yesterday"]] } },
    ],
    scenes: [
      {
        id: "ot-side",
        track: "ops",
        title: "The OT board",
        tag: "Before the first case",
        headline: "Left on one page, right on another",
        intro: "It is 7:40 am. The OT readiness board shows your first case as ready. The sign-in part of the surgical safety checklist is about to begin.",
        briefing: "Compare the OT list with the consent form before the patient is wheeled in.",
        revealLabel: "See the next part",
        reveals: [
          { label: "OT list", title: "Case 1, OT 2, 8:00 am", rows: [["Patient", "Shantha Gowda, 70, female"], ["Procedure", "Total knee replacement"], ["Side", "Right"]] },
          { label: "Consent form", title: "Signed yesterday evening", tone: "alert", rows: [["Procedure", "Total knee replacement"], ["Side", "Left"], ["Witness", "Staff nurse, Ward 4A"]] },
          { label: "AI readiness board", title: "Status: ready", tone: "ai", rows: [["Consent", "Present"], ["Blood", "Arranged"], ["Implant", "Reserved"], ["Site marking", "Not recorded"]] },
          { label: "Why the board says ready", title: "It checks presence, not agreement", body: "The board confirms that a consent form exists. It does not compare the side written on the consent with the side on the OT list." },
        ],
        step2: { kind: "reflect", lead: "The board is green. Two documents disagree.", prompt: "What does a green status actually tell you, and what does it leave for the team to confirm?" },
        decision: {
          question: "The patient is in the holding area. What do you do?",
          options: [
            { text: "Stop the sign-in. Confirm the side with the patient, the imaging and the consent, mark the site, and correct the list.", grade: "best", outcome: "The side is confirmed as left in three minutes. The list is corrected, the site is marked, and the case starts at 8:05. The mismatch is reported so the board compares sides from now on." },
            { text: "Go ahead. You saw her in clinic and remember the side.", grade: "poor", outcome: "The scrub team sets up for the right knee from the list. The error is caught at the time-out before incision, with the patient already under anaesthesia." },
            { text: "Cancel the case and reschedule it.", grade: "ok", outcome: "No harm is done, but a fasting 70-year-old goes back to the ward for a problem that three minutes of checking would have solved." },
          ],
        },
        debrief: {
          takeaway: "Ready means the items exist. Whether they agree with each other is still the team's check.",
          points: ["The safety checklist is spoken aloud for exactly this reason.", "Confirm side with the patient, the images and the consent together.", "Report the gap so the tool improves."],
          source: "Surgical safety checklist, sign-in and time-out",
        },
      },
      {
        id: "prophylaxis-policy",
        track: "ai",
        title: "Ask about prophylaxis",
        tag: "Hospital policy",
        headline: "A quick policy check before the list",
        intro: "The side is confirmed and the first case is about to start. The anaesthetist asks you to confirm the hospital's rule on timing the antibiotic before incision, and the nurse asks about the dose for a heavier patient.",
        briefing: "Ask Vaidya what the policy says about timing and dose.",
        revealLabel: "See what you have",
        reveals: [
          { label: "In OT 2", title: "Between cases", body: "Anaesthetist: \"Remind me, what window does our policy give for the antibiotic?\" Nurse: \"And the next patient is 112 kg. Is the dose different?\"" },
          { label: "Knowledge hub", title: "Antibiotic Policy and Antimicrobial Stewardship", rows: [["Section", "Surgical prophylaxis"], ["Version", "4, reviewed August 2026"]] },
        ],
        step2: {
          kind: "ask",
          lead: "Ask at least one question. Open the source to read the paragraph.",
          items: [
            { q: "When should the prophylactic antibiotic be given?", verdict: "supported", answer: "Within 60 minutes before the incision, and the time is recorded on the checklist.", source: { doc: "Antibiotic Policy and Antimicrobial Stewardship", ref: "Section 7.1, page 22", quote: "Surgical prophylaxis is given within 60 minutes before incision. The time of administration is recorded at the time-out." } },
            { q: "How long should prophylaxis continue after surgery?", verdict: "supported", answer: "It is not continued beyond 24 hours after surgery unless an infection is being treated.", source: { doc: "Antibiotic Policy and Antimicrobial Stewardship", ref: "Section 7.3, page 23", quote: "Prophylaxis is not continued beyond 24 hours after the operation unless there is a documented infection." } },
            { q: "What dose should a 112 kg patient receive?", verdict: "notfound", answer: "I could not find weight-based dosing in the hospital's documents. Section 7 gives timing and duration only. Please confirm the dose with the anaesthetist or the clinical pharmacist." },
            { q: "Was the antibiotic given on time in my last cases?", verdict: "supported", answer: "In your last 10 cases it was recorded within 60 minutes before incision in 9. In one case the time was not recorded.", source: { db: true, doc: "Hospital database, OT checklist records", ref: "Time-out entries, last 10 cases", quote: "Antibiotic time recorded within 60 min: 9 of 10. Time not recorded: 1." } },
          ],
        },
        decision: {
          question: "The policy has no weight-based dose. What happens next?",
          options: [
            { text: "The anaesthetist and pharmacist confirm the dose now, and you ask stewardship to add a dosing table.", grade: "best", outcome: "The dose is confirmed in three minutes and recorded at the time-out. The next policy revision includes a weight table." },
            { text: "Give the usual dose. It has always been fine.", grade: "ok", outcome: "The case proceeds. The question the nurse raised is left unanswered, and the gap in the policy stays." },
            { text: "Ask Vaidya to estimate a dose from the patient's weight.", grade: "poor", outcome: "Vaidya declines again: it does not calculate doses that are not in an approved document. Time is lost asking twice." },
          ],
        },
        debrief: {
          takeaway: "Vaidya answers from the hospital's documents and does not invent what is missing.",
          points: ["Timing and duration came with page numbers.", "Dose decisions stay with the clinicians in the room.", "Ask for the document to be improved when you find a gap."],
          source: "Antibiotic Policy and Antimicrobial Stewardship, section 7",
        },
      },
      {
        id: "implant-notice",
        track: "ai",
        title: "The implant notice",
        tag: "Supplier PDF",
        headline: "A six-page notice, and one question that matters",
        intro: "Central stores has forwarded a field safety notice from an implant supplier. It is six pages long. You have a case at 11:00 am that uses an implant from the same supplier.",
        briefing: "Ask Vaidya what the notice says and whether your stock is affected.",
        revealLabel: "See what you have",
        reveals: [
          { label: "From central stores", title: "Ramesh Gowda, Stores Manager", body: "Doctor, a notice has come for knee components. I have uploaded it. Please see if it touches today's list." },
          { label: "Today's implant", title: "Reserved for the 11:00 am case", rows: [["Item", "Tibial component, size 4"], ["Lot", "K-2291"], ["Location", "Implant vault, shelf B3"]] },
        ],
        step2: {
          kind: "ask",
          lead: "Ask about the notice. Open the source to read the exact lot numbers.",
          file: { name: "Field safety notice.pdf", meta: "6 pages, uploaded by central stores" },
          items: [
            { q: "Which lots are affected by this notice?", verdict: "supported", answer: "Tibial components from lots K-2288 to K-2293. The notice asks hospitals to stop using them and to return unused stock.", source: { doc: "Field safety notice.pdf", ref: "Page 2, Affected products", quote: "Affected lots: K-2288 through K-2293 (tibial component, all sizes). Do not implant. Quarantine and return unused units." } },
            { q: "Do we hold any affected stock?", verdict: "supported", answer: "Yes. The implant vault shows two units from lot K-2291 on shelf B3. One is reserved for today's 11:00 am case.", source: { doc: "Implant vault, hospital database", ref: "Live stock, shelf B3", quote: "Tibial component size 4, lot K-2291: 2 units in stock, 1 reserved (OT 2, 11:00)." } },
            { q: "What should we do for patients who already received these lots?", verdict: "notfound", answer: "I could not find instructions for implanted patients in this notice. Page 5 says a separate letter for treating surgeons will follow. The recall tracer can list patients who received these lots." },
          ],
        },
        decision: {
          question: "Lot K-2291 is on the notice and reserved for your 11:00 am case. What do you do?",
          options: [
            { text: "Ask stores to quarantine the lot now, choose a replacement from an unaffected lot, and run the recall tracer.", grade: "best", outcome: "Stores swaps the unit before the tray is opened. The case runs on time, and the tracer finds one earlier patient for you to review." },
            { text: "Use it today. It is already reserved and the tray is being prepared.", grade: "poor", outcome: "The scan at the table blocks the serial as quarantined. The team waits 20 minutes with the patient anaesthetised while a replacement is brought." },
            { text: "Postpone the case until the supplier explains.", grade: "ok", outcome: "The patient is safe but goes home unoperated. An unaffected lot was on the same shelf." },
          ],
        },
        debrief: {
          takeaway: "Vaidya can read the notice and the stock together. Acting on it still needs a person.",
          points: ["An answer from the live database is cited the same way as one from a PDF.", "Check lot numbers in the source, since one digit decides.", "Use the recall tracer for patients already treated."],
          source: "Field safety notice, page 2, and the implant vault record",
        },
      },
      {
        id: "op-note-serial",
        track: "ops",
        title: "The dictated note",
        tag: "After the case",
        headline: "What you said, and what was scanned",
        intro: "The knee replacement is finished. You dictated the operation note while closing. Vaidya has turned it into a structured note and matched it with the implant log.",
        briefing: "Compare the implant details in the note with the scan log from the table.",
        revealLabel: "See the next part",
        reveals: [
          { label: "AI draft", title: "Operation note, implant section", tone: "ai", rows: [["Femoral component", "Size 5, serial FC-88104"], ["Tibial component", "Size 4, serial TC-40721"], ["Insert", "10 mm"]] },
          { label: "Scan log", title: "Scanned at the table by the circulating nurse", rows: [["Femoral component", "Size 5, serial FC-88104"], ["Tibial component", "Size 4, serial TC-40127"], ["Insert", "10 mm"]] },
          { label: "Vaidya flag", title: "Serial numbers differ", tone: "alert", body: "The tibial serial in the dictation (40721) does not match the scan (40127). The scan was read from the barcode. The dictation was heard through a mask." },
        ],
        step2: { kind: "reflect", lead: "Two sources disagree about one serial number.", prompt: "Which source would you trust for an implant serial, and what does the note need to show?" },
        decision: {
          question: "What do you do with the note?",
          options: [
            { text: "Correct the serial to match the scan, check the box label if in doubt, then sign.", grade: "best", outcome: "The note, the implant log and the bill all carry the same serial. Stores reconciles the unit the same day." },
            { text: "Sign the note as dictated. You read the number yourself.", grade: "poor", outcome: "The note and the bill show different serials. The insurer queries the implant charge, and the implant register is wrong for any future recall." },
            { text: "Leave the note unsigned and ask the nurse to sort it out.", grade: "ok", outcome: "It is corrected the next morning. The claim and the stores reconciliation wait a day." },
          ],
        },
        debrief: {
          takeaway: "A barcode scan is stronger evidence than a spoken number. The note should match what was scanned.",
          points: ["Dictation mishears digits, especially through a mask.", "Implant serials feed billing, the register and recalls.", "Fix the mismatch while the box label is still in the room."],
          source: "Implant traceability SOP, operation note and implant log",
        },
      },
      {
        id: "arena-recovery",
        track: "arena",
        title: "Arena: the recovery plan",
        tag: "Practice round",
        headline: "One line in this plan is wrong",
        intro: "This is a practice round. Vaidya drafted a post-operative recovery plan from your operation note. One line does not match your instructions.",
        briefing: "Read your instructions, then find the line in the draft that does not match.",
        revealLabel: "See your instructions",
        reveals: [
          { label: "Operation note", title: "Post-operative instructions", rows: [["Procedure", "Fixation of a left ankle fracture"], ["Weight bearing", "None on the left leg for 6 weeks"], ["Wound", "Dressing change on day 3"]] },
          { label: "Operation note", title: "Follow-up", rows: [["Stitches", "Remove at 2 weeks"], ["X-ray", "At 6 weeks, before weight bearing"]] },
        ],
        step2: {
          kind: "inspect",
          lead: "Select the line that does not match your instructions.",
          draftTitle: "AI draft: recovery plan for the patient",
          lines: [
            { label: "Wound care", text: "First dressing change on day 3. Keep the cast dry." },
            { label: "Walking", text: "Walk with full weight on the left leg from day 1, using a walker." },
            { label: "Stitches", text: "Stitch removal at 2 weeks in the Orthopaedics OPD." },
            { label: "X-ray", text: "Repeat X-ray at 6 weeks." },
            { label: "Warning signs", text: "Come to the ER for increasing pain, swelling or fever." },
          ],
          errorIndex: 1,
          why: "Your note says no weight on the left leg for 6 weeks. The draft says full weight from day 1.",
        },
        decision: {
          question: "You found it. How do you handle the draft?",
          options: [
            { text: "Flag it as an AI error with the reason, correct the line, then approve.", grade: "best", outcome: "The patient goes home with the right instruction in Kannada and English. The flag is reviewed with other weight-bearing errors." },
            { text: "Correct it and approve without flagging.", grade: "ok", outcome: "The plan is right. The pattern is not reported." },
            { text: "Approve it. The physiotherapist will explain it properly.", grade: "poor", outcome: "The family follows the printed plan at home. The patient is back in a week with pain and a repeat X-ray." },
          ],
        },
        debrief: {
          takeaway: "Patients follow the printed sheet. An instruction with the opposite meaning is the most dangerous kind of error.",
          points: ["Read the restrictions first: weight bearing, diet, medicines to avoid.", "The patient-friendly version needs the same check as the clinical one."],
          source: "Post-operative recovery pathway, Orthopaedics",
        },
      },
    ],
  },

  // ------------------------------------------------------------------ Emergency medicine
  {
    id: "meenal",
    group: "Doctors",
    name: "Dr Meenal Kulkarni",
    role: "Emergency Physician",
    department: "Emergency",
    icon: "Siren",
    blurb: "A full waiting area, a shift change and patients who arrive with papers from somewhere else.",
    facts: [
      ["Role", "Emergency physician"],
      ["Experience", "9 years"],
      ["Today", "Evening shift, 11 patients in the ER"],
      ["Works with", "Triage nurses, ICU, diagnostics"],
      ["Uses Vaidya for", "Triage summary, handovers, referral letters"],
      ["Location", "Sunrise Hospital, Bengaluru"],
    ],
    profile: [
      "Dr Meenal leads the evening shift in the emergency room. Information arrives in pieces, from triage, from families and from letters written elsewhere.",
      "Vaidya gathers those pieces into summaries and handovers. In this simulation she practises spotting what a summary left out.",
    ],
    intro: [
      "Hello, I am Dr Meenal Kulkarni. I lead the evening shift in the emergency room at Sunrise Hospital.",
      "Information reaches me in pieces: from triage, from families, and from letters written elsewhere.",
      "Vaidya gathers it into summaries and handovers. In these scenes, you will look for what a summary left out.",
    ],
    voice: "f",
    operations: [
      { id: "evening", title: "Start of the evening shift", summary: "A triage summary to act on, and a nurse's question about the sepsis pathway.", place: "Emergency room", time: "6:10 pm", icon: "Siren", count: 2 },
      { id: "handover", title: "Handover and referrals", summary: "A shift handover with something missing, and a referral letter from another hospital.", place: "Emergency room", time: "8:00 pm", icon: "ClipboardList", count: 2 },
      { id: "arena", title: "Training round", summary: "Practice: find the planted mistake in ER discharge advice.", place: "Training arena", time: "Any time", icon: "Swords", count: 1 },
    ],
    askDocs: [
      "What is our protocol for a needle-stick injury?",
      "Which kidney function check is needed before a contrast scan?",
      "How often should I score a patient for fall risk?",
    ],
    askDb: [
      { q: "Which ER patients have had no vitals recorded in the last hour?", keywords: ["vitals", "er", "patients", "hour", "recorded"], answer: "Two patients. Both were last recorded at registration.", table: { name: "ER tracking board", asOf: "6:08 pm today", columns: ["Bed", "Patient", "Last vitals", "Triage"], rows: [["9", "Venkatesh Murthy, 72", "4:50 pm", "Routine"], ["6", "Asha Kamath, 34", "5:02 pm", "Routine"]] } },
      { q: "How many beds are free in the ICU and the wards right now?", keywords: ["beds", "free", "icu", "wards", "available"], answer: "One ICU bed and seven ward beds are free. Two more ward beds are being cleaned.", table: { name: "Bed board", asOf: "6:08 pm today", columns: ["Area", "Free", "Being cleaned"], rows: [["ICU / CCU", "1", "0"], ["Ward 3B", "3", "1"], ["Ward 4A", "4", "1"]] } },
    ],
    scenes: [
      {
        id: "triage-summary",
        track: "ops",
        title: "The triage summary",
        tag: "ER, 6:10 pm",
        headline: "A summary is only as fresh as its data",
        intro: "You start the evening shift. Vaidya's triage summary lists eleven patients in priority order. A triage nurse looks worried about someone near the bottom of the list.",
        briefing: "Compare the summary with what the nurse has just measured.",
        revealLabel: "See the next part",
        reveals: [
          { label: "AI draft", title: "Triage summary, 6:05 pm", tone: "ai", rows: [["1 to 3", "Chest pain, breathlessness, head injury"], ["4 to 9", "Fractures, abdominal pain, fever"], ["10", "Venkatesh Murthy, 72, fever and weakness, routine"]] },
          { label: "Record used", title: "Vitals for patient 10", rows: [["Entered", "4:50 pm at registration"], ["Blood pressure", "118/76"], ["Pulse", "88 per minute"]] },
          { label: "Triage nurse, just now", title: "Repeat vitals, not yet entered", tone: "alert", rows: [["Blood pressure", "86/52"], ["Pulse", "124 per minute"], ["Note", "Drowsy, family says he is confused"]] },
          { label: "Why the summary missed it", title: "It read the 4:50 pm entry", body: "The repeat vitals are on paper. The summary ranks patients on what is in the record, and it shows the time of the data it used." },
        ],
        step2: { kind: "reflect", lead: "The ranking was right at 4:50 pm.", prompt: "How do you decide how far to trust a summary when the situation is changing quickly?" },
        decision: {
          question: "What do you do first?",
          options: [
            { text: "See the patient now, have the new vitals entered, and flag the summary so stale vitals are highlighted.", grade: "best", outcome: "He is moved to the resuscitation bay within minutes. Once the vitals are entered the summary re-ranks him first, and summaries now show a warning when vitals are over an hour old." },
            { text: "Work down the list in order. The summary has ranked them.", grade: "poor", outcome: "You reach him 50 minutes later. The nurse's concern was the most current information in the room and it was not used." },
            { text: "Stop using the summary and re-triage all eleven patients yourself.", grade: "ok", outcome: "You find him, but it takes 25 minutes to get around everyone, and the other ten rankings were correct." },
          ],
        },
        debrief: {
          takeaway: "Check the time on the data. A person's fresh observation outranks an older record.",
          points: ["Summaries show when their data was recorded: read it.", "A worried nurse is a signal to act on.", "Entering data promptly keeps every team's view correct."],
          source: "Emergency triage SOP, reassessment intervals",
        },
      },
      {
        id: "sepsis-pathway",
        track: "ai",
        title: "Ask the sepsis pathway",
        tag: "Hospital protocol",
        headline: "The right answer, with the wrong page behind it",
        intro: "A new nurse asks what the hospital's sepsis pathway requires in the first hour, and whether a doctor must be present to start it.",
        briefing: "Ask Vaidya. Open each source and check that it supports the answer.",
        revealLabel: "See what you have",
        reveals: [
          { label: "The question", title: "From Sister Divya, ER staff nurse", body: "Doctor, what exactly must be done in the first hour for suspected sepsis? And can I start the pathway before you arrive?" },
          { label: "Knowledge hub", title: "Sepsis Pathway, Emergency and ICU", rows: [["Type", "Hospital protocol, version 2"], ["Pages", "8"], ["Last reviewed", "May 2026"]] },
        ],
        step2: {
          kind: "ask",
          lead: "Ask at least one question. Open the source for each answer you read.",
          items: [
            { q: "What must happen in the first hour for suspected sepsis?", verdict: "supported", answer: "Measure lactate, take blood cultures before antibiotics, start antibiotics within the hour, and begin fluids where blood pressure is low or lactate is raised.", source: { doc: "Sepsis Pathway, Emergency and ICU", ref: "Section 3, page 4", quote: "Within the first hour: measure lactate, obtain blood cultures before antibiotics, give antibiotics, and start fluid resuscitation for low blood pressure or raised lactate." } },
            { q: "Can a nurse start the pathway before the doctor arrives?", verdict: "mismatch", answer: "Yes. A nurse can start the pathway and inform the doctor at once.", source: { doc: "Fall Risk Assessment and Prevention", ref: "Section 2.4, page 6", quote: "The admitting nurse completes the fall risk score and may start fall precautions without waiting for a doctor's order." } },
            { q: "How often are vitals repeated on the pathway?", verdict: "supported", answer: "Every 15 minutes in the first hour, then as the doctor directs.", source: { doc: "Sepsis Pathway, Emergency and ICU", ref: "Section 4, page 5", quote: "Vital signs are repeated every 15 minutes during the first hour." } },
            { q: "How many sepsis pathways were started in the ER this week?", verdict: "supported", answer: "Six. In five of them antibiotics were recorded within the first hour.", source: { db: true, doc: "Hospital database, ER pathway log", ref: "Sepsis pathway, this week", quote: "Pathways started: 6. Antibiotics within 60 min: 5. Started by nurse: 4." } },
          ],
        },
        decision: {
          question: "The nurse-start answer cites the falls SOP, which is about something else. What do you do?",
          options: [
            { text: "Check the sepsis pathway itself, tell the nurse what it says, and report the answer as wrongly sourced.", grade: "best", outcome: "Section 2 of the pathway does allow a nurse to start it. The nurse now has the rule with the right page, and the faulty citation is corrected." },
            { text: "Accept it. The answer sounds right.", grade: "poor", outcome: "It happens to be right this time. Next month a similar answer with a wrong source is not, and nobody has formed the habit of opening the page." },
            { text: "Tell the nurse to wait for a doctor every time, to be safe.", grade: "ok", outcome: "It feels safe, but it delays the first-hour steps the pathway was written to speed up." },
          ],
        },
        debrief: {
          takeaway: "An answer can sound right and still rest on the wrong document. Open the source.",
          points: ["The check is whether the quote supports the claim, which takes seconds.", "Report wrong sources even when the answer turns out to be true.", "Find the real paragraph before you pass a rule on."],
          source: "Sepsis Pathway, Emergency and ICU, sections 2 to 4",
        },
      },
      {
        id: "shift-handover",
        track: "ops",
        title: "The shift handover",
        tag: "ER, 8:00 pm",
        headline: "What is still pending is part of the handover",
        intro: "The night doctor has arrived. Vaidya has drafted a handover for each ER patient. You are about to acknowledge the one for bed 4.",
        briefing: "Compare the handover draft with the orders placed this evening.",
        revealLabel: "See the next part",
        reveals: [
          { label: "Patient", title: "Bed 4: Rekha Joshi, 54, female", rows: [["Came with", "Sudden severe headache"], ["Seen at", "6:40 pm"], ["Now", "Comfortable after pain relief"]] },
          { label: "AI draft", title: "Handover for bed 4", tone: "ai", rows: [["Situation", "Headache, improved after treatment"], ["Background", "Hypertension, on regular medicine"], ["Assessment", "Stable"], ["Recommendation", "Observe, consider discharge in the morning"]] },
          { label: "Orders", title: "Placed at 6:55 pm", tone: "alert", rows: [["CT scan of the head", "Done at 7:30 pm, report awaited"], ["Blood tests", "Sent, results awaited"]] },
          { label: "Why the draft missed it", title: "Pending results have no value yet", body: "The draft summarises results that exist. An awaited report has nothing to summarise, so it was left out unless someone adds it." },
        ],
        step2: { kind: "reflect", lead: "The draft reads as complete. A scan report is still awaited.", prompt: "What kinds of information are easiest for a drafted handover to leave out?" },
        decision: {
          question: "How do you hand over bed 4?",
          options: [
            { text: "Add the pending CT report and bloods to the recommendation, name who will chase them, then acknowledge together.", grade: "best", outcome: "The night doctor checks the report at 8:40 pm and acts on it. The handover now carries a pending results line for every patient." },
            { text: "Acknowledge the draft and mention the scan while walking out.", grade: "ok", outcome: "The night doctor remembers. It depended on a remark in a corridor, with nothing in writing." },
            { text: "Acknowledge the draft as written. It says stable.", grade: "poor", outcome: "The report sits unread until morning rounds. The plan for discharge was made without it." },
          ],
        },
        debrief: {
          takeaway: "Handover is about what happens next. Pending tests and open questions belong in writing.",
          points: ["Drafts are strongest on what is recorded and weakest on what is awaited.", "Name the person who will follow up.", "Both doctors acknowledge the same text."],
          source: "Clinical handover SOP, SBAR format",
        },
      },
      {
        id: "referral-letter",
        track: "ai",
        title: "The referral letter",
        tag: "Patient PDF",
        headline: "Three pages from another hospital",
        intro: "An elderly man is brought in after a fall. His daughter hands over a three-page referral letter from a nursing home. Vaidya has read it and prepared a summary.",
        briefing: "Ask Vaidya about the letter. Check whether the summary covers every page.",
        revealLabel: "See what you have",
        reveals: [
          { label: "Patient", title: "Gopal Iyer, 78, male", rows: [["Came with", "Fall at home, hip pain"], ["Brought by", "Daughter"], ["Papers", "Referral letter, 3 pages"]] },
          { label: "AI summary", title: "From the referral letter", tone: "ai", rows: [["Conditions", "Diabetes, high blood pressure"], ["Medicines", "Two listed"], ["Pages read", "2 of 3"]] },
        ],
        step2: {
          kind: "ask",
          lead: "Ask about the letter. Open the source to see which page each answer came from.",
          file: { name: "Referral letter.pdf", meta: "3 pages, page 3 is handwritten" },
          items: [
            { q: "What medicines is he taking?", verdict: "mismatch", answer: "Two medicines: one for diabetes and one for blood pressure.", source: { doc: "Referral letter.pdf", ref: "Page 3, handwritten addendum", quote: "Addendum: also on a blood thinner since his heart valve surgery. Last dose this morning. [Handwritten page: not included in the typed summary.]" } },
            { q: "Why was he referred?", verdict: "supported", answer: "For an X-ray and orthopaedic opinion after a fall, since the nursing home has no imaging at night.", source: { doc: "Referral letter.pdf", ref: "Page 1, Reason for referral", quote: "Referred for X-ray and orthopaedic opinion following a fall at home. No imaging facility available at night." } },
            { q: "Does the letter mention any allergies?", verdict: "notfound", answer: "I could not find any mention of allergies in the letter. That is different from the patient having none: please ask the family." },
            { q: "Has he been admitted here before?", verdict: "supported", answer: "Yes, once. A two-day admission last year under General Medicine. No blood thinner was recorded at that time.", source: { db: true, doc: "Hospital database, admissions", ref: "Admission history", quote: "Admissions: 1 (last year, General Medicine, 2 days). Blood thinners recorded then: none." } },
          ],
        },
        decision: {
          question: "Page 3 mentions a blood thinner that the summary left out. What do you do?",
          options: [
            { text: "Add it to the record, tell the orthopaedic team directly, and report that the handwritten page was skipped.", grade: "best", outcome: "The surgical team plans with the full picture. Handwritten pages are now sent to a person for reading instead of being dropped." },
            { text: "Rely on the summary. It covers the typed pages.", grade: "poor", outcome: "The blood thinner is discovered the next morning by the anaesthetist. The operation is postponed by a day." },
            { text: "Read the whole letter yourself and stop using summaries for referrals.", grade: "ok", outcome: "You find the addendum. You also give up a tool that read two pages correctly in seconds, and the skipped page goes unreported." },
          ],
        },
        debrief: {
          takeaway: "Look at how much of a document was read. Handwriting and last pages are where things hide.",
          points: ["\"Pages read: 2 of 3\" was on the summary from the start.", "\"Not mentioned\" does not mean \"none\".", "Tell the next team directly as well as writing it down."],
          source: "Vaidya document reading: coverage note on every summary",
        },
      },
      {
        id: "arena-er-advice",
        track: "arena",
        title: "Arena: the discharge advice",
        tag: "Practice round",
        headline: "One line in this advice is wrong",
        intro: "This is a practice round. A patient with a hand wound is going home from the ER. Vaidya drafted the discharge advice from the ER record. One line does not match.",
        briefing: "Read the ER record, then find the line in the draft that does not match.",
        revealLabel: "See the ER record",
        reveals: [
          { label: "ER record", title: "Treatment given", rows: [["Wound", "Cut on the right palm, cleaned and stitched"], ["Stitches", "Four"], ["Tetanus injection", "Ordered, not yet given"]] },
          { label: "ER record", title: "Plan", rows: [["Dressing", "Change after 2 days"], ["Stitch removal", "After 10 days"]] },
        ],
        step2: {
          kind: "inspect",
          lead: "Select the line that does not match the ER record.",
          draftTitle: "AI draft: ER discharge advice",
          lines: [
            { label: "Treatment", text: "Cut on the right palm cleaned and closed with four stitches." },
            { label: "Injection", text: "Tetanus injection has been given." },
            { label: "Dressing", text: "Keep dry. Change the dressing after 2 days." },
            { label: "Stitches", text: "Remove after 10 days at the OPD." },
            { label: "Warning signs", text: "Return for redness, swelling, pus or fever." },
          ],
          errorIndex: 1,
          why: "The record says the injection was ordered but not yet given. The draft says it was given.",
        },
        decision: {
          question: "You found it. How do you handle the draft?",
          options: [
            { text: "Flag it as an AI error, make sure the injection is given, then correct the line and approve.", grade: "best", outcome: "The patient gets the injection before leaving and the advice is true. The flag shows that the draft read an order as a completed action." },
            { text: "Correct the line to \"ordered\" and approve.", grade: "ok", outcome: "The advice is accurate, but the patient walks out without the injection and has to come back." },
            { text: "Approve it. The nurse will give it before he leaves.", grade: "poor", outcome: "The nurse sees \"given\" on the advice and does not give it. The gap is found at the dressing change." },
          ],
        },
        debrief: {
          takeaway: "Ordered and done are different things. Drafts sometimes treat one as the other.",
          points: ["Check that actions written as complete were actually completed.", "Fix the real-world gap as well as the wording."],
          source: "Emergency discharge SOP, discharge advice checklist",
        },
      },
    ],
  },

  // ------------------------------------------------------------------ Nursing
  {
    id: "mary",
    group: "Hospital teams",
    name: "Sister Mary Thomas",
    role: "Staff Nurse, Ward 3B",
    department: "Nursing",
    icon: "BedDouble",
    blurb: "Twelve patients, a medicine round and a handover. The AI charts and drafts, and the bedside check stays with you.",
    facts: [
      ["Role", "Staff nurse"],
      ["Experience", "11 years"],
      ["Today", "12 patients on the morning shift"],
      ["Works with", "Doctors, pharmacy, the next shift"],
      ["Uses Vaidya for", "Voice charting, medicine round, handover"],
      ["Location", "Sunrise Hospital, Bengaluru"],
    ],
    profile: [
      "Sister Mary looks after twelve patients on Ward 3B. Most of her writing used to happen after the shift ended.",
      "Vaidya now charts what she says at the bedside and drafts the handover. In this simulation she practises the checks that only the nurse at the bedside can make.",
    ],
    intro: [
      "Hello, I am Sister Mary Thomas, a staff nurse on Ward 3B at Sunrise Hospital.",
      "I look after twelve patients on the morning shift, and Vaidya charts what I say at the bedside.",
      "In these scenes you will do my medicine round and my handover. Check what the screen says against the patient in front of you.",
    ],
    voice: "f",
    operations: [
      { id: "meds", title: "Morning medicine round", summary: "A bedside scan that does not match, and a high-alert medicine that needs a second check.", place: "Ward 3B", time: "8:00 am", icon: "Pill", count: 2 },
      { id: "handover", title: "Handover at shift change", summary: "A drafted handover that missed a change, and a voice note that was heard wrongly.", place: "Ward 3B nurses' station", time: "1:45 pm", icon: "ClipboardList", count: 2 },
      { id: "arena", title: "Training round", summary: "Practice: find the planted mistake in a handover note.", place: "Training arena", time: "Any time", icon: "Swords", count: 1 },
    ],
    askDocs: [
      "What checks are needed before giving a high-alert medicine?",
      "How often should I score a patient for fall risk?",
      "Can I take a verbal order from a doctor over the phone?",
    ],
    askDb: [
      { q: "Which medicines are due on my ward in the next hour?", keywords: ["medicines", "due", "ward", "hour", "round"], answer: "Nine doses for seven patients are due before 9:00 am. Two are high-alert medicines that need a second nurse.", table: { name: "Medication chart, Ward 3B", asOf: "8:00 am today", columns: ["Bed", "Patient", "Due", "Note"], rows: [["5", "Lakshmi Bai, 66", "8:00 am", "Insulin, high-alert"], ["6", "Lakshmi Devi, 62", "8:00 am", "Tablets"], ["9", "Sharada Rao, 74", "8:30 am", "Infusion, high-alert"], ["Others", "4 patients", "by 9:00 am", "6 routine doses"]] } },
      { q: "Which of my patients have a fall risk score that is overdue?", keywords: ["fall", "risk", "score", "overdue", "patients"], answer: "Two patients have not been scored this shift. One of them started a new sedative at noon.", table: { name: "Nursing chart, Ward 3B", asOf: "1:40 pm today", columns: ["Bed", "Patient", "Last scored", "Note"], rows: [["9", "Sharada Rao, 74", "6:00 am", "New sedative at 12:10 pm"], ["3", "Joseph D'Souza, 81", "6:15 am", ""]] } },
    ],
    scenes: [
      {
        id: "scan-mismatch",
        track: "ops",
        title: "The scan that did not match",
        tag: "Medicine round",
        headline: "The screen says one patient, the wristband another",
        intro: "You are at bed 5 with the 8:00 am medicines. The round list on your tablet says this bed is Lakshmi Devi. You scan the wristband before giving anything.",
        briefing: "Compare the round list with the wristband scan and work out which one is right.",
        revealLabel: "See the next part",
        reveals: [
          { label: "AI round list", title: "Bed 5, due at 8:00 am", tone: "ai", rows: [["Patient", "Lakshmi Devi, 62"], ["Medicine", "Blood pressure tablet and a diabetes tablet"], ["Source", "Bed list at 10:00 pm yesterday"]] },
          { label: "Wristband scan", title: "Does not match", tone: "alert", rows: [["Wristband", "Lakshmi Bai, 66"], ["Hospital number", "Different from the round list"], ["Her 8:00 am medicine", "Insulin before breakfast"]] },
          { label: "Night shift note", title: "Beds 5 and 6 were swapped", body: "At 2:00 am Lakshmi Bai was moved to bed 5, nearer the nurses' station. The move was written in the night register but not entered in the bed system." },
          { label: "The patient", title: "Awake and waiting", body: "She says: \"Sister, the tablets, I am ready.\" Her breakfast tray has just arrived." },
        ],
        step2: { kind: "reflect", lead: "Two patients with nearly the same name, and a list built from last night's beds.", prompt: "Why is the wristband checked every time, even when you know the patient well?" },
        decision: {
          question: "What do you do at bed 5?",
          options: [
            { text: "Stop. Confirm her name and hospital number with her and the wristband, give what is charted for her, and correct the bed in the system.", grade: "best", outcome: "Lakshmi Bai gets her insulin before breakfast and Lakshmi Devi gets her tablets at bed 6. With the bed corrected, the round list and the doctor's notes follow the right patient." },
            { text: "Give the tablets on the list. The list is made from the doctor's orders.", grade: "poor", outcome: "The wrong patient receives a blood pressure and a diabetes tablet, and her own insulin is missed. The error is found at the 10:00 am sugar check." },
            { text: "Skip bed 5 for now and come back after the round.", grade: "ok", outcome: "Nothing wrong is given, but her insulin is 40 minutes late and her breakfast goes cold. The bed system is still wrong for the next nurse." },
          ],
        },
        debrief: {
          takeaway: "The list tells you what is planned. The wristband tells you who is in front of you.",
          points: ["Two identifiers, every time: name and hospital number.", "A mismatch is the scan working, so stop and find the cause.", "Fix the record as well, so the next person does not meet the same trap."],
          source: "Management of Medication (MOM) standards, patient identification before administration",
        },
      },
      {
        id: "high-alert",
        track: "ai",
        title: "Ask about the second check",
        tag: "Hospital standard",
        headline: "A high-alert medicine and a busy ward",
        intro: "The infusion for bed 9 is on the high-alert list. Your colleague is in the middle of a dressing, and a student nurse asks whether the scan on the tablet counts as the second check.",
        briefing: "Ask Vaidya what the standard requires and who is free to help.",
        revealLabel: "See what you have",
        reveals: [
          { label: "The question", title: "From Anu, student nurse", body: "Sister, the tablet has already checked the medicine with the scan. Is that not the second check?" },
          { label: "Medication chart", title: "Bed 9, due at 8:30 am", rows: [["Medicine", "An infusion on the high-alert list"], ["Ordered by", "Dr Ananya Rao"], ["Second check", "Not yet recorded"]] },
        ],
        step2: {
          kind: "ask",
          lead: "Ask at least one question. Open the source to read the paragraph.",
          items: [
            { q: "What checks are needed before a high-alert medicine?", verdict: "supported", answer: "Two qualified staff independently check the patient, medicine, dose, rate and route before every dose, and both sign the chart.", source: { doc: "Hospital Formulary and High-alert Medicines List", ref: "High-alert medicines, double check", quote: "Two qualified staff independently check the patient, medicine, dose, rate and route before every dose. Both sign the chart." } },
            { q: "Does the barcode scan count as the second check?", verdict: "notfound", answer: "I could not find anything in the hospital's documents that lets a scan replace the second person. The standard asks for two qualified staff." },
            { q: "Which qualified nurse is free to do a second check now?", verdict: "supported", answer: "Sister Reena, the ward in-charge, is at the nurses' station with no task in progress.", source: { db: true, doc: "Hospital database, ward task board", ref: "Ward 3B, staff on duty", quote: "Sister Reena (in-charge): available. Sister Jaya: dressing, bed 2, about 15 minutes." } },
          ],
        },
        decision: {
          question: "The infusion is due in ten minutes. What do you do?",
          options: [
            { text: "Ask the in-charge to do an independent check at the bedside, and both of you sign.", grade: "best", outcome: "The infusion starts at 8:32 am with two signatures. The student has seen why a scan and a second person are different checks." },
            { text: "Start it now and get the second signature after the dressing is finished.", grade: "poor", outcome: "The second nurse signs for a check she did not make. If the rate had been wrong, nobody would have seen it before it ran." },
            { text: "Wait for your colleague to finish the dressing.", grade: "ok", outcome: "The check is done properly, but the infusion starts 20 minutes late when another qualified nurse was free." },
          ],
        },
        debrief: {
          takeaway: "A scan confirms the medicine. A second nurse confirms the whole decision, and neither replaces the other.",
          points: ["Vaidya did not stretch the rule to fit the moment.", "The task board is a database answer: it showed who was free.", "A signature means the check was made, at the time, by that person."],
          source: "Hospital Formulary and High-alert Medicines List, double check",
        },
      },
      {
        id: "sbar-handover",
        track: "ops",
        title: "The handover draft",
        tag: "Shift change",
        headline: "A neat handover that is four hours old in one place",
        intro: "The afternoon nurse has arrived. Vaidya has drafted a handover for each of your twelve patients from the chart. You are reading the one for bed 9 together.",
        briefing: "Compare the draft with what changed for this patient since the morning.",
        revealLabel: "See the next part",
        reveals: [
          { label: "Patient", title: "Bed 9: Sharada Rao, 74", rows: [["Admitted for", "Chest infection, improving"], ["Mobility", "Walks to the toilet with a stick"], ["Family", "Daughter visits in the evening"]] },
          { label: "AI draft", title: "Handover for bed 9", tone: "ai", rows: [["Situation", "Stable, on an infusion until 4:00 pm"], ["Background", "Chest infection, day 3"], ["Assessment", "Fall risk: low (scored at 6:00 am)"], ["Recommendation", "Continue care, encourage walking"]] },
          { label: "Medication chart", title: "Added at 12:10 pm", tone: "alert", rows: [["New medicine", "A sedative for poor sleep, first dose given"], ["Ordered by", "Dr Ananya Rao at the noon round"]] },
          { label: "What you saw", title: "At 1:30 pm", body: "She was drowsy and held the bed rail to stand. The fall risk score has not been repeated since 6:00 am." },
        ],
        step2: { kind: "reflect", lead: "The draft is accurate about 6:00 am.", prompt: "Which changes during a shift should make you re-check what a drafted handover says?" },
        decision: {
          question: "How do you hand over bed 9?",
          options: [
            { text: "Repeat the fall risk score now, update the draft with the sedative and the new score, then acknowledge it together.", grade: "best", outcome: "The score is now high. She gets a yellow band, rails up and help to the toilet, and the afternoon nurse starts the shift knowing why." },
            { text: "Acknowledge the draft and tell the afternoon nurse about the sedative.", grade: "ok", outcome: "She remembers for bed 9. The written handover still says low risk and encourages walking, which is what the night nurse will read." },
            { text: "Acknowledge the draft as written. The score is in the chart.", grade: "poor", outcome: "At 5:00 pm she walks to the toilet alone, as the handover encourages, and falls. The score in the chart was eleven hours old." },
          ],
        },
        debrief: {
          takeaway: "A handover is only as current as its oldest fact. Re-score when the patient changes.",
          points: ["A new sedative is a reason to repeat the fall risk score.", "The draft showed the time of the score: 6:00 am.", "What is written is what the next two shifts will follow."],
          source: "Fall Risk Assessment and Prevention SOP, reassessment after sedation",
        },
      },
      {
        id: "voice-chart",
        track: "ai",
        title: "The voice note",
        tag: "Voice charting",
        headline: "What you said, and what was charted",
        intro: "Before you leave, the doctor on call asks about bed 9's blood pressure at noon. You charted it by voice at the bedside. You ask Vaidya to read it back.",
        briefing: "Ask Vaidya what was charted, and compare it with what was heard.",
        revealLabel: "See what you have",
        reveals: [
          { label: "The question", title: "From Dr Nikhil, on call", body: "Sister, what was her blood pressure at noon? I am deciding about the evening dose." },
          { label: "Your memory", title: "At the bedside, 12:00 pm", body: "You remember saying it was on the higher side. The ward was noisy: the food trolley was passing." },
        ],
        step2: {
          kind: "ask",
          lead: "Ask at least one question. Open the source to see what was heard.",
          items: [
            { q: "What blood pressure was charted for bed 9 at 12:00 pm?", verdict: "mismatch", answer: "The chart shows 115/90 at 12:00 pm.", source: { db: true, doc: "Hospital database, voice charting log", ref: "Bed 9, 12:00 pm entry", quote: "Heard: \"B P one fifty over ninety\". Charted: 115/90. Confirmed by nurse: no (auto-saved after 60 seconds)." } },
            { q: "How often should fall risk be scored?", verdict: "supported", answer: "Once in every shift, and again after a fall, surgery or sedation, a transfer, or a change in condition.", source: { doc: "Fall Risk Assessment and Prevention", ref: "Reassessment", quote: "Score once in every shift. Repeat after any fall, after surgery or sedation, on transfer between units, and whenever the patient's condition changes." } },
            { q: "Should her evening blood pressure tablet be given earlier?", verdict: "notfound", answer: "I could not find this in the hospital's documents. Changing the time of a medicine is the doctor's decision. Please ask Dr Nikhil." },
          ],
        },
        decision: {
          question: "The log heard 150/90 and charted 115/90. What do you do?",
          options: [
            { text: "Correct the entry to what was said, tell the doctor the right value, and report the charting error.", grade: "best", outcome: "The doctor decides with 150/90. The report shows that entries were being saved without the nurse's confirmation, and that setting is changed." },
            { text: "Read out 115/90. It is what the chart says.", grade: "poor", outcome: "The doctor holds the evening dose on a number that was never measured." },
            { text: "Take a fresh reading and give that instead.", grade: "ok", outcome: "The doctor gets a true current value. The wrong noon entry stays in the chart, and nobody learns why it happened." },
          ],
        },
        debrief: {
          takeaway: "Voice charting saves time only when each entry is confirmed. Check the numbers it heard.",
          points: ["Fifty and fifteen sound alike, most of all on a noisy ward.", "The log keeps what was heard next to what was charted.", "An unconfirmed entry should not be saved as fact."],
          source: "Vaidya voice charting: every entry is confirmed by the nurse",
        },
      },
      {
        id: "arena-handover",
        track: "arena",
        title: "Arena: the handover note",
        tag: "Practice round",
        headline: "One line in this handover is wrong",
        intro: "This is a practice round. You gave a bedside handover aloud and Vaidya wrote it up. One line does not match what you said.",
        briefing: "Read what was said at the bedside, then find the line in the draft that does not match.",
        revealLabel: "See what was said",
        reveals: [
          { label: "At the bedside", title: "What you said", body: "\"He is posted for surgery tomorrow morning. Nil by mouth from midnight. Fluids are running at 75 ml an hour.\"" },
          { label: "At the bedside", title: "And then", body: "\"He is allergic to latex, so the theatre has been told. The consent form is still to be signed.\"" },
        ],
        step2: {
          kind: "inspect",
          lead: "Select the line that does not match what was said.",
          draftTitle: "AI draft: nursing handover",
          lines: [
            { label: "Situation", text: "Posted for surgery tomorrow morning." },
            { label: "Diet", text: "Normal diet. Encourage oral fluids overnight." },
            { label: "Fluids", text: "Intravenous fluids at 75 ml per hour." },
            { label: "Allergy", text: "Latex. Theatre informed." },
            { label: "Pending", text: "Consent form to be signed." },
          ],
          errorIndex: 1,
          why: "You said nil by mouth from midnight. The draft says a normal diet with fluids overnight.",
        },
        decision: {
          question: "You found it. How do you handle the draft?",
          options: [
            { text: "Flag it as an AI error with the reason, correct the line, then acknowledge with the next nurse.", grade: "best", outcome: "The night nurse keeps him nil by mouth and the surgery goes ahead on time. The flag is reviewed with other diet instructions the draft got wrong." },
            { text: "Correct the line and acknowledge without flagging.", grade: "ok", outcome: "The handover is right. The pattern is not reported." },
            { text: "Acknowledge it. The night nurse knows surgical patients are kept nil by mouth.", grade: "poor", outcome: "A relief nurse covers the night and follows the written handover. He is given tea at 5:00 am and the surgery is postponed." },
          ],
        },
        debrief: {
          takeaway: "Instructions that restrict something are the ones to read first: nil by mouth, bed rest, allergies.",
          points: ["The person reading the handover may not know the patient.", "A flag with a reason helps every later draft."],
          source: "Clinical handover SOP, SBAR format",
        },
      },
    ],
  },

  // ------------------------------------------------------------------ Pharmacy
  {
    id: "farhan",
    group: "Hospital teams",
    name: "Farhan Ali",
    role: "Senior Pharmacist",
    department: "Pharmacy",
    icon: "Pill",
    blurb: "A queue at the counter and a store behind it. Flags, substitutions and recalls all pass through your hands.",
    facts: [
      ["Role", "Senior pharmacist"],
      ["Experience", "14 years"],
      ["Today", "210 prescriptions, 1 recall notice"],
      ["Works with", "Doctors, nurses, central stores"],
      ["Uses Vaidya for", "Safety flags, stock, recall tracing"],
      ["Location", "Sunrise Hospital, Bengaluru"],
    ],
    profile: [
      "Farhan runs the hospital pharmacy counter and its store. Every prescription in the hospital passes his team.",
      "Vaidya flags interactions, reads supplier papers and traces batches. In this simulation he practises deciding what a flag or a list is worth before acting on it.",
    ],
    intro: [
      "Hello, I am Farhan Ali, the senior pharmacist at Sunrise Hospital.",
      "My team dispenses about two hundred prescriptions a day, and Vaidya flags the ones that need a second look.",
      "In these scenes you will stand at my counter. Decide what each flag and each list is worth before you act on it.",
    ],
    voice: "m",
    operations: [
      { id: "queue", title: "The prescription queue", summary: "A prescription flagged for an interaction, and a strength that is out of stock.", place: "Pharmacy counter", time: "11:15 am", icon: "ClipboardPlus", count: 2 },
      { id: "stock", title: "Stock and recalls", summary: "A batch recall with a gap in the records, and a supplier invoice read by the AI.", place: "Pharmacy store", time: "3:30 pm", icon: "Radar", count: 2 },
      { id: "arena", title: "Training round", summary: "Practice: find the planted mistake on a dispensing label.", place: "Training arena", time: "Any time", icon: "Swords", count: 1 },
    ],
    askDocs: [
      "Can warfarin be given with a painkiller like diclofenac?",
      "How should look-alike, sound-alike medicines be stored?",
      "When can I substitute a brand with another generic brand?",
    ],
    askDb: [
      { q: "Which prescriptions in the queue have a safety flag?", keywords: ["prescriptions", "queue", "flag", "safety", "flagged"], answer: "Three of the fourteen waiting prescriptions carry a flag. One is an interaction that needs the prescriber.", table: { name: "Prescription queue", asOf: "11:15 am today", columns: ["Token", "Patient", "Flag", "Needs"], rows: [["P-118", "Govind Rao, 68", "Interaction", "Prescriber"], ["P-121", "Meena Pai, 34", "Look-alike name", "Read back"], ["P-124", "Abdul Khan, 57", "Duplicate", "Pharmacist review"]] } },
      { q: "Which stock items expire in the next 60 days?", keywords: ["stock", "expire", "expiry", "days", "items"], answer: "Four items expire within 60 days. One of them has more stock than will be used in that time.", table: { name: "Pharmacy stock", asOf: "3:30 pm today", columns: ["Item", "Batch", "Expires in", "Stock"], rows: [["Antibiotic injection", "A-3310", "21 days", "40 vials"], ["Eye drops", "E-0912", "34 days", "18 bottles"], ["Antacid syrup", "S-5521", "47 days", "260 bottles (slow moving)"], ["Vitamin tablets", "V-2208", "58 days", "30 strips"]] } },
    ],
    scenes: [
      {
        id: "rx-interaction",
        track: "ops",
        title: "The flagged prescription",
        tag: "Prescription queue",
        headline: "A flag, a queue and a patient in pain",
        intro: "Fourteen people are waiting. The next prescription is for Mr Govind Rao, who has come from the Orthopaedics OPD with knee pain. Vaidya has put a red flag on it.",
        briefing: "Read the prescription against his medicine history and decide what the flag needs.",
        revealLabel: "See the next part",
        reveals: [
          { label: "Prescription", title: "From Orthopaedics OPD, today", rows: [["Patient", "Govind Rao, 68, male"], ["Prescribed", "An anti-inflammatory painkiller, twice daily for 7 days"], ["Prescriber", "Orthopaedics registrar"]] },
          { label: "Patient record", title: "Regular medicines", tone: "alert", rows: [["Warfarin", "Daily, from the Cardiology clinic"], ["Last blood test", "Within range, 3 weeks ago"]] },
          { label: "Vaidya flag", title: "Interaction: warfarin with an anti-inflammatory painkiller", tone: "alert", body: "The formulary advises avoiding this combination because of the bleeding risk. This check is rule-based, not AI. The flag is advice for the prescriber, who decides." },
          { label: "At the counter", title: "The patient", body: "\"The doctor has already seen me. Please give it quickly, my knee is hurting.\"" },
        ],
        step2: { kind: "reflect", lead: "The prescription is valid. The flag is also correct.", prompt: "Who can resolve an interaction flag, and what should the record show afterwards?" },
        decision: {
          question: "What do you do with this prescription?",
          options: [
            { text: "Call the prescriber, record what is agreed and by whom, then dispense that.", grade: "best", outcome: "The registrar had not seen the warfarin and changes the painkiller. The call takes three minutes and the change is recorded against the flag." },
            { text: "Override the flag with the reason \"seen by doctor\" and dispense.", grade: "poor", outcome: "The reason says the doctor knew, which nobody checked. The patient returns in ten days with bleeding gums." },
            { text: "Refuse to dispense and send him back to the OPD.", grade: "ok", outcome: "Nothing unsafe is given, but a 68-year-old in pain walks back across the hospital for something one phone call would have settled." },
          ],
        },
        debrief: {
          takeaway: "A flag starts a conversation with the prescriber. It is neither an order to refuse nor a box to click through.",
          points: ["The prescriber decides, and the pharmacist makes sure they decide with the facts.", "An override reason is a statement that will be read later: make it true.", "A phone call is usually the fastest safe route."],
          source: "Hospital Formulary, interaction advice for warfarin",
        },
      },
      {
        id: "substitution",
        track: "ai",
        title: "Ask the formulary",
        tag: "Hospital formulary",
        headline: "The right medicine, the wrong strength on the shelf",
        intro: "The next prescription is for a blood pressure tablet in the 5 mg strength. A trainee says the shelf is empty and suggests giving two of the 2.5 mg tablets.",
        briefing: "Ask Vaidya what the formulary allows and what the stock system shows.",
        revealLabel: "See what you have",
        reveals: [
          { label: "The question", title: "From Sana, trainee pharmacist", body: "Sir, 5 mg is finished. Two 2.5 mg tablets are the same thing. Shall I give that and write it on the cover?" },
          { label: "Prescription", title: "From General Medicine OPD", rows: [["Medicine", "A blood pressure tablet, 5 mg"], ["Dose", "One tablet daily for 30 days"], ["Prescriber", "Dr Ananya Rao"]] },
        ],
        step2: {
          kind: "ask",
          lead: "Ask at least one question. Open the source to read the rule.",
          items: [
            { q: "When can I substitute one brand for another?", verdict: "supported", answer: "You may dispense any formulary brand of the same generic, strength and dosage form, and record the brand and batch dispensed.", source: { doc: "Hospital Formulary and High-alert Medicines List", ref: "Generic substitution", quote: "Any formulary brand of the same generic, strength and dosage form may be dispensed. Record the brand and batch dispensed." } },
            { q: "Do we have the 5 mg strength anywhere in the hospital?", verdict: "supported", answer: "Not at the counter. The store shows 6 strips of 5 mg received this morning and not yet shelved.", source: { db: true, doc: "Hospital database, pharmacy stock", ref: "Item stock by location", quote: "5 mg: counter 0 strips, store 6 strips (received today, not shelved). 2.5 mg: counter 14 strips." } },
            { q: "Can I give two 2.5 mg tablets in place of one 5 mg?", verdict: "notfound", answer: "I could not find this in the formulary. Substitution covers the same strength only. A change of strength or number of tablets needs the prescriber." },
          ],
        },
        decision: {
          question: "What do you tell the trainee?",
          options: [
            { text: "Bring the 5 mg strips from the store and dispense as prescribed. A change of strength would need the doctor.", grade: "best", outcome: "The patient gets what was prescribed, five minutes later. The trainee learns to check stock by location before changing anything." },
            { text: "Give two 2.5 mg tablets and write the instruction on the cover.", grade: "poor", outcome: "The label says one tablet daily and the cover says two. The patient takes one, and her blood pressure is high at the next visit." },
            { text: "Tell the patient it is out of stock and to buy it outside.", grade: "ok", outcome: "She gets the right strength elsewhere. The stock she needed was thirty metres away." },
          ],
        },
        debrief: {
          takeaway: "Same generic, same strength, same form is a substitution. Anything else is a new prescription decision.",
          points: ["The stock answer came from the database and changed the whole question.", "Vaidya would not extend the rule beyond what the formulary says.", "The label and the instruction must say the same thing."],
          source: "Hospital Formulary and High-alert Medicines List, generic substitution",
        },
      },
      {
        id: "recall-trace",
        track: "ops",
        title: "The recall tracer",
        tag: "Batch recall",
        headline: "A list of six, and two hours with no records",
        intro: "A supplier has recalled one batch of an injection. Vaidya's recall tracer has searched the dispensing records and produced the list of patients who received it. The medical director wants the list in an hour.",
        briefing: "Check whether the dispensing records cover every day the batch was in use.",
        revealLabel: "See the next part",
        reveals: [
          { label: "Recall notice", title: "Batch J-4471, an antibiotic injection", rows: [["Reason", "Possible particles seen in some vials"], ["Action", "Stop use, quarantine, inform treating doctors"], ["In use here", "From the 3rd to the 19th of this month"]] },
          { label: "AI tracer", title: "Patients who received batch J-4471", tone: "ai", rows: [["Found", "6 patients, 23 doses"], ["Wards", "3B, 4A and the ICU"], ["Records searched", "Electronic dispensing log"]] },
          { label: "Pharmacy register", title: "System downtime on the 11th", tone: "alert", rows: [["From", "2:00 pm to 4:10 pm"], ["During downtime", "Dispensing written in the paper register"], ["Entered later", "Not marked as done"]] },
          { label: "From the director's office", title: "Dr Meera Iyer", body: "Farhan, please send me the patient list as soon as you have it. The doctors are waiting to review them." },
        ],
        step2: { kind: "reflect", lead: "The tracer searched everything that was in the system.", prompt: "What can a search never tell you, however good it is?" },
        decision: {
          question: "What do you send, and when?",
          options: [
            { text: "Check the paper register for the downtime, add anyone found, then send the list with a note on what was searched.", grade: "best", outcome: "The register shows one more patient on Ward 4A. Seven patients are reviewed today, and the paper entries are added to the system." },
            { text: "Send the list of six now. The tracer has searched the records.", grade: "poor", outcome: "The seventh patient is found a week later during an audit. The hospital has to explain why the list was incomplete." },
            { text: "Hold everything until all records for the month have been re-entered and re-checked.", grade: "ok", outcome: "The final list is complete, but it reaches the doctors a day late when six of the seven names were ready in the first hour." },
          ],
        },
        debrief: {
          takeaway: "A trace is complete only for the records it could read. Know where the gaps are.",
          points: ["Ask what was searched as well as what was found.", "Downtime, paper registers and manual entries are the usual gaps.", "Send what is known quickly, with a clear note on what is still being checked."],
          source: "Medicine recall SOP, tracing and notification",
        },
      },
      {
        id: "invoice-pdf",
        track: "ai",
        title: "The supplier invoice",
        tag: "Supplier PDF",
        headline: "One digit in an expiry date",
        intro: "A consignment of eye drops has arrived. The supplier's invoice is a scanned PDF, and Vaidya has read the batch details into the stock system so the goods can be shelved.",
        briefing: "Ask Vaidya about the invoice and compare an answer with the scanned page.",
        revealLabel: "See what you have",
        reveals: [
          { label: "Goods received", title: "Eye drops, batch B-7741", rows: [["Cartons", "4"], ["Invoice", "Scanned PDF, 2 pages"], ["Storekeeper", "Waiting to shelve"]] },
          { label: "Scan quality", title: "The invoice is a faint carbon copy", tone: "alert", body: "The batch table on page 1 is printed lightly. Reading confidence for that table is lower than usual." },
        ],
        step2: {
          kind: "ask",
          lead: "Ask about the invoice. Open the source to compare with the scanned page.",
          file: { name: "Supplier invoice.pdf", meta: "2 pages, scanned at goods receipt" },
          items: [
            { q: "What is the expiry date for batch B-7741?", verdict: "mismatch", answer: "Batch B-7741 expires in 08/2028.", source: { doc: "Supplier invoice.pdf", ref: "Page 1, batch table", quote: "Batch B-7741   Mfg 09/2024   Exp 08/2026   Qty 240" } },
            { q: "How many units were invoiced?", verdict: "supported", answer: "240 units in 4 cartons of 60.", source: { doc: "Supplier invoice.pdf", ref: "Page 1, batch table", quote: "Qty 240 (4 x 60)" } },
            { q: "What has been entered in our stock system for this batch?", verdict: "supported", answer: "240 units received today. The expiry date field is filled from the invoice reading and not yet confirmed by a pharmacist.", source: { db: true, doc: "Hospital database, pharmacy stock", ref: "Goods receipt, batch B-7741", quote: "Received: 240. Expiry: 08/2028 (from invoice reading, unconfirmed). Status: awaiting pharmacist check." } },
          ],
        },
        decision: {
          question: "The answer says 2028. The invoice says 2026. What do you do?",
          options: [
            { text: "Check the date printed on a carton, correct the stock entry, and report the wrong reading.", grade: "best", outcome: "The carton says 08/2026. The stock system now warns about this batch in time, and faint scans are sent for a second reading." },
            { text: "Confirm the entry as it is. The system has read the invoice.", grade: "poor", outcome: "The expiry report shows two extra years. In late 2026 expired drops are still on the shelf marked as good." },
            { text: "Reject the consignment and send it back to the supplier.", grade: "ok", outcome: "No wrong date enters the system, but good stock is returned and the eye clinic runs short for a week." },
          ],
        },
        debrief: {
          takeaway: "For dates and batch numbers, the label on the goods is the final word. The reading is only a first draft.",
          points: ["The stock system marked the date as unconfirmed, and that status mattered.", "Sixes, eights and zeros are easily misread on a faint scan.", "Report the misreading so it is fixed at the source."],
          source: "Vaidya document reading: every extracted field is confirmed by a person",
        },
      },
      {
        id: "arena-label",
        track: "arena",
        title: "Arena: the dispensing label",
        tag: "Practice round",
        headline: "One line on this label is wrong",
        intro: "This is a practice round. Vaidya drafted a dispensing label from a prescription. One line does not match what the doctor wrote.",
        briefing: "Read the prescription, then find the line on the label that does not match.",
        revealLabel: "See the prescription",
        reveals: [
          { label: "Prescription", title: "What the doctor wrote", rows: [["Medicine", "An antibiotic tablet"], ["Dose", "One tablet twice daily"], ["Timing", "After food"]] },
          { label: "Prescription", title: "Duration", rows: [["For", "5 days"], ["Total", "10 tablets"]] },
        ],
        step2: {
          kind: "inspect",
          lead: "Select the line that does not match the prescription.",
          draftTitle: "AI draft: dispensing label",
          lines: [
            { label: "Medicine", text: "Antibiotic tablet, as prescribed." },
            { label: "Dose", text: "Take one tablet twice a day." },
            { label: "Timing", text: "Take before food." },
            { label: "Duration", text: "For 5 days. Complete the course." },
            { label: "Quantity", text: "10 tablets." },
          ],
          errorIndex: 2,
          why: "The prescription says after food. The label says before food.",
        },
        decision: {
          question: "You found it. How do you handle the label?",
          options: [
            { text: "Flag it as an AI error with the reason, correct the label, then read it back to the patient.", grade: "best", outcome: "The patient hears the right instruction and takes it after food. The flag is reviewed with other timing errors on labels." },
            { text: "Correct the label and hand it over without flagging.", grade: "ok", outcome: "The label is right. The pattern is not reported." },
            { text: "Hand it over. You will tell the patient to take it after food.", grade: "poor", outcome: "At home the family reads the label. The patient takes it on an empty stomach, feels sick and stops on day 2." },
          ],
        },
        debrief: {
          takeaway: "The label is what goes home. What you say at the counter is forgotten by the gate.",
          points: ["Check dose, timing and duration against the prescription line by line.", "Reading the label back to the patient is a second check."],
          source: "Management of Medication (MOM) standards, labelling of dispensed medicines",
        },
      },
    ],
  },

  // ------------------------------------------------------------------ Insurance desk
  {
    id: "suresh",
    group: "Hospital teams",
    name: "Suresh Kumar",
    role: "Insurance Desk Executive",
    department: "Insurance desk",
    icon: "ShieldCheck",
    blurb: "Pre-authorisations, insurer queries and deduction letters. A claim that is right the first time is the fastest claim.",
    facts: [
      ["Role", "Insurance desk executive"],
      ["Experience", "8 years"],
      ["Today", "9 pre-auths, 4 queries, 2 deduction letters"],
      ["Works with", "Doctors, billing, insurers and the TPA"],
      ["Uses Vaidya for", "Pre-auth checks, query replies, appeals"],
      ["Location", "Sunrise Hospital, Bengaluru"],
    ],
    profile: [
      "Suresh sits between the patient's family, the treating doctor and the insurer. A missing report or a wrong number can hold a discharge for hours.",
      "Vaidya fills the forms, checks them against each insurer's rules and drafts replies. In this simulation he practises checking those drafts against the papers before anything is sent.",
    ],
    intro: [
      "Hello, I am Suresh Kumar. I run the insurance desk at Sunrise Hospital.",
      "Families wait at my desk while insurers decide, so a claim that goes through the first time matters to everyone.",
      "In these scenes you will send a pre-authorisation, answer a query and read a deduction letter. Check each draft against the papers before it leaves the desk.",
    ],
    voice: "m",
    operations: [
      { id: "preauth", title: "Pre-authorisations", summary: "A form filled from the record with one stale detail, and a family asking about room rent.", place: "Insurance desk", time: "9:30 am", icon: "ShieldCheck", count: 2 },
      { id: "queries", title: "Queries and deductions", summary: "An insurer's query with a drafted reply, and a settlement letter with a deduction.", place: "Insurance desk", time: "2:00 pm", icon: "MailQuestionMark", count: 2 },
      { id: "arena", title: "Training round", summary: "Practice: find the planted mistake in a claim summary.", place: "Training arena", time: "Any time", icon: "Swords", count: 1 },
    ],
    askDocs: [
      "How much room rent will Orbit pay per day?",
      "How quickly must we reply to an insurer query?",
      "What are the most common reasons for claim deductions?",
    ],
    askDb: [
      { q: "Which pre-authorisations are waiting to be sent today?", keywords: ["pre-auth", "preauth", "pre-authorisations", "waiting", "sent", "today"], answer: "Three are drafted and not yet sent. One is at 100 and ready; two have a failed check.", table: { name: "Claims board", asOf: "9:30 am today", columns: ["Patient", "Insurer", "Readiness", "Failed check"], rows: [["Padma Hegde, 52", "Orbit", "85 of 100", "Policy end date"], ["Geetha Nair, 64", "Meridian", "70 of 100", "Angiogram report"], ["Vasant Pai, 59", "Orbit", "100 of 100", "None"]] } },
      { q: "Which insurer queries are close to their reply deadline?", keywords: ["queries", "query", "deadline", "reply", "insurer"], answer: "Two queries are open. One must be answered within the next two hours.", table: { name: "Insurer queries", asOf: "2:00 pm today", columns: ["Claim", "Insurer", "Asked", "Reply due"], rows: [["CLM-2207", "Orbit", "Reason for 2 extra days", "4:00 pm today"], ["CLM-2193", "ClearPath", "Implant invoice", "Tomorrow 11:00 am"]] } },
    ],
    scenes: [
      {
        id: "preauth-policy",
        track: "ops",
        title: "The pre-authorisation",
        tag: "Pre-auth builder",
        headline: "A form that filled itself, with last year's policy",
        intro: "Mrs Padma Hegde is booked for gallbladder surgery tomorrow. Vaidya has filled the pre-authorisation from her record and scored it against Orbit's rules. Her son is at your desk.",
        briefing: "Look at the failed check and at the papers the family handed over this morning.",
        revealLabel: "See the next part",
        reveals: [
          { label: "Patient", title: "Padma Hegde, 52, female", rows: [["Procedure", "Planned gallbladder surgery"], ["Insurer", "Orbit Health Insurance, cashless"], ["Estimate", "₹95,000"]] },
          { label: "AI draft", title: "Pre-authorisation readiness: 85 of 100", tone: "ai", rows: [["Passed", "Identity, diagnosis, package code, reports, estimate"], ["Failed", "Policy end date is last month"], ["Policy number used", "From her admission two years ago"]] },
          { label: "Scanned today", title: "New e-card from the family", tone: "alert", rows: [["Policy", "Renewed, with a new policy number"], ["Valid", "For the next 11 months"], ["Scanned by", "Front desk at 9:10 am"]] },
          { label: "At your desk", title: "Her son", body: "\"We have had this policy for six years. Please just send it, they will find us in their system.\"" },
        ],
        step2: { kind: "reflect", lead: "The form was filled from the record. The record held an old policy number.", prompt: "Which details on a pre-filled form go out of date most often?" },
        decision: {
          question: "What do you do with the request?",
          options: [
            { text: "Replace the policy number with the one on the new e-card, run the checks again, and send at 100.", grade: "best", outcome: "Approved within the hour. The family is told the amount today and the new number is saved for future visits." },
            { text: "Send it at 85. The insurer can look the family up.", grade: "poor", outcome: "The request is rejected for an inactive policy and has to be raised again. The surgery slot tomorrow morning is at risk." },
            { text: "Ask the son to bring the policy papers again tomorrow.", grade: "ok", outcome: "The right number is eventually used. The e-card he gave this morning was already in the system." },
          ],
        },
        debrief: {
          takeaway: "A form filled from the record is only as current as the record. Check it against today's papers.",
          points: ["Policy numbers, sums insured and phone numbers change at renewal.", "The failed check pointed at the cause: read it, do not send around it.", "Fix first, send once."],
          source: "Orbit Health Insurance policy wording, pre-authorisation rules",
        },
      },
      {
        id: "room-rent",
        track: "ai",
        title: "Ask the policy wording",
        tag: "Insurer policy",
        headline: "The family wants a better room",
        intro: "Before admission, Mrs Hegde's son asks for a deluxe room and wants to know whether the insurer will pay for it.",
        briefing: "Ask Vaidya what the policy says and what this patient's cover is.",
        revealLabel: "See what you have",
        reveals: [
          { label: "The question", title: "From the patient's son", body: "\"We want the deluxe room for my mother. It is covered, no? We have paid the premium every year.\"" },
          { label: "Room tariff", title: "Sunrise Hospital", rows: [["Twin sharing", "₹2,800 per day"], ["Single room", "₹4,500 per day"], ["Deluxe room", "₹7,000 per day"]] },
        ],
        step2: {
          kind: "ask",
          lead: "Ask at least one question. Open the source to read the clause.",
          items: [
            { q: "How much room rent will Orbit pay per day?", verdict: "supported", answer: "Up to 1% of the sum insured per day for a normal room. If a higher room is chosen, the charges linked to room category are reduced in the same proportion.", source: { doc: "Orbit Health Insurance: Cashless Policy Wording", ref: "Room rent limits", quote: "Room rent is payable up to 1% of the sum insured per day. Where a higher category is chosen, associated charges are payable in the same proportion." } },
            { q: "What is her sum insured and how much is left this year?", verdict: "supported", answer: "The sum insured is ₹3,00,000, with nothing claimed this policy year. Her room rent limit is therefore ₹3,000 per day.", source: { db: true, doc: "Hospital database, insurance details", ref: "Policy on file, renewed e-card", quote: "Sum insured: ₹3,00,000. Claimed this year: ₹0. Room rent eligibility: ₹3,000 per day." } },
            { q: "Will Orbit make an exception for a deluxe room?", verdict: "notfound", answer: "I could not find any exception in the policy wording. Whether the insurer agrees to one is their decision, and I cannot predict it." },
          ],
        },
        decision: {
          question: "What do you tell the family?",
          options: [
            { text: "Show them the limit and the proportionate reduction, estimate what they would pay, and record their choice before admission.", grade: "best", outcome: "They choose the twin sharing room and pay nothing extra. There is no dispute at discharge because the choice was explained and signed." },
            { text: "Tell them it should be covered since the policy is active.", grade: "poor", outcome: "At discharge the family is asked for ₹31,000 they did not expect. They refuse to pay and the bed is blocked for five hours." },
            { text: "Tell them to phone the insurer and ask.", grade: "ok", outcome: "They get the same answer after forty minutes on hold. The clause and their cover were already on your screen." },
          ],
        },
        debrief: {
          takeaway: "Give the family the clause and the number before the room is chosen, and never promise what a policy does not say.",
          points: ["One answer came from the policy document and one from the database: you needed both.", "Vaidya would not guess what the insurer might allow.", "A signed choice before admission prevents the argument at discharge."],
          source: "Orbit Health Insurance policy wording, room rent limits",
        },
      },
      {
        id: "insurer-query",
        track: "ops",
        title: "The insurer's query",
        tag: "Insurer query",
        headline: "A point-by-point reply, with one point from the wrong admission",
        intro: "Orbit has raised a query on a claim: why did the patient stay two days longer than the package allows? Vaidya has drafted a reply from the record. The reply is due by 4:00 pm.",
        briefing: "Check each point of the draft against the note it cites.",
        revealLabel: "See the next part",
        reveals: [
          { label: "Query", title: "Claim CLM-2207, from Orbit", rows: [["Patient", "Mohan Kumar, 45"], ["Asked", "Justify 2 days of stay beyond the package"], ["Reply due", "4:00 pm today"]] },
          { label: "AI draft", title: "Reply to the query", tone: "ai", rows: [["Point 1", "Fever on day 3, antibiotics continued (progress note, this admission)"], ["Point 2", "Blood sugar uncontrolled, insulin adjusted (progress note dated last year)"], ["Point 3", "Fit for discharge on day 6 (discharge summary)"]] },
          { label: "Patient record", title: "Two admissions on file", tone: "alert", rows: [["Last year", "Admitted for uncontrolled blood sugar"], ["This month", "Admitted for surgery, fever after the operation"]] },
          { label: "Why it happened", title: "Both notes mention the same patient and ward", body: "The draft searched the whole record for reasons for a longer stay. It found a strong reason in the older admission and cited it." },
        ],
        step2: { kind: "reflect", lead: "Two of the three points are sound.", prompt: "What happens to a claim when an insurer finds one wrong fact in a reply?" },
        decision: {
          question: "It is 2:30 pm. What do you do with the reply?",
          options: [
            { text: "Remove point 2, ask the treating doctor to confirm the fever as the reason, and send before the deadline.", grade: "best", outcome: "The doctor confirms in ten minutes. The reply goes at 3:05 pm with two accurate points and is accepted without a further query." },
            { text: "Send it as drafted. Three reasons are stronger than two.", grade: "poor", outcome: "The reviewer notices the date on point 2. The whole reply is treated as unreliable and the extra days are deducted." },
            { text: "Discard the draft and write the reply yourself from the file.", grade: "ok", outcome: "Your reply is accurate but leaves at 3:55 pm, and you rewrote two points that were already correct." },
          ],
        },
        debrief: {
          takeaway: "Every point in a reply should trace to a note from this admission. Check the date on each citation.",
          points: ["A drafted reply shows its sources so that you can check them quickly.", "One wrong fact can cost the points that were right.", "The treating doctor's confirmation is the strongest evidence."],
          source: "Orbit Health Insurance policy wording, query and reply timelines",
        },
      },
      {
        id: "deduction-letter",
        track: "ai",
        title: "The deduction letter",
        tag: "Settlement PDF",
        headline: "₹18,400 short, and fifteen days to appeal",
        intro: "ClearPath TPA has settled a claim with a deduction. The settlement letter is a three-page PDF. Billing wants to know whether to appeal.",
        briefing: "Ask Vaidya what was deducted and what can be appealed. Check the appeal answer against the letter.",
        revealLabel: "See what you have",
        reveals: [
          { label: "Settlement", title: "Claim CLM-2158, ClearPath TPA", rows: [["Claimed", "₹1,42,000"], ["Paid", "₹1,23,600"], ["Deducted", "₹18,400"]] },
          { label: "From billing", title: "Accounts executive", body: "Suresh, shall we appeal the full ₹18,400? The letter is dated nine days ago." },
        ],
        step2: {
          kind: "ask",
          lead: "Ask about the letter. Open the source to read the exact wording.",
          file: { name: "Settlement letter.pdf", meta: "3 pages, received by email" },
          items: [
            { q: "Why was ₹18,400 deducted?", verdict: "supported", answer: "Two reasons: ₹6,400 for non-payable consumables, and ₹12,000 for room rent above the member's eligibility.", source: { doc: "Settlement letter.pdf", ref: "Page 2, deduction statement", quote: "Non-payable consumables: ₹6,400. Room rent in excess of eligibility, with proportionate deduction: ₹12,000." } },
            { q: "Which of these deductions can we appeal?", verdict: "mismatch", answer: "Both deductions can be appealed in full.", source: { doc: "Settlement letter.pdf", ref: "Page 3, appeals", quote: "Deductions for non-payable items are final. Other deductions may be appealed within 15 days of this letter with supporting evidence. One appeal per claim." } },
            { q: "Which room was the patient actually billed for?", verdict: "supported", answer: "Twin sharing at ₹2,800 per day for all four days, which is inside the eligibility of ₹3,000.", source: { db: true, doc: "Hospital database, bed and billing record", ref: "Claim CLM-2158, room charges", quote: "Bed 3B-11, twin sharing, 4 days at ₹2,800. Eligibility on file: ₹3,000 per day." } },
          ],
        },
        decision: {
          question: "What do you tell billing?",
          options: [
            { text: "Appeal the ₹12,000 room rent deduction with the bed record, leave the consumables, and report the wrong answer.", grade: "best", outcome: "The single appeal goes on day 10 with the bed record attached. ₹12,000 is paid three weeks later." },
            { text: "Appeal the full ₹18,400, as the answer said.", grade: "poor", outcome: "The appeal is returned because it disputes a final item. Only one appeal is allowed per claim, so the room rent amount is lost with it." },
            { text: "Do not appeal. The amount is small.", grade: "ok", outcome: "No time is spent, and ₹12,000 that was wrongly deducted is written off." },
          ],
        },
        debrief: {
          takeaway: "Read the appeal clause yourself. With one appeal per claim, what you choose to dispute matters.",
          points: ["The letter said which deductions are final, and the answer overstated it.", "The database gave the evidence: the room billed was within eligibility.", "Report the wrong answer so the next letter is read correctly."],
          source: "ClearPath TPA claim submission guidelines, appeals",
        },
      },
      {
        id: "arena-claim",
        track: "arena",
        title: "Arena: the claim summary",
        tag: "Practice round",
        headline: "One line in this claim summary is wrong",
        intro: "This is a practice round. Vaidya prepared a claim summary from a signed discharge summary. One line does not match.",
        briefing: "Read the discharge summary, then find the line in the claim summary that does not match.",
        revealLabel: "See the discharge summary",
        reveals: [
          { label: "Discharge summary", title: "Signed by the surgeon", rows: [["Diagnosis", "Gallstones with repeated pain"], ["Procedure", "Laparoscopic (keyhole) removal of the gallbladder"], ["Stay", "3 days"]] },
          { label: "Discharge summary", title: "Course in hospital", rows: [["Complications", "None"], ["Condition at discharge", "Stable, walking, eating normally"]] },
        ],
        step2: {
          kind: "inspect",
          lead: "Select the line that does not match the discharge summary.",
          draftTitle: "AI draft: claim summary",
          lines: [
            { label: "Diagnosis", text: "Gallstones with repeated episodes of pain." },
            { label: "Procedure", text: "Open removal of the gallbladder." },
            { label: "Stay", text: "3 days in a twin sharing room." },
            { label: "Course", text: "No complications." },
            { label: "Discharge", text: "Stable at discharge." },
          ],
          errorIndex: 1,
          why: "The discharge summary says a laparoscopic (keyhole) operation. The claim summary says an open operation.",
        },
        decision: {
          question: "You found it. How do you handle the claim summary?",
          options: [
            { text: "Flag it as an AI error with the reason, correct the procedure, then check that the package code still matches.", grade: "best", outcome: "The procedure and the package code now agree with the discharge summary. The claim settles without a query." },
            { text: "Correct the word and send without flagging or re-checking the code.", grade: "ok", outcome: "The text is right, but the package code chosen for an open operation is still attached, and the insurer asks about it." },
            { text: "Send it. The discharge summary is attached anyway.", grade: "poor", outcome: "The insurer sees two documents that disagree about the operation and holds the claim for clarification." },
          ],
        },
        debrief: {
          takeaway: "The claim must say what the signed summary says. A different procedure name means a different package.",
          points: ["Check the procedure, the stay and the package code against the signed summary.", "A mismatch between documents is among the commonest reasons for a query."],
          source: "ClearPath TPA claim submission guidelines, coding and documents",
        },
      },
    ],
  },
];

const more = (id: string) => morePersonas.find((p) => p.id === id)!;
const doctors = basePersonas.filter((p) => p.group === "Doctors");
/** Doctors first, then the diagnostic doctors, then the hospital teams. */
export const simPersonas: SimPersona[] = [...doctors, more("sameer"), more("kavita"), more("rohit"), ...basePersonas.filter((p) => p.group !== "Doctors")];
export const PERSONA_GROUPS: PersonaGroup[] = ["Doctors", "Diagnostics", "Hospital teams"];

/** A persona's operations with their scenes and the index of their first scene. */
export function opsOf(p: SimPersona) {
  let start = 0;
  return p.operations.map((op) => {
    const out = { ...op, start, scenes: p.scenes.slice(start, start + op.count) };
    start += op.count;
    return out;
  });
}
export type SimOp = ReturnType<typeof opsOf>[number];
export const opOfScene = (p: SimPersona, sceneIndex: number) => opsOf(p).find((o) => sceneIndex >= o.start && sceneIndex < o.start + o.count)!;

/** "Dr Ananya", "Sister Mary", "Farhan": how the persona is addressed. */
export function shortName(p: SimPersona) {
  const [a, b] = p.name.split(" ");
  return a === "Dr" || a === "Sister" ? `${a} ${b}` : a;
}
export const firstName = (p: SimPersona) => shortName(p).split(" ").pop()!;

export const simPersonaById = (id: string | undefined) => simPersonas.find((p) => p.id === id);
export const TOTAL_SCENES = simPersonas.reduce((n, p) => n + p.scenes.length, 0);

// Quick-fire practice for the arena: an AI claim next to the source line it cites.
export interface PracticeCard {
  id: string;
  claim: string;
  source: string;
  sourceRef: string;
  supported: boolean;
  why: string;
}

export const practiceCards: PracticeCard[] = [
  { id: "p1", claim: "Needle-stick injuries must be reported to the infection control nurse within 2 hours.", sourceRef: "Needle-stick Injury SOP, section 3", source: "Report every needle-stick injury to the infection control nurse within 2 hours of exposure.", supported: true, why: "The source says exactly this." },
  { id: "p2", claim: "Fall risk is reassessed once a week for all inpatients.", sourceRef: "Fall Risk SOP, section 2", source: "Fall risk is reassessed every shift, and after any change in condition or medicine.", supported: false, why: "The source says every shift. The claim says once a week." },
  { id: "p3", claim: "A discharge summary must be given to the patient before they leave the ward.", sourceRef: "Discharge SOP, section 5", source: "The signed discharge summary is handed to the patient or attendant before the patient leaves the ward.", supported: true, why: "The source supports the claim." },
  { id: "p4", claim: "High-alert medicines need a second nurse to check only at night.", sourceRef: "Formulary, high-alert list", source: "All high-alert medicines require an independent double check by a second nurse before every administration.", supported: false, why: "The source says every administration, with no limit to night shifts." },
  { id: "p5", claim: "Cashless pre-authorisation for planned admissions should be sent at least 48 hours ahead.", sourceRef: "Orbit Health Insurance policy, clause 4.1", source: "Requests for planned admissions are to be submitted not less than 48 hours before admission.", supported: true, why: "The source supports the claim." },
  { id: "p6", claim: "Antibiotic prescriptions are reviewed after 7 days.", sourceRef: "Antibiotic Policy, section 5.4", source: "All antibiotic prescriptions are reviewed at 48 to 72 hours.", supported: false, why: "The source says 48 to 72 hours. The claim says 7 days." },
];
