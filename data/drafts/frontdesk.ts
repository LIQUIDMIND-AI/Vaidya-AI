import type { AIDraft } from "@/lib/types";

// Prepared AI drafts for the frontdesk workspace. The mock AI adapter streams these (lib/adapters/ai.ts).
// FD-02: suggested replies for threads the agent passed to staff. The agent never sends these itself.
const reply = (id: string, patientId: string | undefined, content: Record<string, string>): AIDraft => ({ id, kind: "message", patientId, content, sources: [], flags: [], status: "draft" });

export const drafts: AIDraft[] = [
  reply("fd-reply-wheelchair", "P027", {
    "Reply (Kannada)": "ನಮಸ್ಕಾರ. ನಾಳೆ ಬೆಳಿಗ್ಗೆ ಗೇಟ್ 1ರ ಬಳಿ ವೀಲ್‌ಚೇರ್ ಮತ್ತು ಒಬ್ಬ ಸಹಾಯಕರನ್ನು ಸಿದ್ಧವಾಗಿ ಇಡುತ್ತೇವೆ. ಬಂದ ತಕ್ಷಣ ಸೆಕ್ಯುರಿಟಿ ಡೆಸ್ಕ್‌ನಲ್ಲಿ ಸರಳಾ ದೇವಿ ಅವರ ಹೆಸರು ಹೇಳಿ. – ಪ್ರಿಯಾ, ಮುಂಭಾಗದ ಡೆಸ್ಕ್",
    "English meaning": "Hello. We will keep a wheelchair and a helper ready near Gate 1 tomorrow morning. When you arrive, please give Sarala Devi's name at the security desk. – Priya, Front desk",
  }),
  reply("fd-reply-clinical", "P036", {
    Reply: "Hello Vidya. I have shared your question with Dr Fatima Sheikh's nurse. She will call you on this number before 5 pm today with the doctor's instructions for your medicines before the colonoscopy. Please do not change any medicine until you hear from her. – Priya, Front desk",
  }),
  reply("fd-reply-bill", "P003", {
    Reply: "Hello Imran. Your mother's treatment is under the PM-JAY cashless package, so there is no deposit or advance to pay for the covered treatment. Our care coordinator, Rahul Menon, will meet you in Ward 3B before discharge to go through the papers. – Priya, Front desk",
  }),
];
