import { cite } from "@/lib/adapters/knowledge";
import type { AIDraft } from "@/lib/types";

// Prepared AI drafts for the insurance workspace. The mock AI adapter streams these (lib/adapters/ai.ts).
export const drafts: AIDraft[] = [
  {
    id: "reply-CLM-1006",
    kind: "reply",
    patientId: "P009",
    status: "draft",
    content: {
      "Point 1: MRI report": "The MRI lumbar spine dated 21-Dec-2026 is attached. It reports a left paracentral disc extrusion at L4–L5 compressing the traversing L5 nerve root, which matches the clinical findings in the case sheet.",
      "Point 2: Symptoms and conservative treatment": "The patient has had low back pain radiating to the left leg for 4 months. He completed 8 weeks of conservative treatment (analgesics, pregabalin and supervised physiotherapy) without relief, and now has weakness of great-toe extension. The treating surgeon's note is attached.",
      "Point 3: OT consumables": "We agree that routine OT consumables are part of the package. The estimate has been revised: ₹14,000 is removed, and the revised total is ₹98,000. Only the microdiscectomy package and pre-operative investigations remain.",
      "Documents attached": "1. MRI lumbar spine report (21-Dec-2026)\n2. Treating surgeon's note on duration and conservative treatment\n3. Physiotherapy record (8 weeks)\n4. Revised itemised estimate",
    },
    sources: [cite("pol-clearpath", "4."), cite("pol-clearpath", "6.")],
    flags: [{ type: "risk", text: "The reply lowers the estimate by ₹14,000. Check that the surgeon agrees before sending." }],
  },
  {
    id: "reply-CLM-1008",
    kind: "reply",
    patientId: "P004",
    status: "draft",
    content: {
      "Point 1: Alcohol history": "The treating doctor's admission note records no history of alcohol use. Ultrasound abdomen shows gallbladder sludge, which is the likely cause. The note and ultrasound report are attached.",
      "Point 2: Amylase and lipase": "Serum lipase at admission was 842 U/L and amylase 510 U/L (both reports attached).",
      "Point 3: Pre-existing condition": "This is the patient's first episode. There is no earlier record of pancreatitis or gallstone disease in our hospital record or in the documents he has shared. The policy has run 14 months, beyond the 30-day initial waiting period.",
      "Documents attached": "1. Admission note by Dr Ananya Rao\n2. Serum amylase and lipase reports\n3. Ultrasound abdomen report\n4. Policy schedule (first page)",
    },
    sources: [cite("pol-meridian", "1."), cite("pol-meridian", "2.")],
    flags: [{ type: "missing", text: "No past records from other hospitals are on file. The reply says so plainly rather than assuming there are none." }],
  },
  {
    id: "appeal-CLM-1009",
    kind: "appeal",
    patientId: "P037",
    status: "draft",
    content: {
      "Deduction under appeal": "₹18,400 deducted as ‘unbundling: consumables billed separately from the package’ on claim CLM-1009 (ERCP with stone extraction).",
      "Grounds for appeal": "₹11,900 of the deducted amount is the biliary stent and the retrieval balloon, which are single-use devices and are not part of the ERCP package under the tariff agreed with the hospital. The implant sticker and invoice were attached to the final bill. We accept the remaining ₹6,500 (routine OT consumables) as correctly deducted.",
      "Evidence attached": "1. Final bill with the two device lines highlighted\n2. Stent sticker with batch number and vendor invoice\n3. Procedure note listing the devices used\n4. Agreed tariff extract: devices billed outside package",
      "Request": "Please reconsider and release ₹11,900. This appeal is filed within 15 days of the settlement advice.",
    },
    sources: [cite("pol-clearpath", "8."), cite("pol-clearpath", "6.")],
    flags: [],
  },
  {
    id: "appeal-CLM-1016",
    kind: "appeal",
    patientId: "P033",
    status: "draft",
    content: {
      "Deduction under appeal": "₹9,200 proportionate deduction for room rent above eligibility on claim CLM-1016 (bronchoscopy with lavage).",
      "Grounds for appeal": "The patient was moved to a single room for one night for airborne isolation on the treating doctor's written advice (suspected tuberculosis, later ruled out). An eligible twin-sharing bed could not be used for infection-control reasons. The proportionate deduction has been applied to all three days instead of the one night in isolation.",
      "Evidence attached": "1. Doctor's isolation order with date and time\n2. Bed movement record\n3. Infection control note\n4. Room rent calculation for 1 night against 3",
      "Request": "Please limit the proportionate deduction to the one isolation night and release ₹6,100.",
    },
    sources: [cite("pol-meridian", "3."), cite("circ-cashless", "5.")],
    flags: [{ type: "risk", text: "Room-rent deductions are often upheld. Appeal rests on the isolation order: check it is signed and dated." }],
  },
];
