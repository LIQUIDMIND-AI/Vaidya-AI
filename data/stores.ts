// Stores and supply chain: Stock Keeper (STOCK-01 to STOCK-05). All vendors, serials and numbers are invented.
import { daysAgo, hoursAgo } from "@/lib/format";

/* ------------------------------------------------------------------------------------------ */
/* STOCK-01: shelf map (60 items across 4 stores)                                              */
/* ------------------------------------------------------------------------------------------ */

export type StoreId = "central" | "ot" | "icu" | "dialysis";
export type ShelfStatus = "healthy" | "low" | "near" | "expired";

export const STORES: { id: StoreId; name: string; keeper: string; blurb: string }[] = [
  { id: "central", name: "Central store", keeper: "Ramesh Gowda", blurb: "General consumables for every ward" },
  { id: "ot", name: "OT store", keeper: "Lokesh Naidu", blurb: "Sutures, drapes and theatre consumables" },
  { id: "icu", name: "ICU sub-store", keeper: "Sister Jyothi Pai", blurb: "Lines, circuits and critical-care items" },
  { id: "dialysis", name: "Dialysis sub-store", keeper: "Imran Sait", blurb: "Dialysers, bloodlines and concentrates" },
];

export interface ShelfBatch {
  batch: string;
  qty: number;
  expiry: string;
}

export interface ShelfItem {
  id: string;
  store: StoreId;
  name: string;
  unit: string;
  stock: number;
  par: number;
  dailyUse: number;
  unitCost: number;
  status: ShelfStatus;
  vendor: string;
  batches: ShelfBatch[];
  /** Wards or stores that use this item (transfer targets). */
  usedBy: string[];
  /** 14 days: 7 past (with actual use) and 7 ahead. */
  forecast: { day: string; low: number; high: number; mid: number; actual?: number }[];
  /** Protective items: consumption is shown for information only and never scored (BR-19). */
  protective?: boolean;
}

type Row = [name: string, unit: string, stock: number, par: number, dailyUse: number, unitCost: number, status?: ShelfStatus, protective?: boolean];

const VENDORS = ["Kaveri Surgicals", "Malnad Medisupplies", "Deccan Lifecare", "Tungabhadra Healthcare Supplies", "Nandi Medical Agencies"];
const TRANSFER: Record<StoreId, string[]> = {
  central: ["Ward 3B", "Ward 4A", "Emergency", "OT store"],
  ot: ["Day-care OT", "Cath lab", "Emergency"],
  icu: ["CCU", "Emergency", "Ward 4A step-down"],
  dialysis: ["ICU sub-store (bedside dialysis)", "Ward 4A"],
};

