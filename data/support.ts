// Support and attenders (SUP-01, SUP-02). Seed tasks and the labels of the task app in English,
// Kannada and Hindi. All people and places are invented.
import { minsAgo } from "@/lib/format";

export type SupportLang = "en" | "kn" | "hi";
export type TaskKind = "transfer" | "sample" | "clean" | "equipment";
type Tr = Record<SupportLang, string>;

export interface SupportTask {
  id: string;
  kind: TaskKind;
  /** Where to go first, and where to take the patient or item. Places are as on the signboards. */
  from: string;
  to?: string;
  patientId?: string;
  /** Flow Master bed id for bed-cleaning tasks (e.g. "4A-06"). */
  bedId?: string;
  detail: Tr;
  requestedBy: string;
  createdAt?: string;
  dueAt?: string;
  /** Created by Vaidya from an event in another workspace (SUP-02). */
  auto?: "discharge" | "scan";
  /** A voice request left by the ward (simulated playback). */
  voice?: { from: string; seconds: number; text: Tr };
}

export const LANGS: { id: SupportLang; label: string }[] = [
  { id: "en", label: "English" },
  { id: "kn", label: "ಕನ್ನಡ" },
  { id: "hi", label: "हिन्दी" },
];

export const supportTasks: SupportTask[] = [
  {
    id: "sup-scan-P012", kind: "transfer", from: "Ward 3B · bed 11", to: "CT room · ground floor", patientId: "P012", requestedBy: "Radiology desk", createdAt: minsAgo(2), dueAt: minsAgo(-18), auto: "scan",
    detail: { en: "Wheelchair. High fall risk: two attenders, bed rails up.", kn: "ವೀಲ್‌ಚೇರ್. ಬೀಳುವ ಅಪಾಯ ಹೆಚ್ಚು: ಇಬ್ಬರು ಸಹಾಯಕರು ಬೇಕು.", hi: "व्हीलचेयर। गिरने का ख़तरा ज़्यादा: दो अटेंडर चाहिए।" },
  },
  {
    id: "sup-sample-P005", kind: "sample", from: "Ward 3B · nurses' station", to: "Laboratory · first floor", patientId: "P005", requestedBy: "Sister Mary Thomas", createdAt: minsAgo(6), dueAt: minsAgo(-9),
    detail: { en: "Urgent blood sample (purple cap). Hand it over at the lab counter and get it signed.", kn: "ತುರ್ತು ರಕ್ತದ ಮಾದರಿ (ನೇರಳೆ ಮುಚ್ಚಳ). ಲ್ಯಾಬ್ ಕೌಂಟರ್‌ನಲ್ಲಿ ಕೊಟ್ಟು ಸಹಿ ಪಡೆಯಿರಿ.", hi: "ज़रूरी ख़ून का सैंपल (बैंगनी ढक्कन)। लैब काउंटर पर देकर दस्तख़त लें।" },
    voice: {
      from: "Sister Mary Thomas", seconds: 7,
      text: {
        en: "Manjunath, one urgent platelet sample is ready at the 3B station. Please take it to the lab now and tell them it is urgent.",
        kn: "ಮಂಜುನಾಥ್, 3B ಸ್ಟೇಷನ್‌ನಲ್ಲಿ ಒಂದು ತುರ್ತು ಪ್ಲೇಟ್‌ಲೆಟ್ ಮಾದರಿ ಸಿದ್ಧವಿದೆ. ದಯವಿಟ್ಟು ಈಗಲೇ ಲ್ಯಾಬ್‌ಗೆ ತೆಗೆದುಕೊಂಡು ಹೋಗಿ, ತುರ್ತು ಎಂದು ತಿಳಿಸಿ.",
        hi: "मंजुनाथ, 3B स्टेशन पर एक ज़रूरी प्लेटलेट सैंपल तैयार है। कृपया अभी लैब ले जाइए और बताइए कि यह ज़रूरी है।",
      },
    },
  },
  {
    id: "sup-clean-4A-06", kind: "clean", from: "Ward 4A · bed 06", bedId: "4A-06", requestedBy: "Flow Master (bed board)", createdAt: minsAgo(14), dueAt: minsAgo(-31), auto: "discharge",
    detail: { en: "Patient discharged. Full terminal cleaning before the next patient.", kn: "ರೋಗಿ ಡಿಸ್ಚಾರ್ಜ್ ಆಗಿದ್ದಾರೆ. ಮುಂದಿನ ರೋಗಿಗೆ ಮೊದಲು ಸಂಪೂರ್ಣ ಸ್ವಚ್ಛತೆ ಮಾಡಿ.", hi: "मरीज़ की छुट्टी हो गई है। अगले मरीज़ से पहले पूरी सफ़ाई करें।" },
  },
  {
    id: "sup-transfer-P017", kind: "transfer", from: "Ward 4A · bed 08", to: "Ultrasound room · ground floor", patientId: "P017", requestedBy: "Sister Asha Kumari", createdAt: minsAgo(9), dueAt: minsAgo(-25),
    detail: { en: "Stretcher trolley. Day 1 after surgery: move gently, drip stand goes with her.", kn: "ಸ್ಟ್ರೆಚರ್ ಟ್ರಾಲಿ. ಶಸ್ತ್ರಚಿಕಿತ್ಸೆಯ ನಂತರದ ಮೊದಲ ದಿನ: ನಿಧಾನವಾಗಿ ಕರೆದೊಯ್ಯಿರಿ, ಡ್ರಿಪ್ ಸ್ಟ್ಯಾಂಡ್ ಜೊತೆಗಿರಲಿ.", hi: "स्ट्रेचर ट्रॉली। ऑपरेशन के बाद पहला दिन: धीरे ले जाएँ, ड्रिप स्टैंड साथ रहेगा।" },
    voice: {
      from: "Sister Asha Kumari", seconds: 6,
      text: {
        en: "Bed 8 has an ultrasound at half past. Please bring the trolley, not the wheelchair.",
        kn: "ಬೆಡ್ 8 ಅವರಿಗೆ ಅರ್ಧ ಗಂಟೆಗೆ ಅಲ್ಟ್ರಾಸೌಂಡ್ ಇದೆ. ದಯವಿಟ್ಟು ವೀಲ್‌ಚೇರ್ ಅಲ್ಲ, ಟ್ರಾಲಿ ತನ್ನಿ.",
        hi: "बेड 8 का साढ़े बजे अल्ट्रासाउंड है। कृपया व्हीलचेयर नहीं, ट्रॉली लाइए।",
      },
    },
  },
  {
    id: "sup-equip-WC14", kind: "equipment", from: "Ward 4B · corridor", to: "Biomedical workshop · basement", requestedBy: "Sister Jyothi Pai", createdAt: minsAgo(40),
    detail: { en: "Wheelchair WC-14: brake does not hold. Tag it “Do not use” and take it to the workshop.", kn: "ವೀಲ್‌ಚೇರ್ WC-14: ಬ್ರೇಕ್ ಹಿಡಿಯುತ್ತಿಲ್ಲ. “ಬಳಸಬೇಡಿ” ಎಂದು ಟ್ಯಾಗ್ ಹಾಕಿ ವರ್ಕ್‌ಶಾಪ್‌ಗೆ ಕೊಂಡೊಯ್ಯಿರಿ.", hi: "व्हीलचेयर WC-14: ब्रेक नहीं लग रहा। “इस्तेमाल न करें” का टैग लगाकर वर्कशॉप ले जाएँ।" },
  },
];

