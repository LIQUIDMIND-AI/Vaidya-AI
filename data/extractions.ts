import type { ExtractedField } from "@/lib/adapters/ai";

// Prepared document-scan results for registration (FD-04), keyed by sample image id.
// The confidence tag tells the front desk which fields to check against the paper.
const f = (name: string, value: string, confidence: ExtractedField["confidence"] = "high"): ExtractedField => ({ name, value, confidence });

export const extractions: Record<string, ExtractedField[]> = {
  "id-new": [
    f("Full name", "Nandini Deshpande"),
    f("Date of birth", "22-08-1988"),
    f("Sex", "Female"),
    f("ID number (masked)", "XXXX XXXX 4821"),
    f("Mobile", "98802 6XX45", "medium"),
    f("Address", "No. 14, 3rd Cross, Jayanagar 4th Block, Bengaluru 560011", "medium"),
  ],
  "ins-new": [
    f("Insurer", "Meridian General Insurance"),
    f("Policy number", "MGI/HL/9204418"),
    f("Member ID", "MG-55-218834-01", "medium"),
    f("Valid till", "31-03-2027"),
    f("Sum insured", "₹5,00,000"),
    f("TPA", "ClearPath TPA"),
  ],
  "lab-new": [
    f("Report date", "14-10-2026"),
    f("Lab", "Northgate Diagnostics"),
    f("TSH", "6.8 mIU/L (high)"),
    f("Haemoglobin", "11.2 g/dL (low)"),
    f("Vitamin D (25-OH)", "18 ng/mL (low)"),
    f("Past diagnosis", "Hypothyroidism", "medium"),
    f("Current medicine (handwritten)", "Levothyroxine 50 mcg once daily", "low"),
  ],
  "id-dup": [
    f("Full name", "Ravi Shankar K"),
    f("Date of birth", "14-03-1975"),
    f("Sex", "Male"),
    f("ID number (masked)", "XXXX XXXX 7306"),
    f("Mobile", "98860 4XX27"),
    f("Address", "22, Temple Street, Malleshwaram, Bengaluru 560003", "medium"),
  ],
  "lab-dup": [
    f("Report date", "18-09-2026"),
    f("Lab", "Northgate Diagnostics"),
    f("HbA1c", "8.1 % (high)"),
    f("Fasting glucose", "162 mg/dL (high)"),
    f("Creatinine", "0.9 mg/dL"),
    f("Current medicine (handwritten)", "Metformin 1 g twice daily", "low"),
  ],
};
