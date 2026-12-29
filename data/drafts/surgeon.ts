import { cite } from "@/lib/adapters/knowledge";
import type { AIDraft } from "@/lib/types";

// Prepared AI drafts for the surgeon workspace. The mock AI adapter streams these (lib/adapters/ai.ts).
// SUR-03: one structured operation note per case on today's OT list, written from the dictation.

const note = (caseId: string, patientId: string, content: Record<string, string>, flags: AIDraft["flags"] = [], sources: AIDraft["sources"] = []): AIDraft => ({
  id: `opnote-${caseId}`,
  kind: "opnote",
  patientId,
  content,
  flags,
  sources,
  status: "draft",
});

export const drafts: AIDraft[] = [
  note(
    "OT1",
    "P007",
    {
      Procedure: "Total knee replacement, right knee (cemented, patella resurfaced).\nAnaesthesia: spinal with adductor canal block. Tourniquet 300 mmHg for 62 minutes.\nApproach: midline incision, medial parapatellar arthrotomy.",
      Findings: "Grade 4 osteoarthritis, worst in the medial compartment, with marginal osteophytes. Fixed flexion deformity of 10°, corrected after soft-tissue releases. Patella tracking central. Stable through 0–120°.",
      Implants: "1. Femoral component, cemented, size D, right: batch FC-24K118\n2. Tibial baseplate, cemented, size 4: batch TB-24K092\n3. Polyethylene insert, 10 mm: batch PI-25A031\n4. Patellar button, 32 mm: batch PB-24M207\nBone cement with antibiotic, 40 g × 2: batch BC-25B114",
      "Blood loss": "About 250 mL. No transfusion. One suction drain placed. Closure in layers.",
      "Post-op plan": "1. Walk with a walker from tomorrow (day 1); knee bending exercises with physiotherapy.\n2. Drain out on day 2.\n3. Enoxaparin 40 mg once daily from tonight.\n4. Cefuroxime 1.5 g IV: two more doses, then stop.\n5. Check X-ray of the right knee today.",
    },
    [{ type: "risk", text: "The batch number of the polyethylene insert (PI-25A031) was not dictated. It is taken from the implant sticker scanned in the OT: please check it." }],
    [cite("pol-orbit", "4.4"), cite("pol-orbit", "7.1")],
  ),
  note(
    "OT2",
    "P008",
    {
      Procedure: "Bipolar hemiarthroplasty, left hip (cemented).\nAnaesthesia: spinal. Latex-free set used (latex allergy on record).\nApproach: posterior.",
      Findings: "Displaced fracture of the neck of femur, Garden type 4. Acetabular cartilage healthy. Hip stable in flexion and internal rotation after reduction.",
      Implants: "1. Femoral stem, cemented, size 2: batch FS-25A044\n2. Bipolar head, 45 mm: batch BH-24L310\nBone cement with antibiotic, 40 g × 1: batch BC-25B114",
      "Blood loss": "About 300 mL. No transfusion. Short external rotators repaired. Closure in layers.",
      "Post-op plan": "1. Sit out of bed tomorrow; full weight bearing with a walker.\n2. Enoxaparin 40 mg once daily to continue.\n3. Hip precautions explained to the patient and family.\n4. Check X-ray of the pelvis today.",
    },
    [],
    [cite("pol-meridian", "6")],
  ),
  note("OT3", "P009", {
    Procedure: "Microdiscectomy, L4–L5, left side.\nAnaesthesia: general. Level confirmed on the C-arm before incision.",
    Findings: "Large sequestrated disc fragment pressing on the left L5 nerve root. Root free and pulsating at the end of the procedure. No dural tear.",
    Implants: "No implants.\nConsumables: absorbable haemostat 5 × 7 cm (batch AH-25A190), bone wax (batch BW-24K057).",
    "Blood loss": "About 50 mL. Closure in layers. No drain.",
    "Post-op plan": "1. Walk this evening.\n2. No bending or lifting for 6 weeks.\n3. Likely discharge tomorrow with a back-care sheet.",
  }),
  note(
    "OT4",
    "P010",
    {
      Procedure: "Open reduction and internal fixation, left distal radius, with a volar locking plate.\nAnaesthesia: brachial plexus block. Tourniquet 48 minutes.\nApproach: volar, through the flexor carpi radialis sheath.",
      Findings: "Intra-articular fracture with dorsal tilt. Reduced under the C-arm; joint surface restored. Wrist stable through the full range.",
      Implants: "1. Volar locking plate, 2.4 mm, left, 4-hole: batch VP-25B071\n2. Locking screws, 2.4 mm × 7: batch LS-25A209",
      "Blood loss": "Minimal. Closure in layers. Below-elbow slab applied.",
      "Post-op plan": "1. Arm elevated; finger movements from today.\n2. Below-elbow slab for 2 weeks.\n3. Review with an X-ray at 2 weeks.",
    },
    [],
    [cite("pol-orbit", "7.1")],
  ),
  note("OT5", "P011", {
    Procedure: "Closed reduction and intramedullary interlocking nailing, right tibia.\nAnaesthesia: spinal.",
    Findings: "Closed transverse fracture of the mid-shaft of the tibia. Reduced closed; the fracture site was not opened. Compartments soft at the end.",
    Implants: "1. Tibial interlocking nail, 9 × 330 mm: batch TN-24M152\n2. Locking bolts × 4 (2 proximal, 2 distal): batch LB-25A018",
    "Blood loss": "About 100 mL. No drain.",
    "Post-op plan": "1. Watch for compartment syndrome for 24 hours (hourly limb checks).\n2. Toe-touch walking with a walker from tomorrow.\n3. Enoxaparin 40 mg once daily to continue.",
  }),
];