const seed: Record<StoreId, Row[]> = {
  central: [
    ["Nitrile gloves, size M", "boxes", 38, 120, 26, 340, "low", true],
    ["Nitrile gloves, size L", "boxes", 96, 80, 14, 340, undefined, true],
    ["3-ply surgical masks", "boxes", 140, 100, 12, 110, undefined, true],
    ["N95 respirators", "pieces", 620, 400, 35, 42, undefined, true],
    ["Syringe 5 ml with needle", "pieces", 4200, 3000, 380, 3.2],
    ["Syringe 10 ml with needle", "pieces", 2600, 2000, 210, 4.1],
    ["IV cannula 20G", "pieces", 310, 900, 130, 48, "low"],
    ["IV cannula 22G", "pieces", 1150, 700, 85, 48],
    ["IV infusion set", "pieces", 1800, 1200, 160, 22],
    ["Normal saline 500 ml", "bottles", 1150, 800, 68, 32],
    ["Ringer lactate 500 ml", "bottles", 760, 600, 42, 38],
    ["Dextrose 5% 500 ml", "bottles", 420, 300, 18, 34, "near"],
    ["Urinary catheter 16 Fr", "pieces", 240, 150, 11, 96],
    ["Urine collection bag", "pieces", 380, 250, 20, 38],
    ["Gauze swabs, sterile", "packs", 2100, 1500, 170, 9],
    ["Crepe bandage 10 cm", "rolls", 540, 400, 30, 46],
    ["Micropore tape 1 inch", "rolls", 460, 300, 28, 41],
    ["Alcohol hand rub 500 ml", "bottles", 210, 180, 16, 165, undefined, true],
    ["Povidone-iodine 500 ml", "bottles", 64, 60, 5, 210, "expired"],
    ["Spirit swabs", "boxes", 330, 200, 22, 55],
    ["Glucometer strips", "boxes", 120, 90, 9, 780, "near"],
    ["Blood collection tubes, EDTA", "packs", 190, 140, 12, 420],
    ["Disposable gowns", "pieces", 880, 600, 55, 85, undefined, true],
    ["Oxygen masks, adult", "pieces", 260, 180, 13, 74],
  ],
  ot: [
    ["Polyglactin suture 2-0", "boxes", 44, 30, 3, 3250],
    ["Polypropylene suture 3-0", "boxes", 9, 24, 2.5, 3900, "low"],
    ["Silk suture 2-0", "boxes", 28, 20, 1.5, 1450],
    ["Skin stapler", "pieces", 62, 40, 4, 640],
    ["Surgical drape set, major", "sets", 85, 60, 7, 520],
    ["Sterile surgical gloves 7.0", "pairs", 520, 400, 46, 38, undefined, true],
    ["Sterile surgical gloves 7.5", "pairs", 610, 400, 52, 38, undefined, true],
    ["Diathermy pencil", "pieces", 74, 50, 6, 290],
    ["Suction tubing set", "pieces", 130, 90, 9, 120],
    ["Bone cement 40 g", "packs", 18, 12, 1.2, 4600, "near"],
    ["Endotracheal tube 7.5", "pieces", 96, 60, 5, 185],
    ["Spinal needle 25G", "pieces", 140, 90, 8, 160],
    ["Surgical blades no. 22", "boxes", 36, 20, 1.4, 480],
    ["Haemostatic sponge", "pieces", 22, 30, 2, 890, "expired"],
  ],
  icu: [
    ["Central venous catheter kit", "kits", 26, 18, 1.6, 2850],
    ["Arterial line kit", "kits", 31, 20, 1.8, 1320],
    ["Ventilator circuit, adult", "sets", 42, 30, 3, 760],
    ["Closed suction catheter", "pieces", 12, 40, 5, 540, "low"],
    ["HME filter", "pieces", 120, 80, 9, 145],
    ["Infusion pump syringe 50 ml", "pieces", 480, 300, 42, 28],
    ["Pressure transducer set", "sets", 38, 24, 2.2, 980],
    ["ECG electrodes", "packs", 150, 100, 11, 190],
    ["Enteral feeding bag", "pieces", 210, 150, 16, 88, "near"],
    ["Nasogastric tube 16 Fr", "pieces", 130, 80, 7, 62],
    ["Blood gas syringes", "pieces", 340, 240, 28, 54],
    ["Chlorhexidine dressing", "pieces", 190, 120, 12, 310],
  ],
  dialysis: [
    ["Hollow-fibre dialyser 1.8 m²", "pieces", 260, 180, 14, 720],
    ["Hollow-fibre dialyser 1.5 m²", "pieces", 140, 100, 7, 690],
    ["Bloodline set, adult", "sets", 310, 220, 21, 240],
    ["Fistula needle 16G", "pairs", 520, 400, 42, 46],
    ["Acid concentrate 10 L", "cans", 34, 90, 12, 380, "low"],
    ["Bicarbonate cartridge", "pieces", 240, 160, 21, 210],
    ["Heparin 5,000 IU vial", "vials", 180, 120, 14, 86, "near"],
    ["Dialysis catheter kit", "kits", 16, 10, 0.6, 3400],
    ["Transducer protector", "pieces", 620, 400, 42, 18],
    ["Citric acid disinfectant 5 L", "cans", 28, 18, 1.5, 560],
  ],
};

