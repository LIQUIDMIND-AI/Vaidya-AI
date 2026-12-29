// Today's OT list (SUR-01). Filled in by the surgeon workspace.
import { todayAt } from "@/lib/format";
import type { Cohort } from "@/lib/types";

export type OTCheckKey = "consent" | "labs" | "anaesthesia" | "preauth" | "implant" | "site";

export interface OTCheck {
  ok: boolean;
  /** What the record says, e.g. "Signed yesterday, 6:10 pm" or why it is missing. */
  note?: string;
  /** For a gap: the task text sent to the owning team. */
  taskText?: string;
}

export interface OTCase {
  id: string;
  patientId: string;
  /** ISO time of the planned start. */
  time: string;
  /** Planned length in minutes. */
  durationMins: number;
  theatre: string;
  procedure: string;
  side?: "Right" | "Left";
  anaesthesia: string;
  anaesthetist: string;
  surgeon: string;
  checks: Record<OTCheckKey, OTCheck>;
}

/** The six readiness checks, in the order shown on the board, and the team that owns each gap. */
export const OT_CHECKS: { key: OTCheckKey; label: string; short: string; owner: Cohort; ownerLabel: string }[] = [
  { key: "consent", label: "Consent signed", short: "Consent", owner: "nurse", ownerLabel: "Ward nurses" },
  { key: "labs", label: "Pre-op labs", short: "Labs", owner: "nurse", ownerLabel: "Ward nurses" },
  { key: "anaesthesia", label: "Anaesthesia clearance", short: "Anaesthesia", owner: "doctor", ownerLabel: "Doctors" },
  { key: "preauth", label: "Pre-auth approved", short: "Pre-auth", owner: "insurance", ownerLabel: "Insurance desk" },
  { key: "implant", label: "Implant in stock", short: "Implant", owner: "pharmacy", ownerLabel: "Pharmacy" },
  { key: "site", label: "Site marked", short: "Site", owner: "nurse", ownerLabel: "Ward nurses" },
];

const VIKRAM = "Dr Vikram Shetty";
const ok = (note: string): OTCheck => ({ ok: true, note });

export const otCases: OTCase[] = [
  {
    id: "OT1", patientId: "P007", time: todayAt(8, 30), durationMins: 110, theatre: "OT 2", procedure: "Total knee replacement, right knee", side: "Right",
    anaesthesia: "Spinal + adductor canal block", anaesthetist: "Dr Deepa Kamath", surgeon: VIKRAM,
    checks: {
      consent: ok("Signed yesterday, 6:10 pm (Kannada form)"),
      labs: ok("Hb 13.1 g/dL, creatinine 0.9 mg/dL, HbA1c 6.1%"),
      anaesthesia: ok("Fit, ASA II. Cleared by Dr Deepa Kamath"),
      preauth: ok("Approved by Orbit Health Insurance: ₹2,10,000"),
      implant: ok("Cemented knee set, size D femur / size 4 tibia, in the implant vault"),
      site: ok("Right knee marked by the surgeon"),
    },
  },
  {
    id: "OT2", patientId: "P008", time: todayAt(10, 45), durationMins: 90, theatre: "OT 2", procedure: "Bipolar hemiarthroplasty, left hip", side: "Left",
    anaesthesia: "Spinal", anaesthetist: "Dr Deepa Kamath", surgeon: VIKRAM,
    checks: {
      consent: ok("Signed today, 7:05 am (Hindi form)"),
      labs: ok("Hb 11.4 g/dL, 1 unit cross-matched"),
      anaesthesia: ok("Fit, ASA II. Latex allergy noted"),
      preauth: {
        ok: false,
        note: "Pending with Meridian General Insurance since yesterday evening",
        taskText: "OT today 10:45 am: pre-auth for Sunita Sharma (left hip hemiarthroplasty) is still pending with Meridian General Insurance. Please follow up before the case.",
      },
      implant: ok("Bipolar head 45 mm and cemented stem size 2, in the implant vault"),
      site: ok("Left hip marked by the surgeon"),
    },
  },
  {
    id: "OT3", patientId: "P009", time: todayAt(12, 30), durationMins: 75, theatre: "OT 2", procedure: "Microdiscectomy, L4–L5",
    anaesthesia: "General", anaesthetist: "Dr Naveen Bhat", surgeon: VIKRAM,
    checks: {
      consent: ok("Signed yesterday, 5:40 pm"),
      labs: ok("Within normal limits"),
      anaesthesia: ok("Fit, ASA I"),
      preauth: ok("Approved by ClearPath TPA: ₹95,000"),
      implant: ok("No implant needed"),
      site: ok("Level marked; to be confirmed on the C-arm"),
    },
  },
  {
    id: "OT4", patientId: "P010", time: todayAt(14, 15), durationMins: 70, theatre: "OT 3", procedure: "Open reduction and volar plating, left distal radius", side: "Left",
    anaesthesia: "Brachial plexus block", anaesthetist: "Dr Naveen Bhat", surgeon: VIKRAM,
    checks: {
      consent: ok("Signed today, 7:20 am (Tamil form)"),
      labs: ok("Within normal limits"),
      anaesthesia: ok("Fit, ASA I"),
      preauth: ok("Approved by Orbit Health Insurance: ₹78,000"),
      implant: {
        ok: false,
        note: "2.4 mm volar locking plate, left: not in stock. Last unit used on Saturday",
        taskText: "OT today 2:15 pm: 2.4 mm volar locking plate (left) is not in stock for Kavitha Rajan. Please arrange from the vendor or confirm an alternative size.",
      },
      site: ok("Left wrist marked by the surgeon"),
    },
  },
  {
    id: "OT5", patientId: "P011", time: todayAt(15, 45), durationMins: 90, theatre: "OT 3", procedure: "Intramedullary nailing, right tibia", side: "Right",
    anaesthesia: "Spinal", anaesthetist: "Dr Naveen Bhat", surgeon: VIKRAM,
    checks: {
      consent: ok("Signed yesterday, 4:15 pm (Hindi form)"),
      labs: ok("Hb 12.8 g/dL"),
      anaesthesia: ok("Fit, ASA I"),
      preauth: ok("Self-pay: estimate of ₹1,35,000 signed"),
      implant: ok("Tibial nail 9 × 330 mm with locking bolts, in the implant vault"),
      site: ok("Right leg marked by the surgeon"),
    },
  },
];
