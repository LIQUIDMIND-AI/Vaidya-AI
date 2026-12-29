// Dietician workspace (DIET-01, DIET-02). All people, values and menus are invented.
import { hoursAgo } from "@/lib/format";

/* ------------------------------------------------------------------------------------------ */
/* DIET-01: nutrition screening list                                                           */
/* ------------------------------------------------------------------------------------------ */

export type FoodHabit = "Vegetarian" | "Non-vegetarian" | "Eggetarian" | "Jain vegetarian";

export interface ScreeningSeed {
  id: string;
  /** One of the 40 shared patients, when the admission is one of them. */
  patientId?: string;
  /** Other new admissions (not among the 40 shared patients). */
  extra?: { name: string; age: number; sex: "M" | "F"; ward: string; bed: string; diagnosis: string; doctor: string };
  /** Admission time used for the 24-hour clock. Shared patients use their own admission time. */
  admittedAt?: string;
  habit: FoodHabit;
  /** What the admitting nurse already noted, shown before screening. */
  nurseNote: string;
  /** Seeded as already screened (so the list shows all three states). */
  screened?: { at: string; score: number };
  /** Answers Vaidya pre-fills from the nursing admission assessment (dietician confirms each). */
  prefill: [boolean, boolean, boolean, boolean];
}

/** The four yes/no questions of the hospital's screening form. One point each; 2 or more = at risk. */
export const SCREENING_QUESTIONS = [
  { id: "weight", text: "Lost weight without trying in the last 3 months", source: "Nursing admission assessment" },
  { id: "intake", text: "Eating less than half of usual meals for 5 days or more", source: "Nursing admission assessment" },
  { id: "bmi", text: "Body mass index below 18.5", source: "Height and weight at admission" },
  { id: "illness", text: "Severe illness, major surgery planned, or unable to take food by mouth", source: "Diagnosis and doctor's orders" },
] as const;

export const SCREENING_TARGET_HOURS = 24;

export const screeningSeed: ScreeningSeed[] = [
  { id: "scr-P015", patientId: "P015", habit: "Non-vegetarian", nurseNote: "Swallow assessment pending after stroke. Nil by mouth until speech therapy review.", prefill: [false, true, false, true] },
  { id: "scr-P018", patientId: "P018", habit: "Vegetarian", nurseNote: "Child, 6 years. Egg allergy on record. Eating about half of meals.", prefill: [false, true, false, false] },
  { id: "scr-P017", patientId: "P017", habit: "Eggetarian", nurseNote: "Post-op day 1 after gall bladder surgery. Tolerating liquids.", prefill: [false, false, false, false] },
  { id: "scr-P013", patientId: "P013", habit: "Non-vegetarian", nurseNote: "After angioplasty. Eating normally. Asks for less oil and salt advice.", prefill: [false, false, false, true] },
  {
    id: "scr-X1", habit: "Vegetarian", admittedAt: hoursAgo(19), nurseNote: "Weight 41 kg, height 158 cm. Says she has lost about 5 kg since the summer.", prefill: [true, true, true, false],
    extra: { name: "Lakshmamma", age: 72, sex: "F", ward: "Ward 3A", bed: "14", diagnosis: "Pulmonary tuberculosis, newly diagnosed", doctor: "Dr Kavya Reddy" },
  },
  {
    id: "scr-X2", habit: "Non-vegetarian", admittedAt: hoursAgo(6), nurseNote: "Type 2 diabetes for 12 years. Foot ulcer, for debridement tomorrow.", prefill: [false, false, false, true],
    extra: { name: "Irfan Pasha", age: 58, sex: "M", ward: "Ward 4B", bed: "09", diagnosis: "Diabetic foot ulcer, left; type 2 diabetes", doctor: "Dr Sushma Pai" },
  },
  {
    id: "scr-X3", habit: "Jain vegetarian", admittedAt: hoursAgo(3), nurseNote: "Observes Jain food rules: no root vegetables; prefers to eat before sunset.", prefill: [false, false, false, false],
    extra: { name: "Hemant Jain", age: 47, sex: "M", ward: "Private wing", bed: "5P-12", diagnosis: "Acute gastroenteritis with dehydration", doctor: "Dr Ananya Rao" },
  },
  { id: "scr-P016", patientId: "P016", habit: "Vegetarian", nurseNote: "On dialysis three times a week. Poor appetite on dialysis days.", prefill: [true, true, false, true], screened: { at: hoursAgo(20), score: 3 } },
  { id: "scr-P008", patientId: "P008", habit: "Jain vegetarian", nurseNote: "Hip fracture, for surgery today. Latex allergy on record.", prefill: [false, true, false, true], screened: { at: hoursAgo(15), score: 2 } },
  { id: "scr-P004", patientId: "P004", habit: "Non-vegetarian", nurseNote: "Pancreatitis, oral sips started. Wants to know when he can eat normally.", prefill: [false, true, false, true], screened: { at: hoursAgo(26), score: 2 } },
];

/* ------------------------------------------------------------------------------------------ */
/* DIET-02: what each diet plan rests on                                                       */
/* ------------------------------------------------------------------------------------------ */

export interface PlanLab {
  test: string;
  value: string;
  range: string;
  flag: "high" | "low" | "normal";
  at: string;
  /** The rule in the plan that this result drives. */
  drives: string;
}

export interface PlanBasis {
  patientId: string;
  draftId: string;
  habit: FoodHabit;
  /** Regional and personal food habits the plan respects. */
  preferences: string[];
  /** Food-relevant note on each recorded allergy (the allergy list itself comes from the patient record). */
  allergyNotes: string[];
  labs: PlanLab[];
  kitchen: { dietCode: string; texture: string; meals: string; tray: string };
  targets: { label: string; value: string }[];
}

