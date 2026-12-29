// Doctor adapter: OPD list, inpatients, pre-visit briefs, consult scripts, drafts and the
// specialty widgets. Mock now (seed data in /data); in the pilot these calls go to the Data and
// AI services. Screens read it through useQuery.

import type { ScribeLine } from "@/components/ai/scribe";
import {
  briefs,
  dischargeRecordSources,
  dischargeSectionSources,
  doctorOf,
  extraPatients,
  noteTemplates,
  opdFor,
  patientVersions,
  scripts,
  wardRows,
  type Brief,
  type BriefItem,
  type NoteTemplate,
  type OpdSlot,
  type PatientVersion,
  type WardRow,
} from "@/data/doctor";
import { patientById } from "@/data/patients";
import { cardiology, dialysisChairs, dialysisShifts, ent, gastro, nephrology, neurology, ortho, pulmonology } from "@/data/specialties";
import { fmtDate } from "@/lib/format";
import type { AIDraft, Patient, Specialty } from "@/lib/types";
import { findDraft } from "./ai";
import { withLiveTimeline } from "./data";
import { cite } from "./knowledge";
import { latency } from "./stream";

export type OpdRow = OpdSlot & { patient: Patient };
export type InpatientRow = WardRow & { patient: Patient; day: number };

export interface VisitBundle {
  patient: Patient;
  slot?: OpdSlot;
  specialty: Specialty;
  template: NoteTemplate;
  brief: Brief;
  script: ScribeLine[];
  note: AIDraft;
}

export interface DischargeBundle {
  patient: Patient;
  row?: InpatientRow;
  draft: AIDraft;
  sectionSources: Record<string, string>;
  recordSources: string[];
  versions: PatientVersion[];
}

/** A shared patient (with live timeline) or one of the workspace's extra synthetic patients. */
export function findPatient(id: string | undefined | null): Patient | undefined {
  const p = patientById(id);
  if (p) return withLiveTimeline(p);
  return extraPatients.find((x) => x.id === id);
}

/** True when the patient is one of the 40 shared ones (the patient drawer can open them). */
export const isShared = (id: string) => !!patientById(id);

const specialtyOfDoctor = (doctor?: string): Specialty => (Object.entries(doctorOf).find(([, d]) => d === doctor)?.[0] as Specialty) ?? "general";

function opdRows(s: Specialty): OpdRow[] {
  return opdFor(s, (id) => findPatient(id)?.diagnosis ?? "OPD visit").flatMap((slot) => {
    const patient = findPatient(slot.patientId);
    return patient ? [{ ...slot, patient }] : [];
  });
}

function inpatientRows(s: Specialty): InpatientRow[] {
  return wardRows[s].flatMap((row) => {
    const patient = findPatient(row.patientId);
    if (!patient) return [];
    const day = patient.admittedOn ? Math.max(1, Math.round((Date.now() - new Date(patient.admittedOn).getTime()) / 86_400_000) + 1) : 1;
    return [{ ...row, patient, day }];
  });
}

/* ------------------------------------------------------------------------------------------ */
/* Generic brief, consult script and note for patients without a hand-written story            */
/* ------------------------------------------------------------------------------------------ */

const seedOf = (id: string) => [...id].reduce((n, c) => n * 31 + c.charCodeAt(0), 7) % 997;

function vitals(id: string) {
  const s = seedOf(id);
  return { sys: 118 + (s % 22), dia: 74 + (s % 12), pulse: 70 + (s % 18), spo2: 97 + (s % 2), weight: 54 + (s % 24) };
}

