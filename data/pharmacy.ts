// Pharmacy workspace seed data (PH-01 prescriptions, PH-03 purchase orders, PH-04 recall batches).
// Brand names are the invented ones from the hospital formulary; vendors are fictional.
import { daysAgo, hoursAgo, minsAgo } from "@/lib/format";
import type { Engine } from "@/lib/types";

/* ------------------------------------------------------------------------------------------ */
/* PH-01: prescription queue                                                                   */
/* ------------------------------------------------------------------------------------------ */

export interface RxLine {
  /** Exactly what the prescriber wrote. */
  written: string;
  /** Formulary brand the AI matched, if a brand was written. */
  brand?: string;
  generic: string;
  dose: string;
  duration: string;
  qty: string;
  /** Flag ids (data/rx-flags.ts) that sit on this line. */
  flagIds?: string[];
}

export interface Prescription {
  id: string;
  patientId: string;
  source: "e-rx" | "photo";
  prescriber: string;
  from: string;
  receivedAt: string;
  lines: RxLine[];
  /** Photo prescriptions: how sure the reader is, 0 to 100. */
  readConfidence?: number;
  /** Photo prescriptions: free text at the bottom of the slip. */
  advice?: string;
}

export const FLAG_SOURCE_LABEL = "licensed drug database (placeholder)";

