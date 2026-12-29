import { cite } from "@/lib/adapters/knowledge";
import type { AIDraft } from "@/lib/types";

// Prepared AI drafts for the dietician workspace. The mock AI adapter streams these (lib/adapters/ai.ts).
// DIET-02: one diet plan per patient. The labs, allergies and food habits each plan rests on are
// in data/dietician.ts (planBasis) and are shown next to the draft.

export const KN_SHEET = "ಆಹಾರ ಪಟ್ಟಿ (ಕನ್ನಡ)";
export const EN_SHEET = "Discharge diet sheet (English)";

const plan = (patientId: string, content: Record<string, string>, flags: AIDraft["flags"] = []): AIDraft => ({
  id: `diet-plan-${patientId}`,
  kind: "plan",
  patientId,
  content,
  flags,
  sources: [cite("sop-discharge", "8")],
  status: "draft",
});

export const drafts: AIDraft[] = [
  plan(
    "P016",
    {
      "Diet order": "Renal diet for a patient on haemodialysis, vegetarian. 1,800 kcal and 72 g protein a day. Low potassium, low phosphate, salt 4 g a day, fluid limit 1 litre a day including coffee, saaru and buttermilk.",
      "Rules and the labs behind them":
        "1. Low potassium, because potassium is 5.8 mmol/L (high): no coconut water, banana, orange, tomato or ragi; vegetables are cut, soaked and boiled, and the water thrown away.\n2. Low phosphate, because phosphate is 6.4 mg/dL (high): milk and curd together limited to 150 ml a day; no nuts, cola or packaged snacks.\n3. Higher protein, because albumin is 3.1 g/dL (low) and dialysis removes protein: paneer 60 g, soaked and well-cooked moong dal, extra protein snack on dialysis days.\n4. Fluid limit 1 litre and salt 4 g, because of fluid overload and sodium of 134 mmol/L: no pickle, papad or salt on the tray.",
      "Day plan":
        "Early morning: coffee 100 ml, 2 Marie biscuits.\nBreakfast: 3 rice idlis with ridge gourd chutney (no coconut), or rice-rava uppittu.\nMid-morning: apple or papaya, 100 g.\nLunch: rice 1.5 cups, leached bottle gourd palya, moong dal 1 cup (thick), paneer 60 g, curd 100 ml.\nEvening: coffee 100 ml, puffed rice with cucumber.\nDinner: 2 rice rottis or chapatis, leached cabbage palya, moong dal half cup.\nDialysis days: paneer sandwich after the session.",
      "Avoid": "Ragi mudde (the patient's usual staple: high in potassium and phosphate; rice mudde is offered instead). Coconut water, fruit juice, banana, tomato saaru, greens in large amounts, pickle, papad, salt substitutes.",
      [EN_SHEET]:
        "Your diet at home, Mr Nagaraj Gowda:\n• Drink no more than 1 litre in a day. This includes coffee, saaru and buttermilk. Use the small cup.\n• Eat rice, idli, rice rotti or chapati. Do not eat ragi mudde for now.\n• Cut vegetables, soak them in water for 2 hours, boil them and throw the water away.\n• Eat paneer or thick moong dal at every meal.\n• Do not take coconut water, banana, orange, tomato, pickle or papad.\n• Milk and curd: one small cup in a day.\n• On dialysis days, eat a snack after the session.\nCall the dietetics desk if you have swelling, breathlessness or no appetite for 2 days.",
      [KN_SHEET]:
        "ಶ್ರೀ ನಾಗರಾಜ್ ಗೌಡ ಅವರೇ, ಮನೆಯಲ್ಲಿ ನಿಮ್ಮ ಆಹಾರ:\n• ದಿನಕ್ಕೆ 1 ಲೀಟರ್‌ಗಿಂತ ಹೆಚ್ಚು ದ್ರವ ಕುಡಿಯಬೇಡಿ. ಕಾಫಿ, ಸಾರು ಮತ್ತು ಮಜ್ಜಿಗೆ ಕೂಡ ಇದರಲ್ಲಿ ಸೇರುತ್ತವೆ. ಸಣ್ಣ ಲೋಟ ಬಳಸಿ.\n• ಅನ್ನ, ಇಡ್ಲಿ, ಅಕ್ಕಿ ರೊಟ್ಟಿ ಅಥವಾ ಚಪಾತಿ ತಿನ್ನಿ. ಸದ್ಯಕ್ಕೆ ರಾಗಿ ಮುದ್ದೆ ಬೇಡ.\n• ತರಕಾರಿಗಳನ್ನು ಕತ್ತರಿಸಿ, 2 ಗಂಟೆ ನೀರಿನಲ್ಲಿ ನೆನೆಸಿ, ಬೇಯಿಸಿ, ಆ ನೀರನ್ನು ಚೆಲ್ಲಿ.\n• ಪ್ರತಿ ಊಟದಲ್ಲಿ ಪನೀರ್ ಅಥವಾ ಗಟ್ಟಿ ಹೆಸರು ಬೇಳೆ ಇರಲಿ.\n• ಎಳನೀರು, ಬಾಳೆಹಣ್ಣು, ಕಿತ್ತಳೆ, ಟೊಮೆಟೊ, ಉಪ್ಪಿನಕಾಯಿ ಮತ್ತು ಹಪ್ಪಳ ಬೇಡ.\n• ಹಾಲು ಮತ್ತು ಮೊಸರು: ದಿನಕ್ಕೆ ಒಂದು ಸಣ್ಣ ಲೋಟ ಮಾತ್ರ.\n• ಡಯಾಲಿಸಿಸ್ ದಿನ, ಡಯಾಲಿಸಿಸ್ ನಂತರ ಸ್ವಲ್ಪ ತಿಂಡಿ ತಿನ್ನಿ.\nಊತ, ಉಸಿರಾಟದ ತೊಂದರೆ ಅಥವಾ 2 ದಿನ ಹಸಿವಿಲ್ಲದಿದ್ದರೆ ಆಹಾರ ತಜ್ಞರ ವಿಭಾಗಕ್ಕೆ ಕರೆ ಮಾಡಿ.",
    },
    [{ type: "conflict", text: "The patient's usual staple is ragi mudde, which is high in potassium and phosphate. The draft replaces it with rice mudde: please confirm this with the patient, as it changes a daily habit." }],
  ),
  plan(
    "P008",
    {
      "Diet order": "High-protein diet, Jain vegetarian, for a patient with a hip fracture going for surgery. 1,700 kcal and 70 g protein a day, calcium 1,200 mg a day. No root vegetables, onion or garlic. Dinner before sunset.",
      "Rules and the labs behind them":
        "1. Higher protein, because albumin is 3.3 g/dL (low) and the bone and wound need to heal: paneer, moong and chana dal, milk and curd at every meal.\n2. Iron with vitamin C, because haemoglobin is 10.4 g/dL (low): green leafy sabzi with lemon at lunch, soaked raisins and dates mid-morning; tea only between meals.\n3. Calcium 1,200 mg, because vitamin D is 14 ng/mL (low): milk 400 ml, curd 200 ml, paneer 60 g, sesame chikki.\n4. No sugar restriction: fasting glucose is 96 mg/dL (normal).",
      "Day plan":
        "Before surgery today: clear liquids only until 2 hours before, as per the anaesthesia order.\nBreakfast: moong dal chilla with mint chutney (no garlic), milk 200 ml.\nMid-morning: soaked raisins and 2 dates, orange.\nLunch: 2 phulkas, rice half cup, chana dal, methi and capsicum sabzi with lemon, curd 100 ml.\nEvening (4:00 pm): milk 200 ml, sesame chikki.\nDinner (5:45 pm): 2 phulkas, paneer and peas sabzi, lauki dal, curd 100 ml.",
      "Avoid": "Onion, garlic, potato, carrot, beetroot, radish and all other root vegetables (Jain rules). Banana, avocado and kiwi (possible cross-reaction with the recorded latex allergy) until the patient confirms she eats them safely. Tea or coffee with meals.",
      [EN_SHEET]:
        "Your diet at home, Mrs Sunita Sharma:\n• Eat dal, paneer, milk or curd at every meal. Your bone needs protein to heal.\n• Take 2 glasses of milk and 1 cup of curd every day for calcium.\n• Eat green leafy sabzi with lemon once a day. Soaked raisins and dates are good for your blood.\n• Drink tea only between meals, not with food.\n• All food on this sheet follows Jain rules: no onion, garlic or root vegetables.\n• You have a latex allergy. Tell us if banana, avocado or kiwi has ever caused itching or swelling.\nCall the dietetics desk if you are eating less than half your meals for 3 days.",
      [KN_SHEET]:
        "ಶ್ರೀಮತಿ ಸುನೀತಾ ಶರ್ಮಾ ಅವರೇ, ಮನೆಯಲ್ಲಿ ನಿಮ್ಮ ಆಹಾರ:\n• ಪ್ರತಿ ಊಟದಲ್ಲಿ ಬೇಳೆ, ಪನೀರ್, ಹಾಲು ಅಥವಾ ಮೊಸರು ಇರಲಿ. ಮೂಳೆ ಗುಣವಾಗಲು ಪ್ರೋಟೀನ್ ಬೇಕು.\n• ಕ್ಯಾಲ್ಸಿಯಂಗಾಗಿ ದಿನಕ್ಕೆ 2 ಲೋಟ ಹಾಲು ಮತ್ತು 1 ಬಟ್ಟಲು ಮೊಸರು ಸೇವಿಸಿ.\n• ದಿನಕ್ಕೆ ಒಮ್ಮೆ ನಿಂಬೆರಸ ಹಾಕಿದ ಸೊಪ್ಪಿನ ಪಲ್ಯ ತಿನ್ನಿ. ನೆನೆಸಿದ ಒಣದ್ರಾಕ್ಷಿ ಮತ್ತು ಖರ್ಜೂರ ರಕ್ತಕ್ಕೆ ಒಳ್ಳೆಯದು.\n• ಚಹಾವನ್ನು ಊಟದ ಜೊತೆ ಅಲ್ಲ, ಊಟಗಳ ನಡುವೆ ಮಾತ್ರ ಕುಡಿಯಿರಿ.\n• ಈ ಪಟ್ಟಿಯ ಎಲ್ಲ ಆಹಾರ ಜೈನ ನಿಯಮಗಳ ಪ್ರಕಾರ ಇದೆ: ಈರುಳ್ಳಿ, ಬೆಳ್ಳುಳ್ಳಿ ಮತ್ತು ಗೆಡ್ಡೆ ತರಕಾರಿಗಳಿಲ್ಲ.\n• ನಿಮಗೆ ಲ್ಯಾಟೆಕ್ಸ್ ಅಲರ್ಜಿ ಇದೆ. ಬಾಳೆಹಣ್ಣು, ಅವಕಾಡೊ ಅಥವಾ ಕಿವಿ ಹಣ್ಣು ತಿಂದಾಗ ತುರಿಕೆ ಅಥವಾ ಊತ ಬಂದಿದ್ದರೆ ನಮಗೆ ತಿಳಿಸಿ.\n3 ದಿನ ಅರ್ಧಕ್ಕಿಂತ ಕಡಿಮೆ ಊಟ ಮಾಡುತ್ತಿದ್ದರೆ ಆಹಾರ ತಜ್ಞರ ವಿಭಾಗಕ್ಕೆ ಕರೆ ಮಾಡಿ.",
    },
    [
      { type: "risk", text: "Latex allergy is on record. Banana, avocado and kiwi are kept off the tray as a precaution: ask the patient whether she eats them without a reaction, then edit the plan." },
      { type: "missing", text: "The patient's first language is Hindi. The hospital sheet is produced in English and Kannada; a Hindi copy can be requested from the front desk." },
    ],
  ),
  plan(
    "P004",
    {
      "Diet order": "Soft, low-fat diet in 6 small meals for a patient recovering from mild acute pancreatitis. 1,600 kcal, 65 g protein and no more than 30 g fat a day. No added sugar. No alcohol.",
      "Rules and the labs behind them":
        "1. Soft food in small meals, because lipase is 412 U/L (high) and oral feeding has only just started: step up to a normal texture only if pain stays at 3/10 or less after meals.\n2. Fat limited to 30 g a day, because triglycerides are 286 mg/dL (high): steamed or boiled food only; no fried food, ghee, coconut or cream.\n3. No added sugar, because fasting glucose is 132 mg/dL (high): no sweets or fruit juice; whole fruit only.\n4. No calcium rule: calcium is 8.6 mg/dL (normal).",
      "Day plan":
        "7:30 am: 2 idlis with thin sambar (no coconut chutney).\n10:00 am: stewed apple, toned-milk buttermilk 150 ml.\n1:00 pm: soft rice 1 cup, thin toor dal, steamed fish 75 g or boiled egg white 2, boiled beans palya.\n4:00 pm: 2 plain rusks, tea with toned milk, no sugar.\n7:30 pm: 1 soft jolada rotti or rice, saaru, steamed chicken 60 g, boiled bottle gourd.\n9:30 pm: toned milk 150 ml.",
      "Avoid": "Alcohol in any amount. Fried snacks, ghee, butter, coconut, cream, red meat, egg yolk for now, sweets, fruit juice and large meals.",
      [EN_SHEET]:
        "Your diet at home, Mr Suresh Patil:\n• Eat 6 small meals in a day. Do not eat one large meal.\n• Eat only steamed or boiled food for 4 weeks. No fried food, ghee, coconut or cream.\n• You can eat steamed fish, chicken without skin, egg white, dal, rice, idli and soft rotti.\n• Do not eat sweets or drink fruit juice. Eat whole fruit.\n• Do not drink alcohol at all. It can bring the illness back.\n• Drink 2.5 litres of water in a day.\nCome to the emergency department if you have severe stomach pain, vomiting or fever.",
      [KN_SHEET]:
        "ಶ್ರೀ ಸುರೇಶ್ ಪಾಟೀಲ್ ಅವರೇ, ಮನೆಯಲ್ಲಿ ನಿಮ್ಮ ಆಹಾರ:\n• ದಿನಕ್ಕೆ 6 ಬಾರಿ ಸ್ವಲ್ಪ ಸ್ವಲ್ಪ ಊಟ ಮಾಡಿ. ಒಂದೇ ಬಾರಿ ಹೆಚ್ಚು ತಿನ್ನಬೇಡಿ.\n• 4 ವಾರ ಹಬೆಯಲ್ಲಿ ಬೇಯಿಸಿದ ಅಥವಾ ನೀರಿನಲ್ಲಿ ಬೇಯಿಸಿದ ಆಹಾರ ಮಾತ್ರ ತಿನ್ನಿ. ಕರಿದ ತಿಂಡಿ, ತುಪ್ಪ, ತೆಂಗಿನಕಾಯಿ ಮತ್ತು ಕೆನೆ ಬೇಡ.\n• ಬೇಯಿಸಿದ ಮೀನು, ಚರ್ಮವಿಲ್ಲದ ಕೋಳಿ, ಮೊಟ್ಟೆಯ ಬಿಳಿ ಭಾಗ, ಬೇಳೆ, ಅನ್ನ, ಇಡ್ಲಿ ಮತ್ತು ಮೃದುವಾದ ರೊಟ್ಟಿ ತಿನ್ನಬಹುದು.\n• ಸಿಹಿ ತಿಂಡಿ ಮತ್ತು ಹಣ್ಣಿನ ರಸ ಬೇಡ. ಹಣ್ಣನ್ನು ಹಾಗೆಯೇ ತಿನ್ನಿ.\n• ಮದ್ಯವನ್ನು ಸಂಪೂರ್ಣವಾಗಿ ಬಿಡಿ. ಅದರಿಂದ ಕಾಯಿಲೆ ಮತ್ತೆ ಬರಬಹುದು.\n• ದಿನಕ್ಕೆ 2.5 ಲೀಟರ್ ನೀರು ಕುಡಿಯಿರಿ.\nತೀವ್ರ ಹೊಟ್ಟೆ ನೋವು, ವಾಂತಿ ಅಥವಾ ಜ್ವರ ಬಂದರೆ ತುರ್ತು ವಿಭಾಗಕ್ಕೆ ಬನ್ನಿ.",
    },
    [{ type: "risk", text: "Oral feeding started only today. The plan assumes pain stays at 3/10 or less: check the nurse's pain score before the first soft meal goes up." }],
  ),
];
