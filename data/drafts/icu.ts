import { icuBeds, icuFlags, type IcuBed } from "@/data/icu";
import { cite } from "@/lib/adapters/knowledge";
import type { AIDraft } from "@/lib/types";

// Prepared AI drafts for the icu workspace. The mock AI adapter streams these (lib/adapters/ai.ts).
// ICU-02: one round summary per bed, written from that bed's 24-hour chart.

const range = (a: number[]) => `${Math.min(...a)}–${Math.max(...a)}`;
const last = (a: number[]) => a[a.length - 1];

function summary(b: IcuBed): AIDraft {
  const flag = icuFlags.find((f) => f.bed === b.bed);
  const due = b.lines.filter((l) => l.reviewAfter && l.day >= l.reviewAfter);
  return {
    id: `icu-summary-${b.bed}`,
    kind: "summary",
    patientId: b.patientId,
    content: {
      "24-hour trends": `Heart rate ${range(b.hr)} /min (now ${last(b.hr)}). Blood pressure ${range(b.sbp)} systolic (now ${last(b.sbp)}/${last(b.dbp)} mmHg). SpO2 ${range(b.spo2)}% (now ${last(b.spo2)}%). Support: ${b.support}.`,
      Events: b.events.map((e) => `• ${e}`).join("\n"),
      "Lines and tubes": b.lines.map((l) => `• ${l.name}: day ${l.day}${l.reviewAfter && l.day >= l.reviewAfter ? " (daily review of need is due)" : ""}`).join("\n"),
      "Pending items": b.pending.map((e) => `• ${e}`).join("\n"),
      "For the round": flag ? `Open flag for bedside review: ${flag.reason}. Review suggested; no diagnosis is implied.` : "No open deterioration flags. Confirm the plan for the day on rounds.",
    },
    sources: [cite("nabh-hic", "HIC 5")],
    flags: [
      ...(flag ? [{ type: "risk" as const, text: `Open flag: ${flag.title.toLowerCase()}. Please review at the bedside before signing.` }] : []),
      ...due.map((l) => ({ type: "missing" as const, text: `${l.name} is on day ${l.day}: the care bundle asks for a daily "still needed?" entry.` })),
    ],
    status: "draft",
  };
}

const familyUpdate: AIDraft = {
  id: "icu-family-C2",
  kind: "message",
  patientId: "P013",
  content: {
    "Update (Kannada)":
      "ಗೋಪಾಲ್ ರೆಡ್ಡಿ ಅವರ ಆಂಜಿಯೋಪ್ಲಾಸ್ಟಿ ನಿನ್ನೆ ರಾತ್ರಿ ಪೂರ್ಣಗೊಂಡಿದೆ. ಅವರು ಈಗ ಸಿಸಿಯುನಲ್ಲಿ ನಿಗಾದಲ್ಲಿದ್ದಾರೆ, ಎಚ್ಚರವಾಗಿದ್ದಾರೆ ಮತ್ತು ಮಾತನಾಡುತ್ತಿದ್ದಾರೆ. ಕಳೆದ 8 ಗಂಟೆಗಳಲ್ಲಿ ಹೃದಯ ಬಡಿತ ಮತ್ತು ರಕ್ತದೊತ್ತಡ ಸ್ಥಿರವಾಗಿವೆ. ಇಂದು ಮಧ್ಯಾಹ್ನ 12 ಗಂಟೆಗೆ ಎಕೋ ಪರೀಕ್ಷೆ ಇದೆ. ಡಾ. ಅರ್ಜುನ್ ಮೆನನ್ ಅವರು ಸಂಜೆ 5 ಗಂಟೆಗೆ ಕುಟುಂಬದವರನ್ನು ಭೇಟಿ ಮಾಡುತ್ತಾರೆ.",
    "Update (English)":
      "Mr Gopal Reddy's angioplasty was completed last night. He is being monitored in the CCU, is awake and talking. His heart rate and blood pressure have been steady for the last 8 hours. An ECHO test is planned for 12 noon today. Dr Arjun Menon will meet the family at 5:00 pm.",
  },
  sources: [cite("sop-discharge", "5.")],
  flags: [{ type: "risk", text: "Check that the meeting time matches the doctor's schedule before sending." }],
  status: "draft",
};

export const drafts: AIDraft[] = [...icuBeds.map(summary), familyUpdate];
