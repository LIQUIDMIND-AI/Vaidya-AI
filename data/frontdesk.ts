import { minsAgo } from "@/lib/format";

// Seed data for the Front desk workspace (FD-01 … FD-04). All people, numbers and messages are invented.

/* ----------------------------------------------------------------------------------------- */
/* Doctors on today's OPD calendar                                                            */
/* ----------------------------------------------------------------------------------------- */

export interface DeskDoctor {
  id: string;
  name: string;
  department: string;
  room: string;
}

export const deskDoctors: DeskDoctor[] = [
  { id: "ananya", name: "Dr Ananya Rao", department: "General Medicine", room: "OPD 1" },
  { id: "arjun", name: "Dr Arjun Menon", department: "Cardiology", room: "OPD 2" },
  { id: "kavya", name: "Dr Kavya Reddy", department: "Pulmonology", room: "OPD 3" },
  { id: "sanjay", name: "Dr Sanjay Gupta", department: "Nephrology", room: "OPD 4" },
  { id: "fatima", name: "Dr Fatima Sheikh", department: "Gastroenterology", room: "OPD 5" },
  { id: "vikram", name: "Dr Vikram Shetty", department: "Orthopaedics", room: "OPD 6" },
];

/** Rooms for doctors who see patients today but are not on the six-column calendar. */
export const otherRooms: Record<string, string> = { "Dr Rohan Joshi": "OPD 7", "Dr Lakshmi Narayan": "OPD 8" };

/* ----------------------------------------------------------------------------------------- */
/* FD-01: queue board                                                                         */
/* ----------------------------------------------------------------------------------------- */

export type QueueStatus = "waiting" | "with" | "done";

export interface QueueSeed {
  patientId: string;
  token: number;
  status: QueueStatus;
  /** ISO time the patient entered the current status. */
  since: string;
  /** How they got here. */
  via: "Appointment" | "Walk-in";
}

const q = (n: number, status: QueueStatus, mins: number, via: QueueSeed["via"] = "Appointment"): QueueSeed => ({
  patientId: `P${String(n).padStart(3, "0")}`,
  token: n - 18,
  status,
  since: minsAgo(mins),
  via,
});

export const queueSeed: QueueSeed[] = [
  q(19, "with", 9),
  q(20, "done", 96),
  q(21, "done", 78),
  q(22, "done", 61),
  q(23, "done", 44),
  q(24, "done", 23),
  q(25, "waiting", 38),
  q(26, "waiting", 31, "Walk-in"),
  q(27, "waiting", 24, "Walk-in"),
  q(28, "waiting", 17, "Walk-in"),
  q(29, "waiting", 11, "Walk-in"),
  q(30, "waiting", 4),
  q(31, "with", 14),
  q(32, "waiting", 21),
  q(33, "done", 35),
  q(34, "with", 6),
  q(35, "waiting", 27),
  q(36, "done", 52),
  q(37, "with", 11),
  q(38, "waiting", 13, "Walk-in"),
  q(39, "with", 18, "Walk-in"),
  q(40, "waiting", 8),
];

/** Illustrative numbers for the AI inbox tiles. */
export const inboxStats = {
  messagesToday: 86,
  handledByAi: 68,
  bookedByAi: 14,
  medianReplySeconds: 12,
  handledTrend: [52, 58, 61, 57, 66, 71, 68],
};

/* ----------------------------------------------------------------------------------------- */
/* FD-02: patient message inbox                                                               */
/* ----------------------------------------------------------------------------------------- */

export type ThreadTag = "urgent" | "needs-staff" | "ai" | "booked";

export interface ChatMessage {
  id: string;
  from: "patient" | "agent" | "staff" | "system";
  text: string;
  /** English meaning, when the text is in Kannada. */
  en?: string;
  lang?: "kn";
  at: string;
  /** The hospital's pre-approved emergency message (the agent sends nothing else on urgent threads). */
  preApproved?: boolean;
}

export interface Thread {
  id: string;
  /** Who is writing. */
  name: string;
  /** Relation line, e.g. "Son of Fatima Begum". */
  relation?: string;
  phone: string;
  patientId?: string;
  tag: ThreadTag;
  topic: string;
  /** Why the agent passed this to staff. */
  reason?: string;
  lang: "en" | "kn";
  messages: ChatMessage[];
  /** Prepared suggested reply (data/drafts/frontdesk.ts). */
  draftId?: string;
  /** A slot the patient asked for, which staff confirm with "Book slot". */
  booking?: { doctorId: string; time: string; patientName: string; reason: string };
}