const DAY = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
// Deterministic wobble so the charts are stable between renders.
const wob = (i: number, k: number) => Math.sin(i * 1.7 + k * 0.9) * 0.5 + Math.cos(i * 0.6 + k) * 0.3;

function build(store: StoreId, row: Row, n: number): ShelfItem {
  const [name, unit, stock, par, dailyUse, unitCost, status = "healthy", protective] = row;
  const code = name.replace(/[^A-Za-z]/g, "").slice(0, 3).toUpperCase();
  const first = Math.max(1, Math.round(stock * (status === "expired" ? 0.45 : status === "near" ? 0.6 : 0.35)));
  const firstExpiry = status === "expired" ? -6 - (n % 5) : status === "near" ? 18 + ((n * 7) % 40) : 190 + ((n * 37) % 200);
  const batches: ShelfBatch[] = [
    { batch: `${code}-${4100 + n * 13}`, qty: first, expiry: daysAgo(-firstExpiry) },
    { batch: `${code}-${4400 + n * 17}`, qty: stock - first, expiry: daysAgo(-(420 + ((n * 53) % 260))) },
  ];
  const today = new Date().getDay(); // 0 = Sunday
  const forecast = Array.from({ length: 14 }, (_, i) => {
    const offset = i - 7;
    const mid = dailyUse * (1 + wob(i, n) * 0.12 + (i >= 7 ? 0.04 * (i - 7) * (n % 3 === 0 ? 1 : 0.3) : 0));
    const band = mid * 0.16 + dailyUse * 0.05;
    const actual = i < 7 ? mid + wob(i + 3, n + 5) * band * (n % 6 === 0 ? 1.7 : 1.05) : undefined;
    const r = (v: number) => (dailyUse < 10 ? Math.round(v * 10) / 10 : Math.round(v));
    return { day: offset === 0 ? "Today" : DAY[(((today + offset + 6) % 7) + 7) % 7], low: r(mid - band), high: r(mid + band), mid: r(mid), actual: actual === undefined ? undefined : r(Math.max(0, actual)) };
  });
  return { id: `${store}-${String(n + 1).padStart(2, "0")}`, store, name, unit, stock, par, dailyUse, unitCost, status, vendor: VENDORS[(n + name.length) % VENDORS.length], batches, usedBy: TRANSFER[store], forecast, protective };
}

export const shelfItems: ShelfItem[] = (Object.keys(seed) as StoreId[]).flatMap((store) => seed[store].map((row, n) => build(store, row, n)));

/* ------------------------------------------------------------------------------------------ */
/* STOCK-02: implant vault (25 units on consignment)                                           */
/* ------------------------------------------------------------------------------------------ */

export type ImplantStatus = "stock" | "used" | "billed" | "reported";
export type ImplantKind = "valve" | "stent" | "joint" | "cochlear";

export interface ImplantUnit {
  serial: string;
  kind: ImplantKind;
  name: string;
  vendor: string;
  value: number;
  /** Seed status. The live status is the shared fact K.implantStatus(serial). */
  status: ImplantStatus;
  /** Shared patient, when the unit is used on or reserved for one of the 40. */
  patientId?: string;
  /** Other patients (not among the 40 shared ones). */
  patientName?: string;
  procedure?: string;
  usedAt?: string;
  reservedFor?: string;
}

export const IMPLANT_KINDS: { id: ImplantKind; label: string; vendor: string }[] = [
  { id: "valve", label: "Heart valves", vendor: "Cardiva Lifesciences" },
  { id: "stent", label: "Coronary stents", vendor: "Stentora Medical" },
  { id: "joint", label: "Joint replacement systems", vendor: "OrthoNova Implants" },
  { id: "cochlear", label: "Cochlear implants", vendor: "Auralis Hearing" },
];