function genericBrief(p: Patient, slot: OpdSlot | undefined): Brief {
  const v = vitals(p.id);
  const reason = slot?.reason ?? p.diagnosis ?? "OPD visit";
  const item = (text: string, source: BriefItem["source"], extra: Partial<BriefItem> = {}): BriefItem => ({ text, source, ...extra });
  const months = 2 + (seedOf(p.id) % 5);
  return {
    reason: [item(reason, { label: "Front desk", where: "OPD check-in · today", kind: "frontdesk", excerpt: `Reason for visit as told at check-in: ${reason.toLowerCase()}.` }, { detail: `${slot?.visit ?? "OPD"} visit with ${p.doctor}.` })],
    lastVisit: [
      slot?.visit === "New"
        ? item("No earlier visit at this hospital", { label: "Registration", where: "Registration record", kind: "frontdesk", excerpt: "New registration. No earlier OPD or inpatient record found for this UHID or ABHA number." })
        : item(`OPD visit ${months} months ago with ${p.doctor}`, { label: "Case sheet", where: `OPD note · ${months} months ago · ${p.doctor}`, kind: "record", excerpt: `Seen for: ${reason.toLowerCase()}. Advised to continue medicines and review.` }, { detail: "Medicines continued; asked to come back for review." }),
    ],
    problems: [
      item(p.diagnosis ?? reason, { label: "Problem list", where: "Electronic record · problem list", kind: "record", excerpt: p.diagnosis ?? reason }),
      ...p.allergies.map((a) => item(`${a} allergy`, { label: "Allergy record", where: "Pharmacy profile · allergy alert", kind: "pharmacy", excerpt: `ALLERGY ALERT: ${a}.` }, { tone: "danger" as const })),
    ],
    medicines: p.activeMeds.length
      ? p.activeMeds.map((m, i) => item(m, { label: "Pharmacy", where: `Pharmacy dispensing record · ${12 + i * 5} days ago`, kind: "pharmacy", excerpt: `${m}. Dispensed to ${p.name}.` }))
      : [item("No regular medicines on record", { label: "Pharmacy", where: "Pharmacy dispensing record", kind: "pharmacy", excerpt: "No dispensing history in the last 12 months." })],
    abnormal: [
      item(`BP ${v.sys}/${v.dia} mmHg, pulse ${v.pulse}/min at triage today`, { label: "Nursing triage", where: "OPD triage · today", kind: "nursing", excerpt: `BP ${v.sys}/${v.dia}, pulse ${v.pulse}, SpO2 ${v.spo2}% RA, weight ${v.weight} kg.` }, { detail: "No value outside the triage alert limits.", tone: v.sys >= 136 ? "warning" : undefined }),
    ],
    scanned:
      seedOf(p.id) % 2 === 0
        ? [item("Old prescription from an outside clinic lists the same medicines", { label: "Scanned report", where: "Scanned prescription · outside clinic · 1 page", kind: "scan", excerpt: p.activeMeds.length ? `Rx: ${p.activeMeds.join("; ")}.` : "Rx: symptomatic treatment only." }, { detail: "Read from a phone photo uploaded at registration." })]
        : [],
  };
}

function genericScript(p: Patient, slot: OpdSlot | undefined, t: NoteTemplate): ScribeLine[] {
  const f = p.sex === "F";
  const v = vitals(p.id);
  const reason = (slot?.reason ?? p.diagnosis ?? "a check-up").replace(/[.;:]\s*$/, "");
  const firstName = p.name.split(" ")[0];
  const med = p.activeMeds[0]?.split(/\s\d/)[0];
  return [
    { speaker: "Doctor", text: `Namaste ${firstName}. What brings you in today?` },
    { speaker: "Patient", text: `Doctor, I have come for this: ${reason.charAt(0).toLowerCase()}${reason.slice(1)}.` },
    { speaker: "Doctor", lang: "hi", text: "कब से है? Is it getting better or worse?", gloss: "Since when? Is it getting better or worse?" },
    { speaker: "Patient", lang: "hi", text: "कुछ दिनों से है डॉक्टर। पहले से थोड़ा ठीक है, पर पूरी तरह नहीं।", gloss: "For some days, doctor. A little better than before, but not fully." },
    med ? { speaker: "Doctor", text: `Are you taking the ${med.toLowerCase()} regularly?` } : { speaker: "Doctor", text: "Are you on any regular medicines?" },
    med
      ? { speaker: "Patient", lang: "hi", text: f ? "हाँ, रोज़ लेती हूँ। कभी-कभी भूल जाती हूँ।" : "हाँ, रोज़ लेता हूँ। कभी-कभी भूल जाता हूँ।", gloss: "Yes, I take it daily. Sometimes I forget." }
      : { speaker: "Patient", lang: "hi", text: "नहीं डॉक्टर, कोई दवा नहीं चल रही।", gloss: "No doctor, I am not on any medicine." },
    { speaker: "Doctor", text: "Any allergy to any medicine?" },
    p.allergies.length
      ? { speaker: "Patient", lang: "hi", text: `हाँ, ${p.allergies[0]} से allergy है।`, gloss: `Yes, I am allergic to ${p.allergies[0].toLowerCase()}.` }
      : { speaker: "Patient", lang: "hi", text: "नहीं, कोई allergy नहीं।", gloss: "No, no allergies." },
    { speaker: "Doctor", text: `Let me examine you. BP ${v.sys} by ${v.dia}, pulse ${v.pulse}. ${t.examSpoken}` },
    { speaker: "Doctor", text: `${p.activeMeds.length ? "Continue the same medicines." : "No regular medicine is needed for now."} We will do the routine tests today. Come back with the reports in one week.` },
    { speaker: "Patient", lang: "hi", text: "ठीक है डॉक्टर, धन्यवाद।", gloss: "All right doctor, thank you." },
  ];
}

