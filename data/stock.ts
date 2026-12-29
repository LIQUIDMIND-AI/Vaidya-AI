// Pharmacy stock (PH-02). 30 items: exactly 5 expire within 90 days, 3 are likely to run out
// within 7 days, and 4 are imported devices. All vendors and batches are invented.
import { daysAgo } from "@/lib/format";

export interface StockItem {
  id: string;
  name: string;
  generic?: string;
  category: string;
  stock: number;
  unit: string;
  reorderLevel: number;
  dailyUse: number;
  expiry: string;
  batch: string;
  imported?: boolean;
  location?: string;
  /** Cost per unit in rupees (illustrative). */
  unitCost?: number;
  vendor?: string;
}

const inDays = (d: number) => daysAgo(-d);

type Row = [name: string, generic: string | undefined, category: string, stock: number, unit: string, reorder: number, dailyUse: number, expiryDays: number, batch: string, location: string, unitCost: number, vendor: string, imported?: boolean];

const rows: Row[] = [
  // Near expiry (5): within 90 days
  ["Cefrizone 1 g injection", "Ceftriaxone 1 g", "Antibiotic", 140, "vials", 80, 9, 21, "CFZ-1187", "Rack B2 · Shelf 3", 62, "Sahyadri Pharma Distributors"],
  ["Insulin glargine 100 IU/ml", "Insulin glargine", "High-alert · cold chain", 46, "pens", 20, 2, 34, "IGL-0932", "Cold room · Fridge 2", 540, "Deccan Lifecare"],
  ["Azinova 500 tablet", "Azithromycin 500 mg", "Antibiotic", 620, "tablets", 300, 22, 48, "AZN-4410", "Rack A4 · Shelf 1", 11, "Sahyadri Pharma Distributors"],
  ["Enoxaparin 40 mg prefilled syringe", "Enoxaparin 40 mg", "High-alert · anticoagulant", 96, "syringes", 60, 7, 63, "ENX-2075", "Rack C1 · Shelf 2", 310, "Deccan Lifecare"],
  ["Ondansetron 4 mg injection", "Ondansetron 4 mg", "Anti-emetic", 210, "ampoules", 100, 8, 82, "OND-3318", "Rack B3 · Shelf 4", 14, "Malnad Medisupplies"],
  // Low stock (3): under 7 days of cover
  ["Febrinil 650 tablet", "Paracetamol 650 mg", "Analgesic", 480, "tablets", 1200, 160, 410, "FBN-7702", "Rack A1 · Shelf 1", 1.4, "Sahyadri Pharma Distributors"],
  ["Ringer lactate 500 ml", "Ringer lactate", "IV fluid", 130, "bottles", 300, 42, 520, "RL-5529", "Bulk store · Bay 2", 38, "Deccan Lifecare"],
  ["Coaguwar 2 tablet", "Warfarin 2 mg", "High-alert · anticoagulant", 54, "tablets", 150, 12, 300, "CGW-1146", "Rack C1 · Shelf 1", 3.2, "Sahyadri Pharma Distributors"],
  // Imported devices (4)
  ["Syringe infusion pump", undefined, "Imported device", 6, "units", 4, 0.1, 1460, "HMG-SP-2291", "Biomedical cage · A", 68000, "Helvion Medical GmbH", true],
  ["Drug-eluting coronary stent 3.0 × 18 mm", undefined, "Imported device", 22, "units", 12, 0.9, 540, "CVD-DES-0457", "Cath lab vault", 28500, "Corvanta Devices Pte", true],
  ["Hollow-fibre dialyser 1.8 m²", undefined, "Imported device", 260, "units", 150, 14, 620, "NPT-HF-6120", "Dialysis sub-store", 720, "Nephrotek Co.", true],
  ["Cochlear implant system", undefined, "Imported device", 2, "units", 1, 0.03, 900, "AUR-CI-0031", "Implant vault", 535000, "Auralis Hearing AG", true],
  // Healthy
  ["Glycimet 500 tablet", "Metformin 500 mg", "Anti-diabetic", 4200, "tablets", 1500, 180, 430, "GLY-8841", "Rack A2 · Shelf 2", 1.1, "Sahyadri Pharma Distributors"],
  ["Glimera 2 tablet", "Glimepiride 2 mg", "Anti-diabetic · LASA", 1300, "tablets", 500, 46, 390, "GLM-2260", "Rack A6 · Shelf 2", 2.6, "Sahyadri Pharma Distributors"],
  ["Moxiguard 625 tablet", "Amoxicillin-clavulanate 625 mg", "Antibiotic", 1900, "tablets", 800, 85, 280, "MXG-5093", "Rack A4 · Shelf 2", 9.5, "Sahyadri Pharma Distributors"],
  ["Lipivance 20 tablet", "Atorvastatin 20 mg", "Statin", 2600, "tablets", 900, 70, 510, "LPV-3377", "Rack A3 · Shelf 1", 3.8, "Malnad Medisupplies"],
  ["Tensolite 5 tablet", "Amlodipine 5 mg", "Anti-hypertensive · LASA", 2100, "tablets", 800, 64, 470, "TNS-9015", "Rack A3 · Shelf 3", 1.7, "Malnad Medisupplies"],
  ["Telsafe 40 tablet", "Telmisartan 40 mg", "Anti-hypertensive · LASA", 1750, "tablets", 700, 58, 455, "TLS-6642", "Rack A7 · Shelf 1", 4.2, "Malnad Medisupplies"],
  ["Gastropan 40 tablet", "Pantoprazole 40 mg", "Antacid", 3100, "tablets", 1000, 120, 365, "GSP-7120", "Rack A2 · Shelf 4", 2.9, "Sahyadri Pharma Distributors"],
  ["Clotgard 75 tablet", "Clopidogrel 75 mg", "Anti-platelet", 1400, "tablets", 500, 38, 400, "CLG-4486", "Rack C1 · Shelf 3", 4.6, "Deccan Lifecare"],
  ["Thyrobal 50 tablet", "Levothyroxine 50 mcg", "Thyroid", 1600, "tablets", 400, 30, 330, "THB-1904", "Rack A5 · Shelf 2", 1.3, "Malnad Medisupplies"],
  ["Paracetamol 1 g/100 ml infusion", "Paracetamol 1 g IV", "Analgesic", 340, "bottles", 150, 26, 240, "PCM-2291", "Rack B1 · Shelf 2", 46, "Deccan Lifecare"],
  ["Normal saline 0.9% 500 ml", "Sodium chloride 0.9%", "IV fluid", 1150, "bottles", 400, 68, 600, "NS-8830", "Bulk store · Bay 1", 32, "Deccan Lifecare"],
  ["Piperacillin-tazobactam 4.5 g", "Piperacillin-tazobactam", "Antibiotic · restricted", 180, "vials", 80, 9, 310, "PTZ-2764", "Rack B2 · Shelf 1", 285, "Sahyadri Pharma Distributors"],
  ["Meropenem 1 g injection", "Meropenem 1 g", "Antibiotic · restricted", 150, "vials", 60, 6, 350, "MRP-3391", "Rack B2 · Shelf 2", 410, "Sahyadri Pharma Distributors"],
  ["Potassium chloride 15% ampoule", "Potassium chloride", "High-alert · electrolyte", 240, "ampoules", 100, 9, 480, "KCL-5512", "High-alert locker", 9, "Malnad Medisupplies"],
  ["Noradrenaline 4 mg/4 ml", "Noradrenaline", "High-alert · vasopressor", 190, "ampoules", 80, 10, 220, "NAD-6027", "High-alert locker", 58, "Deccan Lifecare"],
  ["Salbutamol respirator solution", "Salbutamol 5 mg/ml", "Respiratory", 160, "bottles", 60, 7, 290, "SLB-4175", "Rack B4 · Shelf 1", 24, "Malnad Medisupplies"],
  ["Furosemide 40 mg tablet", "Furosemide 40 mg", "Diuretic", 2400, "tablets", 800, 75, 520, "FRS-7781", "Rack A5 · Shelf 4", 0.9, "Malnad Medisupplies"],
  ["Erythropoietin 4,000 IU", "Erythropoietin", "Cold chain", 85, "syringes", 40, 5, 150, "EPO-3049", "Cold room · Fridge 1", 620, "Deccan Lifecare"],
];

export const stockItems: StockItem[] = rows.map(([name, generic, category, stock, unit, reorderLevel, dailyUse, expiryDays, batch, location, unitCost, vendor, imported], i) => ({
  id: `stk-${String(i + 1).padStart(2, "0")}`,
  name,
  generic,
  category,
  stock,
  unit,
  reorderLevel,
  dailyUse,
  expiry: inDays(expiryDays),
  batch,
  imported,
  location,
  unitCost,
  vendor,
}));