const valve = (serial: string, name: string, extra: Partial<ImplantUnit> = {}): ImplantUnit => ({ serial, kind: "valve", name, vendor: "Cardiva Lifesciences", value: 185000, status: "stock", ...extra });
const stent = (serial: string, name: string, extra: Partial<ImplantUnit> = {}): ImplantUnit => ({ serial, kind: "stent", name, vendor: "Stentora Medical", value: 28500, status: "stock", ...extra });
const joint = (serial: string, name: string, extra: Partial<ImplantUnit> = {}): ImplantUnit => ({ serial, kind: "joint", name, vendor: "OrthoNova Implants", value: 142000, status: "stock", ...extra });

export const implants: ImplantUnit[] = [
  // 8 heart valves
  valve("HV-MIT-27-0142", "Mechanical mitral valve, 27 mm", { status: "used", patientName: "Shivaram Hegde", procedure: "Mitral valve replacement · OT 2 · Dr Arjun Menon's team", usedAt: hoursAgo(26) }),
  valve("HV-MIT-29-0118", "Mechanical mitral valve, 29 mm"),
  valve("HV-MIT-31-0096", "Mechanical mitral valve, 31 mm"),
  valve("HV-AOR-21-0205", "Mechanical aortic valve, 21 mm", { status: "reported", patientName: "Girija Bai", procedure: "Aortic valve replacement", usedAt: daysAgo(6) }),
  valve("HV-AOR-23-0211", "Mechanical aortic valve, 23 mm"),
  valve("HV-AOR-23-0212", "Mechanical aortic valve, 23 mm"),
  valve("HV-TIS-25-0067", "Tissue aortic valve, 25 mm"),
  valve("HV-TIS-27-0071", "Tissue mitral valve, 27 mm", { status: "reported", patientName: "Narasimha Rao", procedure: "Mitral valve replacement", usedAt: daysAgo(11) }),
  // 10 stents
  stent("DES-30-18-0457", "Drug-eluting stent 3.0 × 18 mm", { status: "billed", patientId: "P013", procedure: "Primary angioplasty · Cath lab", usedAt: hoursAgo(8) }),
  stent("DES-27-23-0461", "Drug-eluting stent 2.75 × 23 mm", { status: "used", patientId: "P013", procedure: "Primary angioplasty · Cath lab", usedAt: hoursAgo(8) }),
  stent("DES-30-18-0458", "Drug-eluting stent 3.0 × 18 mm"),
  stent("DES-30-23-0462", "Drug-eluting stent 3.0 × 23 mm"),
  stent("DES-35-18-0470", "Drug-eluting stent 3.5 × 18 mm", { status: "reported", patientId: "P031", procedure: "Elective angioplasty", usedAt: daysAgo(42) }),
  stent("DES-35-23-0473", "Drug-eluting stent 3.5 × 23 mm"),
  stent("DES-25-15-0449", "Drug-eluting stent 2.5 × 15 mm"),
  stent("DES-25-28-0452", "Drug-eluting stent 2.5 × 28 mm"),
  stent("DES-40-15-0480", "Drug-eluting stent 4.0 × 15 mm", { status: "reported", patientName: "Lingaraju K", procedure: "Elective angioplasty", usedAt: daysAgo(4) }),
  stent("DES-27-33-0466", "Drug-eluting stent 2.75 × 33 mm"),
  // 5 joints
  joint("JNT-TKR-2291-07", "Total knee system, right, size 5", { patientId: "P007", reservedFor: "Today's OT list: right total knee replacement" }),
  joint("JNT-TKR-2291-08", "Total knee system, left, size 4"),
  joint("JNT-TKR-2288-03", "Total knee system, left, size 5", { status: "reported", patientId: "P040", procedure: "Left total knee replacement", usedAt: daysAgo(43) }),
  joint("JNT-THR-1876-02", "Total hip system, uncemented, size 52"),
  joint("JNT-HEM-1876-05", "Bipolar hip prosthesis, left, size 47", { patientId: "P008", reservedFor: "Today's OT list: left hemiarthroplasty" }),
  // 2 cochlear implants
  { serial: "CI-AUR-0031-A", kind: "cochlear", name: "Cochlear implant system with sound processor", vendor: "Auralis Hearing", value: 535000, status: "stock" },
  { serial: "CI-AUR-0031-B", kind: "cochlear", name: "Cochlear implant system with sound processor", vendor: "Auralis Hearing", value: 535000, status: "stock", patientId: "P038", reservedFor: "Candidate under ENT evaluation" },
];