function genericNote(p: Patient, slot: OpdSlot | undefined, t: NoteTemplate): AIDraft {
  const v = vitals(p.id);
  const reason = slot?.reason ?? p.diagnosis ?? "OPD visit";
  const allergy = p.allergies.length ? `Allergies: ${p.allergies.join(", ")} (stated by the patient; matches the record).` : "Allergies: none stated; none on record.";
  return {
    id: `note-${p.id}`,
    kind: "note",
    patientId: isShared(p.id) ? p.id : undefined,
    status: "draft",
    sources: [],
    flags: [{ type: "missing", text: "The doctor asked for “routine tests” without naming them. Please list the tests before signing." }],
    content: {
      "Chief complaints": `${reason}.`,
      History: `Present for some days; partly better. ${p.activeMeds.length ? `On ${p.activeMeds.join("; ")}: taken daily, occasionally missed.` : "Not on any regular medicine."}\n${allergy}`,
      [t.examHeading]: `BP ${v.sys}/${v.dia} mmHg. Pulse ${v.pulse}/min.\n${t.examNote}`,
      Assessment: `${reason} (reason for visit; the doctor did not state a diagnosis aloud. Please complete).`,
      Plan: `1. ${p.activeMeds.length ? "Continue current medicines." : "No regular medicine for now."}\n2. Routine tests today (to be listed).\n3. Review in 1 week with reports.`,
      Prescription: p.activeMeds.length ? p.activeMeds.map((m, i) => `${i + 1}. ${m}: continue.`).join("\n") : "No medicines dictated.",
    },
  };
}

/* ------------------------------------------------------------------------------------------ */
/* Generic discharge summary                                                                   */
/* ------------------------------------------------------------------------------------------ */

function genericDischarge(p: Patient, row: InpatientRow | undefined): AIDraft {
  const admitted = p.admittedOn ? fmtDate(p.admittedOn) : "admission";
  return {
    id: `discharge-${p.id}`,
    kind: "discharge",
    patientId: isShared(p.id) ? p.id : undefined,
    status: "draft",
    sources: [cite("sop-discharge", "3. Contents")],
    flags: row?.likelyDischarge ? [] : [{ type: "risk", text: "This patient is not marked “likely discharge today” in the ward round note. The draft is for preparation only." }],
    content: {
      Diagnosis: `${p.diagnosis ?? "As per the case sheet"}.`,
      "Presenting complaint": `Admitted on ${admitted} under ${p.doctor}, ${p.department}. Presenting complaint as in the admission note.`,
      "Course in hospital": `Treated with: ${p.activeMeds.join("; ") || "as per the medication chart"}. Day ${row?.day ?? 1} of stay. Last ward round: ${row?.round ?? "see case sheet"}`,
      Investigations: "Results from this admission are listed in the lab system; none are marked critical and unacknowledged.",
      "Condition at discharge": row?.likelyDischarge ? `${row.round} Vitals from the nursing chart this morning are within the ward's alert limits.` : "To be completed when the patient is fit for discharge.",
      "Medicines on discharge": p.activeMeds.filter((m) => !/IV|infusion|nebulisation/i.test(m)).map((m, i) => `${i + 1}. ${m}`).join("\n") || "To be completed by the doctor (current medicines are intravenous).",
      Allergies: p.allergies.length ? `${p.allergies.join(", ")} (from the admission record).` : "No known allergies.",
      "Follow-up advice": `Review in ${p.doctor}'s OPD after 7 days. Return at once if symptoms come back. Emergency desk: 080-5550-0142.`,
    },
  };
}