let seq = 0;
const msg = (from: ChatMessage["from"], mins: number, text: string, extra: Partial<ChatMessage> = {}): ChatMessage => ({ id: `m${++seq}`, from, text, at: minsAgo(mins), ...extra });
const kn = (from: ChatMessage["from"], mins: number, text: string, en: string): ChatMessage => msg(from, mins, text, { en, lang: "kn" });

export const EMERGENCY_LINE = "080-5550-0108";

export const EMERGENCY_MESSAGE = `This may need urgent medical attention. Please call our 24×7 emergency line ${EMERGENCY_LINE} now, or come straight to the Emergency department (Gate 2). If you cannot travel, call 108 for an ambulance. A member of our staff will phone you in the next few minutes.`;

export const threads: Thread[] = [
  {
    id: "th-urgent",
    name: "Shivakumar B",
    relation: "Not yet registered",
    phone: "+91 98440 2XX61",
    tag: "urgent",
    topic: "Chest pain",
    reason: "Urgent words detected: “chest pain”, “sweating”",
    lang: "en",
    messages: [
      msg("patient", 4, "Hello, my father is 67. He has chest pain since morning and he is sweating a lot. Which tablet can I give him at home?"),
      msg("agent", 4, EMERGENCY_MESSAGE, { preApproved: true }),
      msg("system", 4, "Tagged Urgent and moved to the top for staff. The agent has stopped replying on this thread."),
      msg("patient", 3, "Ok. We are 15 minutes away. Please tell the doctor."),
    ],
  },
  {
    id: "th-booking",
    name: "Naveen Kulkarni",
    relation: "New patient",
    phone: "+91 99720 5XX83",
    tag: "needs-staff",
    topic: "Appointment request",
    reason: "First booking for a new patient: staff confirm the slot",
    lang: "en",
    booking: { doctorId: "kavya", time: "17:30", patientName: "Naveen Kulkarni", reason: "Cough for 2 weeks: first visit" },
    messages: [
      msg("patient", 19, "Hi, I need to see a chest specialist. I have had a cough for 2 weeks. Any slot this evening?"),
      msg("agent", 19, "Hello Naveen. Dr Kavya Reddy (Pulmonology) has free slots today at 4:30 pm and 5:30 pm. Which one suits you?"),
      msg("patient", 17, "5:30 pm please"),
      msg("agent", 17, "Thank you. As this is your first visit, our front desk will confirm the 5:30 pm slot with you in a few minutes. Please keep a photo ID ready for registration."),
    ],
  },
  {
    id: "th-wheelchair",
    name: "Kavana",
    relation: "Daughter of Sarala Devi",
    phone: "+91 97410 8XX26",
    patientId: "P027",
    tag: "needs-staff",
    topic: "Wheelchair at the gate",
    reason: "Special request: needs a person to arrange it",
    lang: "kn",
    draftId: "fd-reply-wheelchair",
    messages: [
      kn("patient", 26, "ನಾಳೆ ಬೆಳಿಗ್ಗೆ ನನ್ನ ತಾಯಿಯನ್ನು ಫಿಸಿಯೋಥೆರಪಿಗೆ ಕರೆದುಕೊಂಡು ಬರುತ್ತೇನೆ. ಅವರಿಗೆ ನಡೆಯಲು ಕಷ್ಟ. ಗೇಟ್ ಬಳಿ ವೀಲ್‌ಚೇರ್ ಮತ್ತು ಸಹಾಯಕರು ಸಿಗುತ್ತಾರೆಯೇ?", "I am bringing my mother for physiotherapy tomorrow morning. She finds it hard to walk. Can we get a wheelchair and a helper at the gate?"),
      kn("agent", 26, "ನಿಮ್ಮ ಮನವಿಯನ್ನು ಮುಂಭಾಗದ ಡೆಸ್ಕ್ ಸಿಬ್ಬಂದಿಗೆ ಕಳುಹಿಸಿದ್ದೇನೆ. ಅವರು ಸ್ವಲ್ಪ ಸಮಯದಲ್ಲಿ ಉತ್ತರಿಸುತ್ತಾರೆ.", "I have sent your request to the front desk staff. They will reply shortly."),
    ],
  },
  {
    id: "th-clinical",
    name: "Vidya Prabhu",
    phone: "+91 98860 7XX15",
    patientId: "P036",
    tag: "needs-staff",
    topic: "Question about a medicine",
    reason: "Clinical question: the agent does not give medical advice",
    lang: "en",
    draftId: "fd-reply-clinical",
    messages: [
      msg("patient", 33, "My colonoscopy is on Thursday. Should I stop my BP tablet the day before?"),
      msg("agent", 33, "Thank you for asking, Vidya. I am not able to advise on medicines. I have passed your question to Dr Fatima Sheikh's team and a staff member will reply here."),
    ],
  },
  {
    id: "th-bill",
    name: "Imran",
    relation: "Son of Fatima Begum",
    phone: "+91 97400 6XX31",
    patientId: "P003",
    tag: "needs-staff",
    topic: "Bill and discharge time",
    reason: "Billing question: amounts are shared only by staff",
    lang: "en",
    draftId: "fd-reply-bill",
    messages: [
      msg("patient", 47, "Doctor said my mother may go home today. Do we have to pay anything? She has the PM-JAY card."),
      msg("agent", 47, "Hello Imran. I cannot share billing details on chat. I have asked the front desk to check with the care coordinator and reply to you here."),
    ],
  },
  {
    id: "th-timings",
    name: "Prakash Naik",
    phone: "+91 96320 1XX74",
    patientId: "P026",
    tag: "ai",
    topic: "Doctor timings",
    lang: "kn",
    messages: [
      kn("patient", 148, "ನಮಸ್ಕಾರ, ಡಾ. ಅನನ್ಯಾ ರಾವ್ ಅವರು ಇಂದು ಎಷ್ಟು ಗಂಟೆಗೆ ಸಿಗುತ್ತಾರೆ?", "Hello, at what time is Dr Ananya Rao available today?"),
      kn("agent", 148, "ನಮಸ್ಕಾರ. ಡಾ. ಅನನ್ಯಾ ರಾವ್ ಅವರ ಒಪಿಡಿ ಸಮಯ: ಬೆಳಿಗ್ಗೆ 9 ರಿಂದ ಮಧ್ಯಾಹ್ನ 1 ಮತ್ತು ಸಂಜೆ 4 ರಿಂದ 7 (ಸೋಮವಾರದಿಂದ ಶನಿವಾರ). ಇಂದು ಬೆಳಿಗ್ಗೆ 11:30ಕ್ಕೆ ಸಮಯ ಖಾಲಿ ಇದೆ. ಬುಕ್ ಮಾಡಲೇ?", "Hello. Dr Ananya Rao's OPD hours are 9 am to 1 pm and 4 pm to 7 pm (Monday to Saturday). A slot is free today at 11:30 am. Shall I book it?"),
      kn("patient", 146, "ಬೇಡ, ನಾನು ನೇರವಾಗಿ ಬರುತ್ತೇನೆ. ಧನ್ಯವಾದ.", "No need, I will come directly. Thank you."),
      kn("agent", 146, "ಸರಿ. ಬಂದಾಗ ಮುಂಭಾಗದ ಡೆಸ್ಕ್‌ನಲ್ಲಿ ಟೋಕನ್ ಪಡೆಯಿರಿ. ಧನ್ಯವಾದಗಳು.", "All right. Please take a token at the front desk when you arrive. Thank you."),
    ],
  },
  {
    id: "th-booked-ai",
    name: "Deepika Rao",
    phone: "+91 99860 3XX40",
    patientId: "P034",
    tag: "booked",
    topic: "Asthma review booked",
    lang: "en",
    messages: [
      msg("patient", 60 * 19, "I want to book my asthma review with Dr Kavya Reddy tomorrow morning."),
      msg("agent", 60 * 19, "Hello Deepika. Dr Kavya Reddy has 10:00 am and 10:30 am free tomorrow. Which would you like?"),
      msg("patient", 60 * 19 - 2, "10:30"),
      msg("agent", 60 * 19 - 2, "Booked: Dr Kavya Reddy, Pulmonology, tomorrow at 10:30 am, OPD 3. Please bring your inhaler and come 10 minutes early. Reply CHANGE to reschedule."),
      msg("agent", 185, "Reminder: your appointment with Dr Kavya Reddy is today at 10:30 am, OPD 3."),
      msg("patient", 181, "Coming, thanks"),
    ],
  },
  {
    id: "th-fees",
    name: "Harish Bhat",
    phone: "+91 98800 9XX52",
    patientId: "P028",
    tag: "ai",
    topic: "Consultation fees",
    lang: "en",
    messages: [
      msg("patient", 112, "What is the consultation fee for general medicine? Can I pay by UPI?"),
      msg("agent", 112, "Hello Harish. The General Medicine consultation fee is ₹600 for a first visit and ₹400 for a review. A review within 7 days of the first visit is free. You can pay by UPI, card or cash at the front desk."),
      msg("patient", 111, "Great, thank you"),
    ],
  },
  {
    id: "th-report",
    name: "Zainab Khan",
    phone: "+91 97390 4XX08",
    patientId: "P029",
    tag: "ai",
    topic: "Report ready?",
    lang: "en",
    messages: [
      msg("patient", 95, "Is my blood report ready? I gave the sample yesterday."),
      msg("agent", 95, "Hello Zainab. Yes, your report from yesterday's sample is ready. You can collect it at the lab counter (ground floor) until 8 pm, or open it from the secure link we sent by SMS. Your doctor will explain the results at your visit."),
      msg("patient", 93, "Ok I will collect today"),
    ],
  },
  {
    id: "th-directions",
    name: "Hanumanthappa",
    phone: "+91 94480 6XX19",
    patientId: "P035",
    tag: "ai",
    topic: "Directions and parking",
    lang: "kn",
    messages: [
      kn("patient", 205, "ಆಸ್ಪತ್ರೆಗೆ ಬಸ್‌ನಲ್ಲಿ ಹೇಗೆ ಬರಬೇಕು? ಪಾರ್ಕಿಂಗ್ ಇದೆಯೇ?", "How do I come to the hospital by bus? Is there parking?"),
      kn("agent", 205, "ಸನ್‌ರೈಸ್ ಮಲ್ಟಿಸ್ಪೆಷಾಲಿಟಿ ಆಸ್ಪತ್ರೆ ಮುಖ್ಯ ರಸ್ತೆಯ ಬಸ್ ನಿಲ್ದಾಣದಿಂದ 200 ಮೀಟರ್ ದೂರದಲ್ಲಿದೆ. ಒಪಿಡಿ ಪ್ರವೇಶ ಗೇಟ್ 1ರಲ್ಲಿ. ನೆಲಮಾಳಿಗೆಯಲ್ಲಿ ಪಾರ್ಕಿಂಗ್ ಇದೆ. ಸ್ಥಳದ ಲಿಂಕ್ ಕಳುಹಿಸಿದ್ದೇನೆ.", "Sunrise Multispeciality Hospital is 200 metres from the main road bus stop. The OPD entrance is at Gate 1. Parking is in the basement. I have sent the location link."),
      kn("patient", 203, "ಧನ್ಯವಾದಗಳು", "Thank you"),
    ],
  },
  {
    id: "th-reschedule",
    name: "Krishnamurthy R",
    phone: "+91 98451 7XX33",
    patientId: "P030",
    tag: "booked",
    topic: "Rescheduled by the agent",
    lang: "en",
    messages: [
      msg("agent", 60 * 20, "Reminder: your physician fitness visit with Dr Ananya Rao is tomorrow at 4:30 pm. Reply CHANGE to reschedule."),
      msg("patient", 60 * 20 - 6, "CHANGE. Morning is better for me."),
      msg("agent", 60 * 20 - 6, "Dr Ananya Rao has 12:30 pm free tomorrow morning. Shall I move your visit to 12:30 pm?"),
      msg("patient", 60 * 20 - 5, "Yes"),
      msg("agent", 60 * 20 - 5, "Done. Your visit is now tomorrow at 12:30 pm, OPD 1. The 4:30 pm slot has been released."),
    ],
  },
  {
    id: "th-reminder",
    name: "Mallika Shenoy",
    phone: "+91 98440 1XX97",
    patientId: "P040",
    tag: "ai",
    topic: "Reminder confirmed",
    lang: "en",
    messages: [
      msg("agent", 170, "Reminder: your 6-week review with Dr Vikram Shetty is today at 11:30 am, OPD 6. Please bring your discharge summary and X-rays. Reply 1 to confirm or CHANGE to reschedule."),
      msg("patient", 162, "1"),
      msg("agent", 162, "Thank you, Mallika. Your visit is confirmed. See you at 11:30 am."),
    ],
  },
];