export const IMPLANT_STEPS: { id: ImplantStatus; label: string }[] = [
  { id: "stock", label: "In stock" },
  { id: "used", label: "Used in OT" },
  { id: "billed", label: "Billed" },
  { id: "reported", label: "Reported to vendor" },
];

/* ------------------------------------------------------------------------------------------ */
/* STOCK-03: item master clean-up                                                              */
/* ------------------------------------------------------------------------------------------ */

export interface DuplicateGroup {
  id: string;
  standardName: string;
  standardUnit: string;
  itemClass: string;
  confidence: number;
  reason: string;
  entries: { code: string; name: string; unit: string; stock: number; lastUsed: string }[];
}

export const duplicateGroups: DuplicateGroup[] = [
  {
    id: "dup-gloves-m", standardName: "Gloves, examination, nitrile, powder-free, size M", standardUnit: "Box of 100", itemClass: "Protective equipment · gloves", confidence: 97,
    reason: "Same material, size and pack. The five entries differ only in spelling, word order and the unit typed in.",
    entries: [
      { code: "CS-00418", name: "Nitrile Gloves M", unit: "Box", stock: 22, lastUsed: hoursAgo(3) },
      { code: "CS-01177", name: "GLOVES NITRILE (MEDIUM)", unit: "Pkt of 100", stock: 9, lastUsed: daysAgo(2) },
      { code: "CS-02093", name: "Glove Nitryl Med.", unit: "Box", stock: 4, lastUsed: daysAgo(9) },
      { code: "OT-00231", name: "Exam gloves nitrile - M size", unit: "100 pcs", stock: 3, lastUsed: daysAgo(1) },
      { code: "IC-00087", name: "Nitrile glove size M powder free", unit: "Nos", stock: 0, lastUsed: daysAgo(31) },
    ],
  },
  {
    id: "dup-cannula-20", standardName: "IV cannula, 20G, with injection port", standardUnit: "Piece", itemClass: "Vascular access", confidence: 94,
    reason: "Same gauge and type. “Venflon” and “Intracath” are how staff refer to a cannula, not different items.",
    entries: [
      { code: "CS-00102", name: "IV Cannula 20G", unit: "Nos", stock: 210, lastUsed: hoursAgo(1) },
      { code: "CS-01840", name: "I.V. CANULA 20 G (PINK)", unit: "Piece", stock: 60, lastUsed: daysAgo(1) },
      { code: "ER-00044", name: "Venflon 20", unit: "Nos", stock: 28, lastUsed: daysAgo(3) },
      { code: "IC-00151", name: "Intracath 20g w/ port", unit: "Each", stock: 12, lastUsed: daysAgo(6) },
    ],
  },
  {
    id: "dup-ns-500", standardName: "Sodium chloride 0.9% infusion, 500 ml", standardUnit: "Bottle", itemClass: "IV fluids", confidence: 96,
    reason: "Same fluid and volume. “NS”, “normal saline” and “sodium chloride 0.9%” are the same item.",
    entries: [
      { code: "CS-00033", name: "Normal Saline 500ml", unit: "Bottle", stock: 840, lastUsed: hoursAgo(1) },
      { code: "CS-00921", name: "NS 0.9% 500 ML", unit: "Btl", stock: 190, lastUsed: daysAgo(1) },
      { code: "CS-01566", name: "Sod. Chloride 0.9% inf 500ml", unit: "Nos", stock: 96, lastUsed: daysAgo(4) },
      { code: "DL-00012", name: "N/S 500", unit: "Bottle", stock: 24, lastUsed: daysAgo(2) },
    ],
  },
  {
    id: "dup-syringe-5", standardName: "Syringe, 5 ml, with 23G needle", standardUnit: "Piece", itemClass: "Syringes and needles", confidence: 92,
    reason: "Same volume and needle. One entry is stocked by the box of 100, so its unit is converted to pieces.",
    entries: [
      { code: "CS-00057", name: "Syringe 5ml with needle", unit: "Nos", stock: 3600, lastUsed: hoursAgo(1) },
      { code: "CS-01210", name: "5 CC SYRINGE W/N", unit: "Box of 100", stock: 5, lastUsed: daysAgo(2) },
      { code: "OT-00310", name: "Disposable syringe 5 ml", unit: "Piece", stock: 100, lastUsed: daysAgo(5) },
    ],
  },
  {
    id: "dup-mask-3ply", standardName: "Mask, surgical, 3-ply, ear loop", standardUnit: "Box of 50", itemClass: "Protective equipment · masks", confidence: 93,
    reason: "Same mask type and pack size. The entries differ in spelling and in “face mask” against “surgical mask”.",
    entries: [
      { code: "CS-00402", name: "3 Ply Surgical Mask", unit: "Box", stock: 96, lastUsed: hoursAgo(2) },
      { code: "CS-01733", name: "FACE MASK 3PLY (EARLOOP)", unit: "Box of 50", stock: 38, lastUsed: daysAgo(1) },
      { code: "OT-00275", name: "Surgical mask three ply", unit: "Pkt", stock: 6, lastUsed: daysAgo(7) },
    ],
  },
  {
    id: "dup-suture-vicryl", standardName: "Suture, polyglactin 910, 2-0, 90 cm, round-body needle", standardUnit: "Box of 12", itemClass: "Sutures · absorbable", confidence: 84,
    reason: "Same material, size and needle type by description. Check the needle length on the third entry before merging.",
    entries: [
      { code: "OT-00064", name: "Polyglactin 2-0 RB", unit: "Box of 12", stock: 30, lastUsed: hoursAgo(5) },
      { code: "OT-00398", name: "Polyglactin 910 suture 2/0 round body", unit: "Box", stock: 11, lastUsed: daysAgo(3) },
      { code: "CS-02240", name: "Absorbable suture 2-0 (polyglactin)", unit: "Foil", stock: 36, lastUsed: daysAgo(12) },
    ],
  },
];