function genericVersions(p: Patient, d: AIDraft): PatientVersion[] {
  const meds = d.content["Medicines on discharge"];
  return [
    {
      lang: "en",
      label: "English",
      text: [
        `Dear ${p.name},`,
        `Why you were in hospital: ${p.diagnosis ?? "see your summary"}.`,
        `Your medicines at home:\n${meds}`,
        `Allergies: ${d.content.Allergies}`,
        "Come to the hospital at once if your symptoms return, you have a fever, or you feel worse in any way.",
        `Your next visit: after 7 days, in ${p.doctor}'s OPD. Please bring this sheet with you.`,
      ].join("\n\n"),
    },
    {
      lang: "kn",
      label: "ಕನ್ನಡ",
      text: [
        `${p.name} ಅವರೇ,`,
        "ನಿಮ್ಮ ಚಿಕಿತ್ಸೆ ಮುಗಿದಿದ್ದು, ನೀವು ಈಗ ಮನೆಗೆ ಹೋಗಬಹುದು. ನಿಮ್ಮ ಕಾಯಿಲೆ ಮತ್ತು ಚಿಕಿತ್ಸೆಯ ವಿವರಗಳನ್ನು ವೈದ್ಯರು ಸಹಿ ಮಾಡಿದ ಸಾರಾಂಶದಲ್ಲಿ ನೀಡಲಾಗಿದೆ.",
        "ಮನೆಯಲ್ಲಿ ಔಷಧಿಗಳನ್ನು ವೈದ್ಯರು ಹೇಳಿದ ಸಮಯಕ್ಕೆ ಸರಿಯಾಗಿ ತೆಗೆದುಕೊಳ್ಳಿ. ನರ್ಸ್ ನಿಮಗೆ ಪ್ರತಿ ಔಷಧಿಯ ಸಮಯವನ್ನು ವಿವರಿಸುತ್ತಾರೆ.",
        "ಲಕ್ಷಣಗಳು ಮತ್ತೆ ಕಾಣಿಸಿಕೊಂಡರೆ, ಜ್ವರ ಬಂದರೆ ಅಥವಾ ಆರೋಗ್ಯ ಹದಗೆಟ್ಟರೆ ತಕ್ಷಣ ಆಸ್ಪತ್ರೆಗೆ ಬನ್ನಿ.",
        "ಮುಂದಿನ ಭೇಟಿ: 7 ದಿನಗಳ ನಂತರ ಒಪಿಡಿಯಲ್ಲಿ. ದಯವಿಟ್ಟು ಈ ಹಾಳೆಯನ್ನು ಜೊತೆಗೆ ತನ್ನಿ.",
      ].join("\n\n"),
    },
  ];
}

/* ------------------------------------------------------------------------------------------ */
/* Adapter                                                                                     */
/* ------------------------------------------------------------------------------------------ */

export const doctorApi = {
  /** DOC-01: today's OPD list and inpatients for a specialty's doctor. */
  async home(specialty: Specialty): Promise<{ doctor: string; template: NoteTemplate; opd: OpdRow[]; inpatients: InpatientRow[] }> {
    return { doctor: doctorOf[specialty], template: noteTemplates[specialty], opd: opdRows(specialty), inpatients: inpatientRows(specialty) };
  },

  /** DOC-02 + DOC-03: brief, scripted consult and note draft for one OPD patient. */
  async visit(patientId: string): Promise<VisitBundle | null> {
    await latency(120, 260);
    const patient = findPatient(patientId);
    if (!patient) return null;
    const specialty = specialtyOfDoctor(patient.doctor);
    const slot = opdRows(specialty).find((r) => r.patientId === patientId);
    const template = noteTemplates[specialty];
    const prepared = await findDraft("note", { draftId: `note-${patientId}` });
    return {
      patient,
      slot,
      specialty,
      template,
      brief: briefs[patientId] ?? genericBrief(patient, slot),
      script: scripts[patientId] ?? genericScript(patient, slot, template),
      note: prepared ?? genericNote(patient, slot, template),
    };
  },

  /** DOC-04: discharge summary draft with per-section sources and the patient versions. */
  async discharge(patientId: string): Promise<DischargeBundle | null> {
    await latency(120, 260);
    const patient = findPatient(patientId);
    if (!patient) return null;
    const row = inpatientRows(specialtyOfDoctor(patient.doctor)).find((r) => r.patientId === patientId);
    const draft = (await findDraft("discharge", { draftId: `discharge-${patientId}` })) ?? genericDischarge(patient, row);
    return { patient, row, draft, sectionSources: dischargeSectionSources, recordSources: dischargeRecordSources, versions: patientVersions[patientId] ?? genericVersions(patient, draft) };
  },

  /** SPEC-02 to SPEC-08: data behind each specialty widget. */
  async cardiology() {
    return cardiology;
  },
  async pulmonology() {
    return pulmonology;
  },
  async nephrology() {
    return { ...nephrology, shifts: dialysisShifts, chairs: dialysisChairs };
  },
  async gastro() {
    return gastro;
  },
  async ent() {
    return ent;
  },
  async neurology() {
    return neurology;
  },
  async ortho() {
    return ortho;
  },
};

export const noteDraftId = (patientId: string) => `note-${patientId}`;
export const dischargeDraftId = (patientId: string) => `discharge-${patientId}`;
/** Persisted flag: the consult for this OPD patient has been captured in this demo session. */
export const consultKey = (patientId: string) => `doctor:consult:${patientId}`;