/* ----------------------------------------------------------------------------------------- */
/* FD-03: appointment calendar                                                                */
/* ----------------------------------------------------------------------------------------- */

export interface Appointment {
  doctorId: string;
  /** 24-hour "HH:MM". */
  time: string;
  patientId?: string;
  name: string;
  reason?: string;
  state: "booked" | "reminder";
  bookedBy: "AI agent" | "Front desk" | "From chat";
}

export const slotTimes = {
  morning: ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30"],
  evening: ["16:00", "16:30", "17:00", "17:30", "18:00", "18:30"],
};

type A = [doctorId: string, time: string, who: string, state: Appointment["state"], by?: Appointment["bookedBy"], reason?: string];

const seedAppts: A[] = [
  ["ananya", "09:00", "P020", "reminder", "Front desk"],
  ["ananya", "09:30", "P021", "reminder", "AI agent"],
  ["ananya", "10:00", "P022", "reminder", "AI agent"],
  ["ananya", "10:30", "P019", "reminder", "Front desk"],
  ["ananya", "11:00", "P023", "booked", "AI agent"],
  ["ananya", "12:00", "P024", "booked", "Front desk"],
  ["ananya", "12:30", "P030", "reminder", "AI agent"],
  ["ananya", "16:00", "Sowmya Rao", "booked", "AI agent", "Fever for 3 days"],
  ["ananya", "17:00", "Girish Pai", "booked", "AI agent", "Diabetes review"],
  ["ananya", "18:00", "Latha Shetty", "reminder", "Front desk", "Thyroid follow-up"],
  ["arjun", "09:30", "P031", "reminder", "AI agent"],
  ["arjun", "10:30", "P032", "reminder", "Front desk"],
  ["arjun", "12:00", "Anand Kulkarni", "booked", "AI agent", "Palpitations: first visit"],
  ["arjun", "16:30", "Farida Banu", "booked", "Front desk", "Echo report review"],
  ["arjun", "17:30", "Mahesh Gowda", "reminder", "AI agent", "BP review"],
  ["kavya", "10:00", "P033", "reminder", "Front desk"],
  ["kavya", "10:30", "P034", "reminder", "AI agent"],
  ["kavya", "11:30", "Usha Kiran", "booked", "AI agent", "Allergy review"],
  ["kavya", "16:00", "Vinod Hegde", "booked", "AI agent", "Sleep study report"],
  ["kavya", "17:00", "Rukmini Bai", "reminder", "Front desk", "COPD review"],
  ["sanjay", "09:00", "P035", "reminder", "AI agent"],
  ["sanjay", "10:00", "Stephen Lobo", "booked", "Front desk", "Kidney stone follow-up"],
  ["sanjay", "12:00", "Naseem Ahmed", "booked", "AI agent", "Creatinine review"],
  ["sanjay", "16:00", "Pooja Shenoy", "reminder", "AI agent", "Recurrent UTI"],
  ["fatima", "09:30", "P036", "reminder", "AI agent"],
  ["fatima", "10:30", "P037", "booked", "Front desk"],
  ["fatima", "11:30", "Ganesh Prasad", "booked", "AI agent", "Acid reflux"],
  ["fatima", "16:30", "Revathi Nair", "booked", "AI agent", "Gallstone opinion"],
  ["fatima", "18:00", "Syed Irfan", "reminder", "Front desk", "Hepatitis B review"],
  ["vikram", "09:00", "Bharathi Amma", "reminder", "Front desk", "Hip pain"],
  ["vikram", "10:00", "Rajesh Poojary", "booked", "AI agent", "Shoulder injury"],
  ["vikram", "11:30", "P040", "reminder", "AI agent"],
  ["vikram", "17:00", "Shwetha Bhandary", "booked", "AI agent", "Ankle sprain review"],
  ["vikram", "18:30", "Lokesh Achar", "booked", "Front desk", "Back pain"],
];