export const planBasis: PlanBasis[] = [
  {
    patientId: "P016", draftId: "diet-plan-P016", habit: "Vegetarian",
    preferences: ["South Karnataka meals: ragi mudde, rice, saaru", "No onion or garlic on Mondays", "Coffee twice a day"],
    allergyNotes: [],
    labs: [
      { test: "Potassium", value: "5.8 mmol/L", range: "3.5 to 5.1", flag: "high", at: hoursAgo(7), drives: "Low-potassium diet: no coconut water, banana or ragi; vegetables leached" },
      { test: "Phosphate", value: "6.4 mg/dL", range: "2.5 to 4.5", flag: "high", at: hoursAgo(7), drives: "Low-phosphate diet: limit milk and curd to 150 ml a day, no nuts or cola" },
      { test: "Albumin", value: "3.1 g/dL", range: "3.5 to 5.0", flag: "low", at: hoursAgo(7), drives: "Higher protein: 1.2 g per kg per day (72 g), paneer and soaked dal" },
      { test: "Sodium", value: "134 mmol/L", range: "135 to 145", flag: "low", at: hoursAgo(7), drives: "Fluid limit of 1 litre a day (fluid overload), salt 4 g a day" },
      { test: "Haemoglobin", value: "9.2 g/dL", range: "13.0 to 17.0", flag: "low", at: hoursAgo(31), drives: "No diet rule: treated with erythropoietin at dialysis" },
    ],
    kitchen: { dietCode: "RENAL-HD-VEG", texture: "Normal", meals: "3 meals + 2 snacks; extra snack on dialysis days", tray: "Blue renal card · no salt sachet · measured 150 ml cup" },
    targets: [
      { label: "Energy", value: "1,800 kcal" },
      { label: "Protein", value: "72 g" },
      { label: "Fluid", value: "1,000 ml" },
      { label: "Salt", value: "4 g" },
    ],
  },
  {
    patientId: "P008", draftId: "diet-plan-P008", habit: "Jain vegetarian",
    preferences: ["Jain rules: no onion, garlic, potato, carrot, beetroot or other root vegetables", "Dinner before sunset where possible", "North Indian meals: phulka, dal, sabzi"],
    allergyNotes: ["Latex: some people with latex allergy also react to banana, avocado, kiwi and chestnut. These are kept off the tray until the patient confirms she eats them safely."],
    labs: [
      { test: "Haemoglobin", value: "10.4 g/dL", range: "12.0 to 15.5", flag: "low", at: hoursAgo(18), drives: "Iron-rich foods with vitamin C at lunch and dinner; tea only between meals" },
      { test: "Vitamin D (25-OH)", value: "14 ng/mL", range: "30 to 100", flag: "low", at: hoursAgo(18), drives: "Calcium 1,200 mg a day from milk, curd, paneer and sesame; supplement as prescribed" },
      { test: "Albumin", value: "3.3 g/dL", range: "3.5 to 5.0", flag: "low", at: hoursAgo(18), drives: "Higher protein for bone and wound healing: 1.2 g per kg per day (70 g)" },
      { test: "Fasting glucose", value: "96 mg/dL", range: "70 to 100", flag: "normal", at: hoursAgo(18), drives: "No sugar restriction needed" },
    ],
    kitchen: { dietCode: "HIGH-PROTEIN-JAIN", texture: "Normal; clear liquids until 2 hours before surgery as per anaesthesia order", meals: "3 meals + 2 snacks; dinner served at 5:45 pm", tray: "Green Jain card · separate Jain kitchen line · no banana, avocado or kiwi" },
    targets: [
      { label: "Energy", value: "1,700 kcal" },
      { label: "Protein", value: "70 g" },
      { label: "Calcium", value: "1,200 mg" },
      { label: "Fluid", value: "2,000 ml" },
    ],
  },
  {
    patientId: "P004", draftId: "diet-plan-P004", habit: "Non-vegetarian",
    preferences: ["North Karnataka meals: jolada rotti, rice, saaru", "Eats chicken and fish; no red meat", "No alcohol (advised by the doctor)"],
    allergyNotes: [],
    labs: [
      { test: "Lipase", value: "412 U/L", range: "13 to 60", flag: "high", at: hoursAgo(9), drives: "Start with soft, low-fat food in small meals; step up only if pain stays at 3/10 or less" },
      { test: "Triglycerides", value: "286 mg/dL", range: "below 150", flag: "high", at: hoursAgo(9), drives: "Fat limited to 30 g a day: no fried food, ghee, coconut or cream" },
      { test: "Fasting glucose", value: "132 mg/dL", range: "70 to 100", flag: "high", at: hoursAgo(9), drives: "No added sugar, sweets or fruit juice; whole fruit only" },
      { test: "Calcium", value: "8.6 mg/dL", range: "8.5 to 10.5", flag: "normal", at: hoursAgo(9), drives: "No diet rule" },
    ],
    kitchen: { dietCode: "LOW-FAT-SOFT", texture: "Soft", meals: "6 small meals", tray: "Yellow low-fat card · steamed or boiled only · no fried side dish" },
    targets: [
      { label: "Energy", value: "1,600 kcal" },
      { label: "Protein", value: "65 g" },
      { label: "Fat", value: "30 g" },
      { label: "Fluid", value: "2,500 ml" },
    ],
  },
];