/** Terminal cleaning checklist (hospital infection control manual, HIC 8). Every step must be ticked. */
export const CLEAN_CHECKLIST: Tr[] = [
  { en: "Remove all linen and waste", kn: "ಎಲ್ಲಾ ಹೊದಿಕೆ ಮತ್ತು ಕಸ ತೆಗೆಯಿರಿ", hi: "सारी चादरें और कचरा हटाएँ" },
  { en: "Wipe the mattress and bed rails with disinfectant", kn: "ಹಾಸಿಗೆ ಮತ್ತು ಬೆಡ್ ರೇಲ್‌ಗಳನ್ನು ಸೋಂಕುನಿವಾರಕದಿಂದ ಒರೆಸಿ", hi: "गद्दा और बेड की रेलिंग कीटाणुनाशक से पोंछें" },
  { en: "Wipe the locker, call bell, IV stand and monitor leads", kn: "ಲಾಕರ್, ಕರೆ ಗಂಟೆ, ಐವಿ ಸ್ಟ್ಯಾಂಡ್ ಮತ್ತು ಮಾನಿಟರ್ ತಂತಿಗಳನ್ನು ಒರೆಸಿ", hi: "लॉकर, कॉल बेल, आईवी स्टैंड और मॉनिटर के तार पोंछें" },
  { en: "Leave the surfaces wet for the stated contact time", kn: "ಹೇಳಿದ ಸಮಯದವರೆಗೆ ಮೇಲ್ಮೈ ಒದ್ದೆಯಾಗಿರಲು ಬಿಡಿ", hi: "बताए गए समय तक सतह गीली रहने दें" },
  { en: "Clean the bathroom", kn: "ಸ್ನಾನಗೃಹ ಸ್ವಚ್ಛಗೊಳಿಸಿ", hi: "बाथरूम साफ़ करें" },
  { en: "Put on fresh linen and tell the supervisor", kn: "ಹೊಸ ಹೊದಿಕೆ ಹಾಸಿ, ಮೇಲ್ವಿಚಾರಕರಿಗೆ ತಿಳಿಸಿ", hi: "नई चादर बिछाएँ और सुपरवाइज़र को बताएँ" },
];

