import type { AIDraft } from "@/lib/types";

// Prepared AI drafts for the caseworker workspace. The mock AI adapter streams these (lib/adapters/ai.ts).
// CW-03: follow-up messages in the patient's language. CW-04: daily family updates built only from the record.

const msg = (id: string, content: Record<string, string>, patientId?: string): AIDraft => ({ id, kind: "message", patientId, content, sources: [], flags: [], status: "draft" });

export const drafts: AIDraft[] = [
  msg("cw-fu-gangamma", {
    "Message (Kannada)":
      "ನಮಸ್ಕಾರ ಗಂಗಮ್ಮ ಅವರೇ, ಸನ್‌ರೈಸ್ ಆಸ್ಪತ್ರೆಯಿಂದ ರಾಹುಲ್. ನೀವು ಮನೆಗೆ ಹೋಗಿ 3 ದಿನ ಆಯಿತು. ಈಗ ಹೇಗಿದ್ದೀರಿ? ಜ್ವರ, ಕೆಮ್ಮು ಅಥವಾ ಉಸಿರಾಟದ ತೊಂದರೆ ಇದೆಯೇ? ಮಾತ್ರೆಗಳನ್ನು ವೈದ್ಯರು ಹೇಳಿದಂತೆ ತೆಗೆದುಕೊಳ್ಳುತ್ತಿದ್ದೀರಾ?\nನಿಮ್ಮ ಮುಂದಿನ ಭೇಟಿ ಡಿಸ್ಚಾರ್ಜ್ ಚೀಟಿಯಲ್ಲಿ ಬರೆದ ದಿನ ಡಾ. ಅನನ್ಯಾ ರಾವ್ ಅವರ ಬಳಿ ಇದೆ.\nಉತ್ತರಿಸಲು 1 (ಚೆನ್ನಾಗಿದ್ದೇನೆ) ಅಥವಾ 2 (ದಯವಿಟ್ಟು ಕರೆ ಮಾಡಿ) ಎಂದು ಕಳುಹಿಸಿ.",
    English:
      "Hello Gangamma, this is Rahul from Sunrise Hospital. It has been 3 days since you went home. How are you now? Do you have any fever, cough or difficulty breathing? Are you taking the tablets as the doctor advised?\nYour next visit is with Dr Ananya Rao on the date written on your discharge slip.\nTo reply, send 1 (I am well) or 2 (please call me).",
  }),
  msg("cw-fu-salim", {
    "Message (Hindi)":
      "नमस्ते सलीम जी, सनराइज़ अस्पताल से राहुल। आपको घर गए 7 दिन हो गए हैं। आप कैसा महसूस कर रहे हैं? क्या आप डॉक्टर की बताई दवाएँ रोज़ ले रहे हैं?\nआपकी अगली जाँच डिस्चार्ज पर्ची में लिखी तारीख़ पर डॉ. अर्जुन मेनन के पास है।\nजवाब में 1 (ठीक हूँ) या 2 (कृपया कॉल करें) भेजें। सीने में दर्द या सांस की तकलीफ़ हो तो तुरंत अस्पताल के इमरजेंसी नंबर पर कॉल करें।",
    English:
      "Hello Salim ji, this is Rahul from Sunrise Hospital. It has been 7 days since you went home. How are you feeling? Are you taking the medicines the doctor advised every day?\nYour next check-up is with Dr Arjun Menon on the date written on your discharge slip.\nReply 1 (I am fine) or 2 (please call me). If you have chest pain or difficulty breathing, call the hospital emergency number at once.",
  }),

  msg(
    "cw-family-P001",
    {
      "Message to family (Kannada)":
        "ನಮಸ್ಕಾರ. ಸನ್‌ರೈಸ್ ಆಸ್ಪತ್ರೆಯಿಂದ ಇಂದಿನ ಮಾಹಿತಿ: ಲಕ್ಷ್ಮೀ ದೇವಿ ಅವರು ವಾರ್ಡ್ 3B, ಬೆಡ್ 12 ರಲ್ಲಿ ಡಾ. ಅನನ್ಯಾ ರಾವ್ ಅವರ ಆರೈಕೆಯಲ್ಲಿದ್ದಾರೆ. ಬಲಗಾಲಿನ ಸೋಂಕಿಗೆ ಡ್ರಿಪ್ ಮೂಲಕ ಆಂಟಿಬಯೋಟಿಕ್ ನೀಡಲಾಗುತ್ತಿದೆ ಮತ್ತು ಸಕ್ಕರೆ ಕಾಯಿಲೆಯ ಔಷಧಿಗಳು ಮುಂದುವರಿದಿವೆ. ಇಂದು ಬೆಳಿಗ್ಗೆ ನರ್ಸ್ ದಾಖಲಿಸಿದ ದೇಹದ ಉಷ್ಣತೆ 37.9 °C.\nಚಿಕಿತ್ಸೆಯ ಬಗ್ಗೆ ಪ್ರಶ್ನೆಗಳಿದ್ದರೆ ವಾರ್ಡ್ ರೌಂಡ್ ಸಮಯದಲ್ಲಿ ವೈದ್ಯರನ್ನು ಕೇಳಬಹುದು. ಭೇಟಿ ಸಮಯ: ಸಂಜೆ 4 ರಿಂದ 6.",
      English:
        "Hello. Today's update from Sunrise Hospital: Lakshmi Devi is in Ward 3B, bed 12, under the care of Dr Ananya Rao. She is receiving antibiotics through a drip for the infection in her right foot, and her diabetes medicines are continuing. Her temperature this morning, as charted by the nurse, was 37.9 °C.\nIf you have questions about her treatment, you can ask the doctor during the ward round. Visiting hours: 4 to 6 pm.",
    },
    "P001",
  ),
  msg(
    "cw-family-P003",
    {
      "Message to family (Hindi)":
        "नमस्ते। सनराइज़ अस्पताल से आज की जानकारी: फ़ातिमा बेगम वार्ड 3B, बेड 07 में डॉ. अनन्या राव की देखरेख में हैं। डॉक्टर के आज के राउंड के अनुसार आराम करते समय उन्हें सांस की तकलीफ़ नहीं है और उनका वज़न 3.2 किलो कम हुआ है। डॉक्टर ने लिखा है कि आज छुट्टी मिलने की संभावना है; अंतिम निर्णय डॉक्टर का होगा।\nउन्हें कम नमक वाला खाना दिया जा रहा है और दिन भर में 1.5 लीटर तक ही तरल देना है। मिलने का समय: शाम 4 से 6 बजे।",
      English:
        "Hello. Today's update from Sunrise Hospital: Fatima Begum is in Ward 3B, bed 07, under the care of Dr Ananya Rao. As per the doctor's round today, she has no breathlessness at rest and her weight is down by 3.2 kg. The doctor has noted that discharge is likely today; the final decision is the doctor's.\nShe is on a low-salt diet, with fluids limited to 1.5 litres a day. Visiting hours: 4 to 6 pm.",
    },
    "P003",
  ),
  msg(
    "cw-family-P015",
    {
      "Message to family":
        "Hello. Today's update from Sunrise Hospital: Joseph D'Costa is in the ICU, bed I7, under the care of Dr Lakshmi Narayan (Neurology). As recorded in his case sheet, he was admitted yesterday with a stroke and was given clot-dissolving treatment. He continues to be monitored in the ICU, and his medicines are being given as per the doctor's chart.\nThe doctor will speak with the family during ICU counselling time, 11 am to 12 noon. One visitor at a time is allowed in the ICU, 5 to 6 pm.",
    },
    "P015",
  ),
];