export const prescriptions: Prescription[] = [
  {
    id: "rx-1", patientId: "P006", source: "e-rx", prescriber: "Dr Ananya Rao", from: "Ward 3B · Bed 05", receivedAt: minsAgo(24),
    lines: [
      { written: "Diclofenac 50 mg tablet", generic: "Diclofenac 50 mg", dose: "1 tablet twice daily after food", duration: "5 days", qty: "10 tablets", flagIds: ["rx-1-f1"] },
      { written: "Gastropan 40", brand: "Gastropan 40", generic: "Pantoprazole 40 mg", dose: "1 tablet before breakfast", duration: "5 days", qty: "5 tablets" },
    ],
  },
  {
    id: "rx-2", patientId: "P019", source: "photo", prescriber: "Dr Ananya Rao", from: "OPD · General Medicine", receivedAt: minsAgo(31), readConfidence: 94,
    advice: "Steam inhalation. Review after 5 days.",
    lines: [
      { written: "Tab Moxiguard 625", brand: "Moxiguard 625", generic: "Amoxicillin-clavulanate 625 mg", dose: "1 tablet three times daily", duration: "5 days", qty: "15 tablets", flagIds: ["rx-2-f1"] },
      { written: "Tab Febrinil 650", brand: "Febrinil 650", generic: "Paracetamol 650 mg", dose: "1 tablet if fever, up to 3 a day", duration: "3 days", qty: "9 tablets" },
    ],
  },
  {
    id: "rx-3", patientId: "P008", source: "e-rx", prescriber: "Dr Vikram Shetty", from: "Ward 3B · Bed 03", receivedAt: minsAgo(38),
    lines: [{ written: "Febrinil 650", brand: "Febrinil 650", generic: "Paracetamol 650 mg", dose: "2 tablets every 6 hours", duration: "3 days", qty: "24 tablets", flagIds: ["rx-3-f1", "rx-3-f2"] }],
  },
  {
    id: "rx-4", patientId: "P027", source: "photo", prescriber: "Dr Ananya Rao", from: "OPD · General Medicine", receivedAt: minsAgo(46), readConfidence: 81,
    advice: "Walk 30 min daily. HbA1c in 3 months.",
    lines: [
      { written: "Tab Glimera 500", brand: "Glimera 2", generic: "Glimepiride (strength unclear)", dose: "1 tablet twice daily after food", duration: "30 days", qty: "60 tablets", flagIds: ["rx-4-f1"] },
      { written: "Tab Febrinil 650", brand: "Febrinil 650", generic: "Paracetamol 650 mg", dose: "1 tablet if knee pain", duration: "5 days", qty: "10 tablets" },
    ],
  },
  {
    id: "rx-5", patientId: "P002", source: "e-rx", prescriber: "Dr Ananya Rao", from: "Ward 3B · Bed 04", receivedAt: minsAgo(52),
    lines: [
      { written: "Azinova 500", brand: "Azinova 500", generic: "Azithromycin 500 mg", dose: "1 tablet once daily", duration: "2 days", qty: "2 tablets" },
      { written: "Gastropan 40", brand: "Gastropan 40", generic: "Pantoprazole 40 mg", dose: "1 tablet before breakfast", duration: "5 days", qty: "5 tablets" },
    ],
  },
  {
    id: "rx-6", patientId: "P020", source: "e-rx", prescriber: "Dr Ananya Rao", from: "OPD · General Medicine", receivedAt: minsAgo(58),
    lines: [
      { written: "Glycimet 500", brand: "Glycimet 500", generic: "Metformin 500 mg", dose: "2 tablets twice daily with food", duration: "90 days", qty: "360 tablets" },
      { written: "Lipivance 20", brand: "Lipivance 20", generic: "Atorvastatin 20 mg", dose: "1 tablet at night", duration: "90 days", qty: "90 tablets" },
    ],
  },
  {
    id: "rx-7", patientId: "P021", source: "photo", prescriber: "Dr Ananya Rao", from: "OPD · General Medicine", receivedAt: minsAgo(66), readConfidence: 92,
    advice: "Low salt diet. BP diary. Review 4 weeks.",
    lines: [
      { written: "Tab Telsafe 40", brand: "Telsafe 40", generic: "Telmisartan 40 mg", dose: "1 tablet once daily, morning", duration: "30 days", qty: "30 tablets" },
      { written: "Tab Lipivance 20", brand: "Lipivance 20", generic: "Atorvastatin 20 mg", dose: "1 tablet at night", duration: "30 days", qty: "30 tablets" },
    ],
  },
  {
    id: "rx-8", patientId: "P023", source: "e-rx", prescriber: "Dr Ananya Rao", from: "OPD · General Medicine", receivedAt: minsAgo(74),
    lines: [{ written: "Thyrobal 50", brand: "Thyrobal 50", generic: "Levothyroxine 50 mcg", dose: "1½ tablets on an empty stomach", duration: "60 days", qty: "90 tablets" }],
  },
  {
    id: "rx-9", patientId: "P031", source: "e-rx", prescriber: "Dr Arjun Menon", from: "OPD · Cardiology", receivedAt: minsAgo(83),
    lines: [
      { written: "Clotgard 75", brand: "Clotgard 75", generic: "Clopidogrel 75 mg", dose: "1 tablet once daily", duration: "30 days", qty: "30 tablets" },
      { written: "Rosuvastatin 20 mg tablet", generic: "Rosuvastatin 20 mg", dose: "1 tablet at night", duration: "30 days", qty: "30 tablets" },
    ],
  },
  {
    id: "rx-10", patientId: "P012", source: "e-rx", prescriber: "Dr Ananya Rao", from: "Ward 3B · Bed 11", receivedAt: minsAgo(95),
    lines: [{ written: "Cefrizone 1 g", brand: "Cefrizone 1 g", generic: "Ceftriaxone 1 g injection", dose: "1 g IV once daily", duration: "3 days", qty: "3 vials" }],
  },
];

/** Reasons a pharmacist can pick when overriding a flag (the note is free text). */
export const OVERRIDE_REASONS = [
  "Prescriber already confirmed by phone",
  "Benefit outweighs risk; monitoring is in place",
  "Record is out of date (allergy or medicine list)",
  "Dose is correct for this patient (weight, kidney function)",
  "Alert does not apply to this formulation or route",
];

/** PH-01 alert-quality tile (illustrative). */
export const alertStats = { acceptanceRate: 72, target: 60, last30: [64, 66, 63, 68, 70, 69, 71, 70, 73, 72], alertsPer100Rx: 6.4, intercepted: 19 };

/** Patients whose discharge medicines the ward has asked for. */
export const dischargeMedRequests = [{ patientId: "P003", items: 4, requestedBy: "Sister Mary Thomas", requestedAt: minsAgo(65), note: "Bed 07 · counselling sheet in Hindi" }];

/* ------------------------------------------------------------------------------------------ */
/* PH-03 / STOCK-04: procurement and imports desk                                              */
/* ------------------------------------------------------------------------------------------ */

