import type { CodeSuggestion } from "@/lib/adapters/ai";

// Prepared code suggestions (INS-04), keyed by claim id. Codes are for demonstration only:
// the coder accepts or changes every one.
export const codeSuggestions: Record<string, CodeSuggestion[]> = {
  "CLM-1010": [
    { code: "J18.1", system: "ICD-10", description: "Lobar pneumonia, unspecified organism", reason: "Principal diagnosis. The summary names the lobe and no organism was grown.", quote: "community-acquired pneumonia of the right lower lobe; sputum culture showed no growth", confidence: 0.94 },
    { code: "Z88.2", system: "ICD-10", description: "Allergy status to sulfonamides", reason: "Recorded allergy that affected antibiotic choice. Secondary code.", quote: "Known allergy: sulfonamides (rash)", confidence: 0.88 },
    { code: "J44.1", system: "ICD-10", description: "COPD with acute exacerbation", reason: "Weak evidence: the summary mentions an ex-smoker with wheeze, but COPD is not a stated diagnosis.", quote: "ex-smoker; occasional wheeze treated with salbutamol nebulisation", confidence: 0.41 },
    { code: "CP-MED-114", system: "Package", description: "Pneumonia, ward management (5 days, non-ICU)", reason: "Ward stay of 5 days without ICU or ventilation matches this ClearPath medical package.", quote: "5-day ward stay; oxygen by nasal prongs for 36 hours; no ICU admission", confidence: 0.86 },
  ],
  "CLM-1012": [
    { code: "I50.22", system: "ICD-10", description: "Chronic systolic heart failure, acute on chronic", reason: "Principal diagnosis. Echo shows reduced ejection fraction with acute decompensation.", quote: "acute decompensated heart failure with ejection fraction 32%", confidence: 0.92 },
    { code: "I10", system: "ICD-10", description: "Essential hypertension", reason: "Documented comorbidity on treatment.", quote: "known hypertensive on ramipril", confidence: 0.9 },
    { code: "MG-029", system: "Package", description: "Congestive heart failure: medical management", reason: "Matches the pre-authorised PM-JAY-style medical package for this admission.", quote: "managed with IV diuretics; weight down 3.2 kg; no ICU stay", confidence: 0.89 },
  ],
};