/* ------------------------------------------------------------------------------------------ */
/* STOCK-05: scoring, league and the "Monsoon dengue surge" drill                              */
/* ------------------------------------------------------------------------------------------ */

export const POINTS_FOR = [
  { icon: "Target", title: "Forecast accuracy", text: "Actual use lands inside the forecast band for the week.", points: "+20 per item group" },
  { icon: "Hourglass", title: "₹ of expiry avoided", text: "Near-expiry stock is transferred to a ward that uses it, or returned, before it expires.", points: "+1 per ₹1,000" },
  { icon: "ScanLine", title: "Implant reconciliation", text: "Every implant used in OT is billed and reported to the vendor.", points: "+15 per unit" },
  { icon: "CalendarCheck", title: "Orders placed in time", text: "Purchase orders raised before the item reaches its reorder level.", points: "+10 per order" },
];

export const NEVER_POINTS_FOR = ["Using fewer gloves, masks or other protective items", "Switching to cheaper substitutes", "Issuing less than a ward has indented"];

/** Shown for information only: never scored. */
export const consumptionInfo = [
  { item: "Gloves (pairs) per major surgery", value: "14", note: "Hospital norm 12 to 16" },
  { item: "Masks per staff member per shift", value: "2.1", note: "Hospital norm 2 or more" },
  { item: "Hand rub (ml) per patient-day, ICU", value: "62", note: "Higher is better" },
];