export interface HsOption {
  code: string;
  description: string;
  /** Basic customs duty, %. */
  bcd: number;
  /** IGST, %. */
  igst: number;
}

export interface ImportLine {
  origin: string;
  port: string;
  /** Assessable (CIF) value in rupees. */
  assessableValue: number;
  hs: { suggested: HsOption; confidence: number; reason: string; alternatives: HsOption[] };
  docs: { name: string; pass: boolean; note: string }[];
  screening: { status: "clear" | "review"; summary: string; matched?: string; list: string; checkedAt: string };
}

export interface PurchaseOrder {
  id: string;
  item: string;
  qty: string;
  vendor: string;
  raisedAt: string;
  raisedBy: string;
  value: number;
  status: "Draft" | "Sent to vendor" | "In transit" | "At customs" | "Received";
  eta: string;
  forStore: string;
  /** Present for imported device lines only. */
  import?: ImportLine;
}

export const ENGINE_FOR = { hs: "TariffIQ", docs: "TradeGuard", vendor: "Dwarpal" } satisfies Record<string, Engine>;

/** Social welfare surcharge: 10% of the basic customs duty (shown as "cess"). */
export const CESS_ON_BCD = 0.1;

export function dutyFor(value: number, hs: HsOption) {
  const bcd = Math.round((value * hs.bcd) / 100);
  const cess = Math.round(bcd * CESS_ON_BCD);
  const igst = Math.round(((value + bcd + cess) * hs.igst) / 100);
  return { bcd, cess, igst, total: bcd + cess + igst };
}

const WATCH_LIST = "regulator alert list (placeholder list)";