export const FAULT_CHOICES: { id: string; label: Tr }[] = [
  { id: "wheelchair", label: { en: "Wheelchair", kn: "ವೀಲ್‌ಚೇರ್", hi: "व्हीलचेयर" } },
  { id: "trolley", label: { en: "Stretcher trolley", kn: "ಸ್ಟ್ರೆಚರ್ ಟ್ರಾಲಿ", hi: "स्ट्रेचर ट्रॉली" } },
  { id: "oxygen", label: { en: "Oxygen cylinder", kn: "ಆಮ್ಲಜನಕ ಸಿಲಿಂಡರ್", hi: "ऑक्सीजन सिलेंडर" } },
  { id: "bed", label: { en: "Bed or bed rail", kn: "ಹಾಸಿಗೆ ಅಥವಾ ಬೆಡ್ ರೇಲ್", hi: "बेड या रेलिंग" } },
];

export const KIND_LABEL: Record<TaskKind, Tr> = {
  transfer: { en: "Patient transfer", kn: "ರೋಗಿಯನ್ನು ಕರೆದೊಯ್ಯಿರಿ", hi: "मरीज़ को ले जाना" },
  sample: { en: "Sample run", kn: "ಮಾದರಿ ತಲುಪಿಸಿ", hi: "सैंपल पहुँचाना" },
  clean: { en: "Bed cleaning", kn: "ಹಾಸಿಗೆ ಸ್ವಚ್ಛತೆ", hi: "बेड की सफ़ाई" },
  equipment: { en: "Equipment fault", kn: "ಉಪಕರಣ ದೋಷ", hi: "उपकरण ख़राब" },
};