export const appointmentSeed: Appointment[] = seedAppts.map(([doctorId, time, who, state, bookedBy = "Front desk", reason]) =>
  /^P\d{3}$/.test(who) ? { doctorId, time, patientId: who, name: "", reason, state, bookedBy } : { doctorId, time, name: who, reason, state, bookedBy },
);

/* ----------------------------------------------------------------------------------------- */
/* FD-04: registration by document scan                                                       */
/* ----------------------------------------------------------------------------------------- */

export type SampleDocKind = "id" | "insurance" | "lab";

export interface SampleDoc {
  /** Image id passed to ai.extract(). */
  id: string;
  kind: SampleDocKind;
  title: string;
  /** What is printed on the mock document. */
  print: Record<string, string>;
  /** Printed lab rows (lab reports only). */
  rows?: { test: string; value: string; unit: string; range: string; flag?: "H" | "L" }[];
  /** A handwritten line on the document (read with lower confidence). */
  handwritten?: string;
}

export interface SampleSet {
  id: string;
  label: string;
  hint: string;
  docs: SampleDoc[];
}

export const sampleSets: SampleSet[] = [
  {
    id: "new",
    label: "New patient",
    hint: "Three documents brought by a first-time patient",
    docs: [
      {
        id: "id-new",
        kind: "id",
        title: "Photo ID card",
        print: { Name: "Nandini Deshpande", "Date of birth": "22-08-1988", Sex: "Female", "ID number": "XXXX XXXX 4821", Mobile: "98802 6XX45", Address: "No. 14, 3rd Cross, Jayanagar 4th Block, Bengaluru 560011" },
      },
      {
        id: "ins-new",
        kind: "insurance",
        title: "Insurance e-card",
        print: { Insurer: "Meridian General Insurance", Member: "Nandini Deshpande", "Policy no.": "MGI/HL/9204418", "Member ID": "MG-55-218834-01", "Valid till": "31-03-2027", "Sum insured": "₹5,00,000", TPA: "ClearPath TPA" },
      },
      {
        id: "lab-new",
        kind: "lab",
        title: "Old lab report",
        print: { Lab: "Northgate Diagnostics", Patient: "Mrs Nandini Deshpande", "Collected on": "14-10-2026", "Referred by": "Dr S. Kamath" },
        rows: [
          { test: "TSH", value: "6.8", unit: "mIU/L", range: "0.4 – 4.0", flag: "H" },
          { test: "Haemoglobin", value: "11.2", unit: "g/dL", range: "12.0 – 15.0", flag: "L" },
          { test: "Vitamin D (25-OH)", value: "18", unit: "ng/mL", range: "30 – 100", flag: "L" },
        ],
        handwritten: "K/c/o hypothyroid. Thyroxine 50 mcg OD",
      },
    ],
  },
  {
    id: "dup",
    label: "Possible duplicate",
    hint: "A returning patient whose name is spelt slightly differently",
    docs: [
      {
        id: "id-dup",
        kind: "id",
        title: "Photo ID card",
        print: { Name: "Ravi Shankar K", "Date of birth": "14-03-1975", Sex: "Male", "ID number": "XXXX XXXX 7306", Mobile: "98860 4XX27", Address: "22, Temple Street, Malleshwaram, Bengaluru 560003" },
      },
      {
        id: "lab-dup",
        kind: "lab",
        title: "Old lab report",
        print: { Lab: "Northgate Diagnostics", Patient: "Mr Ravi Shankar K", "Collected on": "18-09-2026", "Referred by": "Self" },
        rows: [
          { test: "HbA1c", value: "8.1", unit: "%", range: "< 5.7", flag: "H" },
          { test: "Fasting glucose", value: "162", unit: "mg/dL", range: "70 – 100", flag: "H" },
          { test: "Creatinine", value: "0.9", unit: "mg/dL", range: "0.7 – 1.3" },
        ],
        handwritten: "On Metformin 1 g BD",
      },
    ],
  },
];

/** The record already in the hospital database that the "dup" sample collides with. */
export const existingRecord = {
  patientId: "P020",
  name: "Ravi Shankar",
  dob: "14-03-1975",
  sex: "Male",
  mobile: "98860 4XX27",
  address: "22 Temple St, Malleshwaram, Bengaluru 560003",
  lastVisit: "seen today in General Medicine OPD",
};

export const duplicateReasons = ["Different person, same family phone", "Existing record belongs to someone else", "Record to be merged later by MRD"];

/** Registrations by scan earlier today (the mission starts at 2 of 3). */
export const registeredSeed = [
  { uhid: "SMH-26-105125", name: "Nirmala Joshi", patientId: "P025", at: minsAgo(170), docs: 2 },
  { uhid: "SMH-26-105421", name: "Yusuf Pasha", patientId: "P033", at: minsAgo(118), docs: 3 },
];