export const purchaseOrders: PurchaseOrder[] = [
  {
    id: "PO-2311", item: "Hollow-fibre dialysers, 1.8 m²", qty: "600 units", vendor: "Nephrotek Co. (Japan)", raisedAt: daysAgo(4), raisedBy: "Ramesh Gowda", value: 432000, status: "In transit", eta: "9 days", forStore: "Dialysis sub-store",
    import: {
      origin: "Japan", port: "Chennai sea port", assessableValue: 432000,
      hs: {
        suggested: { code: "9018 90 31", description: "Renal dialysis equipment: artificial kidney (dialysers)", bcd: 7.5, igst: 12 },
        confidence: 88,
        reason: "A hollow-fibre dialyser is the “artificial kidney” part of a dialysis circuit, which is named under 9018 90 31. The general filter heading 8421 covers industrial and water filters and carries a higher duty.",
        alternatives: [
          { code: "8421 29 00", description: "Filtering or purifying machinery for liquids: other", bcd: 10, igst: 18 },
          { code: "9018 90 99", description: "Other medical instruments and appliances", bcd: 7.5, igst: 12 },
        ],
      },
      docs: [
        { name: "Commercial invoice", pass: true, note: "Value and consignee match the purchase order" },
        { name: "Packing list", pass: true, note: "600 units in 25 cartons" },
        { name: "Bill of lading", pass: true, note: "Container and seal numbers present" },
        { name: "Import licence / device registration", pass: true, note: "Device registration valid until Mar-2028" },
      ],
      screening: {
        status: "review",
        summary: "Name similar to a debarred supplier",
        matched: "“Nefrotek Trading FZE” appears on a regulator alert list for supplying unregistered dialysis consumables. The name is 86% similar; the country and address are different.",
        list: WATCH_LIST,
        checkedAt: hoursAgo(3),
      },
    },
  },
  {
    id: "PO-2307", item: "Drug-eluting coronary stents, 3.0 × 18 mm", qty: "40 units", vendor: "Corvanta Devices Pte (Singapore)", raisedAt: daysAgo(6), raisedBy: "Ramesh Gowda", value: 1140000, status: "At customs", eta: "2 days", forStore: "Cath lab vault",
    import: {
      origin: "Singapore", port: "Bengaluru air cargo", assessableValue: 1140000,
      hs: {
        suggested: { code: "9021 90 10", description: "Coronary stents and stent systems", bcd: 0, igst: 5 },
        confidence: 96,
        reason: "The invoice describes a “cobalt-chromium drug-eluting coronary stent system”. Stents have their own line under heading 9021 (appliances implanted in the body), so the general surgical-instruments heading does not apply.",
        alternatives: [{ code: "9018 39 90", description: "Catheters, cannulae and the like: other", bcd: 7.5, igst: 12 }],
      },
      docs: [
        { name: "Commercial invoice", pass: true, note: "Value, currency and consignee match the purchase order" },
        { name: "Packing list", pass: true, note: "40 units in 4 cartons; batch CVD-DES-0457 listed" },
        { name: "Airway bill", pass: true, note: "Consignee and weight match the packing list" },
        { name: "Import licence / device registration", pass: true, note: "Device registration valid; importer name matches" },
      ],
      screening: { status: "clear", summary: "No match on any watch list", list: WATCH_LIST, checkedAt: hoursAgo(5) },
    },
  },
  {
    id: "PO-2309", item: "Cochlear implant systems with sound processor", qty: "2 units", vendor: "Auralis Hearing AG (Switzerland)", raisedAt: daysAgo(3), raisedBy: "Farhan Ali", value: 1070000, status: "Sent to vendor", eta: "14 days", forStore: "Implant vault",
    import: {
      origin: "Switzerland", port: "Bengaluru air cargo", assessableValue: 1070000,
      hs: {
        suggested: { code: "9021 90 90", description: "Appliances worn, carried or implanted in the body: other", bcd: 7.5, igst: 5 },
        confidence: 79,
        reason: "A cochlear implant is placed in the body by surgery, so it falls under “appliances implanted in the body”. The hearing-aid line 9021 40 covers aids worn outside the ear, and its parts line does not include implants.",
        alternatives: [
          { code: "9021 40 90", description: "Hearing aids, excluding parts and accessories: other", bcd: 0, igst: 0 },
          { code: "9018 90 99", description: "Other medical instruments and appliances", bcd: 7.5, igst: 12 },
        ],
      },
      docs: [
        { name: "Commercial invoice", pass: true, note: "Proforma invoice matches the purchase order" },
        { name: "Packing list", pass: true, note: "2 systems; serial numbers listed" },
        { name: "Airway bill", pass: false, note: "Not yet issued: shipment has not left the vendor" },
        { name: "Import licence / device registration", pass: false, note: "Device registration certificate for this model is missing from the vendor's document set" },
      ],
      screening: { status: "clear", summary: "No match on any watch list", list: WATCH_LIST, checkedAt: hoursAgo(20) },
    },
  },
  {
    id: "PO-2304", item: "Syringe infusion pumps", qty: "12 units", vendor: "Helvion Medical GmbH (Germany)", raisedAt: daysAgo(9), raisedBy: "Ramesh Gowda", value: 816000, status: "At customs", eta: "3 days", forStore: "Biomedical cage",
    import: {
      origin: "Germany", port: "Bengaluru air cargo", assessableValue: 816000,
      hs: {
        suggested: { code: "9018 90 99", description: "Other medical instruments and appliances", bcd: 7.5, igst: 12 },
        confidence: 91,
        reason: "A syringe infusion pump is a medical appliance used to give medicines, with no more specific line under heading 9018. The general pump heading 8413 excludes pumps designed for medical use.",
        alternatives: [{ code: "8413 81 90", description: "Other pumps for liquids", bcd: 7.5, igst: 18 }],
      },
      docs: [
        { name: "Commercial invoice", pass: true, note: "Value and consignee match the purchase order" },
        { name: "Packing list", pass: false, note: "Lists 10 pumps; the invoice and purchase order say 12" },
        { name: "Airway bill", pass: true, note: "Consignee and weight present" },
        { name: "Import licence / device registration", pass: true, note: "Device registration valid; importer name matches" },
      ],
      screening: { status: "clear", summary: "No match on any watch list", list: WATCH_LIST, checkedAt: hoursAgo(26) },
    },
  },
  { id: "PO-2312", item: "Febrinil 650 tablets (paracetamol 650 mg)", qty: "6,000 tablets", vendor: "Sahyadri Pharma Distributors", raisedAt: hoursAgo(5), raisedBy: "Farhan Ali", value: 8400, status: "Sent to vendor", eta: "1 day", forStore: "Main pharmacy" },
  { id: "PO-2310", item: "Ringer lactate 500 ml", qty: "1,200 bottles", vendor: "Deccan Lifecare", raisedAt: daysAgo(1), raisedBy: "Farhan Ali", value: 45600, status: "In transit", eta: "1 day", forStore: "Bulk store" },
  { id: "PO-2306", item: "Nitrile examination gloves, size M", qty: "400 boxes", vendor: "Kaveri Surgicals", raisedAt: daysAgo(5), raisedBy: "Ramesh Gowda", value: 136000, status: "Received", eta: "Received", forStore: "Central store" },
  { id: "PO-2302", item: "Polyglactin sutures 2-0", qty: "30 boxes", vendor: "Malnad Medisupplies", raisedAt: daysAgo(8), raisedBy: "Ramesh Gowda", value: 97500, status: "Received", eta: "Received", forStore: "OT store" },
];