export const T = {
  greeting: { en: "Namaskara, Manjunath", kn: "ನಮಸ್ಕಾರ, ಮಂಜುನಾಥ್", hi: "नमस्ते, मंजुनाथ" },
  myTasks: { en: "My tasks", kn: "ನನ್ನ ಕೆಲಸಗಳು", hi: "मेरे काम" },
  todo: { en: "To do", kn: "ಬಾಕಿ", hi: "बाकी" },
  doneTab: { en: "Done", kn: "ಮುಗಿದವು", hi: "पूरे हुए" },
  accept: { en: "Accept", kn: "ಒಪ್ಪಿಕೊಳ್ಳಿ", hi: "स्वीकार करें" },
  start: { en: "Start", kn: "ಪ್ರಾರಂಭಿಸಿ", hi: "शुरू करें" },
  finish: { en: "Done", kn: "ಮುಗಿಯಿತು", hi: "हो गया" },
  openChecklist: { en: "Open cleaning checklist", kn: "ಸ್ವಚ್ಛತಾ ಪಟ್ಟಿ ತೆರೆಯಿರಿ", hi: "सफ़ाई की सूची खोलें" },
  from: { en: "Go to", kn: "ಎಲ್ಲಿಂದ", hi: "कहाँ से" },
  to: { en: "Take to", kn: "ಎಲ್ಲಿಗೆ", hi: "कहाँ तक" },
  place: { en: "Place", kn: "ಸ್ಥಳ", hi: "जगह" },
  by: { en: "By", kn: "ಸಮಯ", hi: "समय" },
  askedBy: { en: "Asked by", kn: "ಕೇಳಿದವರು", hi: "किसने कहा" },
  play: { en: "Play voice request", kn: "ಧ್ವನಿ ಸಂದೇಶ ಕೇಳಿ", hi: "आवाज़ संदेश सुनें" },
  stop: { en: "Stop", kn: "ನಿಲ್ಲಿಸಿ", hi: "रोकें" },
  simulated: { en: "Simulated voice note", kn: "ಮಾದರಿ ಧ್ವನಿ ಸಂದೇಶ", hi: "नमूना आवाज़ संदेश" },
  stNew: { en: "New", kn: "ಹೊಸದು", hi: "नया" },
  stAccepted: { en: "Accepted", kn: "ಒಪ್ಪಿದೆ", hi: "स्वीकार किया" },
  stStarted: { en: "In progress", kn: "ನಡೆಯುತ್ತಿದೆ", hi: "चल रहा है" },
  stDone: { en: "Done", kn: "ಮುಗಿದಿದೆ", hi: "पूरा" },
  autoDischarge: { en: "Auto task: discharge confirmed", kn: "ಸ್ವಯಂ ಕೆಲಸ: ಡಿಸ್ಚಾರ್ಜ್ ಖಚಿತವಾಗಿದೆ", hi: "अपने-आप बना काम: छुट्टी पक्की हुई" },
  autoScan: { en: "Auto task: scan slot in 20 minutes", kn: "ಸ್ವಯಂ ಕೆಲಸ: 20 ನಿಮಿಷದಲ್ಲಿ ಸ್ಕ್ಯಾನ್", hi: "अपने-आप बना काम: 20 मिनट में स्कैन" },
  checklist: { en: "Terminal cleaning checklist", kn: "ಸಂಪೂರ್ಣ ಸ್ವಚ್ಛತಾ ಪಟ್ಟಿ", hi: "पूरी सफ़ाई की सूची" },
  checklistHint: { en: "Tick every step to finish", kn: "ಮುಗಿಸಲು ಪ್ರತಿ ಹಂತವನ್ನು ಗುರುತಿಸಿ", hi: "पूरा करने के लिए हर चरण पर निशान लगाएँ" },
  bedReady: { en: "Bed is clean", kn: "ಹಾಸಿಗೆ ಸ್ವಚ್ಛವಾಗಿದೆ", hi: "बेड साफ़ है" },
  back: { en: "Back", kn: "ಹಿಂದೆ", hi: "वापस" },
  reportFault: { en: "Report a fault", kn: "ದೋಷ ತಿಳಿಸಿ", hi: "ख़राबी बताएँ" },
  whatFault: { en: "What is not working?", kn: "ಯಾವುದು ಕೆಲಸ ಮಾಡುತ್ತಿಲ್ಲ?", hi: "क्या ख़राब है?" },
  faultSent: { en: "Fault reported", kn: "ದೋಷ ತಿಳಿಸಲಾಗಿದೆ", hi: "ख़राबी बता दी गई" },
  nothingLeft: { en: "All tasks are done", kn: "ಎಲ್ಲಾ ಕೆಲಸಗಳು ಮುಗಿದಿವೆ", hi: "सारे काम पूरे हो गए" },
  nothingDone: { en: "No finished tasks yet", kn: "ಇನ್ನೂ ಯಾವ ಕೆಲಸವೂ ಮುಗಿದಿಲ್ಲ", hi: "अभी कोई काम पूरा नहीं हुआ" },
  bedBoard: { en: "The bed board now shows this bed as ready", kn: "ಬೆಡ್ ಬೋರ್ಡ್‌ನಲ್ಲಿ ಈ ಹಾಸಿಗೆ ಈಗ ಸಿದ್ಧ ಎಂದು ತೋರಿಸುತ್ತದೆ", hi: "बेड बोर्ड पर यह बेड अब तैयार दिख रहा है" },
} satisfies Record<string, Tr>;

export type TKey = keyof typeof T;