export const scoreStrip = { expiryAvoided: 184000, forecastAccuracy: 86, posOnTime: 91, otDelaysForStock: 0, expiryTrend: [92, 110, 121, 138, 150, 171, 184], accuracyTrend: [78, 80, 79, 83, 84, 85, 86] };

export const storeLeague = [
  { team: "ICU sub-store", score: 1240, trend: "up" as const, note: "Zero stock-outs for 21 days" },
  { team: "Central store", score: 1185, trend: "up" as const, note: "₹84,000 expiry avoided" },
  { team: "Dialysis sub-store", score: 1020, trend: "flat" as const, note: "Forecast accuracy 88%" },
  { team: "OT store", score: 965, trend: "down" as const, note: "2 expired items on the shelf" },
];

export const wardIndentLeague = [
  { ward: "Ward 4A", accuracy: 94 },
  { ward: "ICU", accuracy: 91 },
  { ward: "Ward 3B", accuracy: 87 },
  { ward: "Emergency", accuracy: 79 },
  { ward: "Paediatric ward", accuracy: 76 },
];

export interface DrillItem {
  id: string;
  name: string;
  unit: string;
  /** Par level before the surge (the baseline run keeps this for all 5 days). */
  basePar: number;
  step: number;
  max: number;
  unitCost: number;
  /** Short shelf life: stock above the day's need is partly lost to expiry. */
  perishable: number;
  /** Actual demand on each of the 5 days. */
  demand: number[];
}

export const drill = {
  title: "Monsoon dengue surge",
  days: [
    { label: "Day 1", headline: "First heavy rains. Fever OPD is up 20%.", hint: "Demand is close to normal. Do not over-stock yet." },
    { label: "Day 2", headline: "12 dengue admissions overnight. District alert issued.", hint: "IV fluids and test kits are forecast to rise 50 to 70%." },
    { label: "Day 3", headline: "Ward 4A converted to a fever ward. Platelet counts falling.", hint: "Platelet kit demand is forecast to double. Fluids near 2× normal." },
    { label: "Day 4", headline: "Peak day. 31 dengue inpatients, 6 in ICU.", hint: "Everything peaks today: plan for 2.3 to 2.8× normal." },
    { label: "Day 5", headline: "Admissions easing. Discharges begin.", hint: "Demand is forecast to fall by a third. Kits left over will expire." },
  ],
  items: [
    { id: "rl", name: "Ringer lactate 500 ml", unit: "bottles", basePar: 60, step: 10, max: 220, unitCost: 38, perishable: 0, demand: [52, 88, 118, 152, 104] },
    { id: "ns", name: "Normal saline 500 ml", unit: "bottles", basePar: 90, step: 10, max: 260, unitCost: 32, perishable: 0, demand: [78, 112, 150, 186, 128] },
    { id: "plt", name: "Platelet apheresis kits", unit: "kits", basePar: 4, step: 1, max: 20, unitCost: 7800, perishable: 0.5, demand: [3, 5, 9, 12, 7] },
    { id: "ns1", name: "Dengue NS1 rapid test kits", unit: "tests", basePar: 40, step: 10, max: 240, unitCost: 310, perishable: 0.15, demand: [44, 82, 126, 148, 92] },
    { id: "pcm", name: "Paracetamol 1 g infusion", unit: "bottles", basePar: 30, step: 5, max: 120, unitCost: 46, perishable: 0, demand: [26, 41, 58, 72, 49] },
  ] satisfies DrillItem[] as DrillItem[],
};