/* ------------------------------------------------------------------------------------------ */
/* PH-04: recall tracer                                                                        */
/* ------------------------------------------------------------------------------------------ */

export interface RecallBatch {
  batch: string;
  item: string;
  maker: string;
  alert: string;
  alertAt: string;
  draftId: string;
  recipients: { patientId: string; ward: string; at: string; qty: string; dispensedBy: string }[];
  shelf: { location: string; qty: number; unit: string }[];
}

export const recallBatches: RecallBatch[] = [
  {
    batch: "PCM-2291", item: "Paracetamol 1 g/100 ml infusion", maker: "Deccan Lifecare (distributor)", draftId: "recall-PCM-2291",
    alert: "Drug regulator alert: one batch of paracetamol infusion recalled for visible particles in some bottles. Stop use and quarantine.",
    alertAt: hoursAgo(2),
    recipients: [
      { patientId: "P008", ward: "Ward 3B · Bed 03", at: hoursAgo(5), qty: "3 bottles", dispensedBy: "Farhan Ali" },
      { patientId: "P017", ward: "Ward 4A · Bed 08", at: hoursAgo(9), qty: "3 bottles", dispensedBy: "Naveen Kumar" },
      { patientId: "P004", ward: "Ward 3B · Bed 02", at: hoursAgo(21), qty: "2 bottles", dispensedBy: "Naveen Kumar" },
      { patientId: "P014", ward: "ICU · Bed I4", at: hoursAgo(26), qty: "4 bottles", dispensedBy: "Farhan Ali" },
      { patientId: "P005", ward: "Ward 3B · Bed 09", at: hoursAgo(30), qty: "2 bottles", dispensedBy: "Shabana Mirza" },
      { patientId: "P009", ward: "Ward 3B · Bed 06", at: daysAgo(2), qty: "1 bottle", dispensedBy: "Shabana Mirza" },
      { patientId: "P011", ward: "Ward 3B · Bed 10", at: daysAgo(2), qty: "2 bottles", dispensedBy: "Naveen Kumar" },
    ],
    shelf: [
      { location: "Main pharmacy · Rack B1 · Shelf 2", qty: 340, unit: "bottles" },
      { location: "Ward 3B medicine room", qty: 12, unit: "bottles" },
      { location: "ICU sub-store", qty: 18, unit: "bottles" },
    ],
  },
  {
    batch: "CFZ-1187", item: "Cefrizone 1 g injection (ceftriaxone)", maker: "Sahyadri Pharma Distributors", draftId: "recall-CFZ-1187",
    alert: "Practice trace: no live alert on this batch. Use it to rehearse the recall steps.",
    alertAt: daysAgo(12),
    recipients: [
      { patientId: "P012", ward: "Ward 3B · Bed 11", at: hoursAgo(7), qty: "1 vial", dispensedBy: "Farhan Ali" },
      { patientId: "P001", ward: "Ward 3B · Bed 12", at: daysAgo(1), qty: "1 vial", dispensedBy: "Naveen Kumar" },
      { patientId: "P002", ward: "Ward 3B · Bed 04", at: daysAgo(4), qty: "2 vials", dispensedBy: "Shabana Mirza" },
    ],
    shelf: [{ location: "Main pharmacy · Rack B2 · Shelf 3", qty: 140, unit: "vials" }],
  },
];
