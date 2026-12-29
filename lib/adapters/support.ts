// Support adapter (SUP-01, SUP-02). Mock now; in the pilot tasks come from the task service, which
// listens to discharges (care coordinator), scan slots (radiology) and requests from the wards.
import { patients } from "@/data/patients";
import { CLEAN_CHECKLIST, supportTasks, type SupportTask } from "@/data/support";
import { useDemo } from "@/lib/store/demo";
import { K } from "@/lib/store/keys";

/** Same bed id as the discharge board and Flow Master: "Ward 3B" + "04" → "3B-04"; ICU "I4" stays "I4". */
export function bedIdOfPatient(p: { ward?: string; bed?: string }): string | null {
  if (!p.bed) return null;
  const ward = /^Ward (\w+)$/.exec(p.ward ?? "");
  return ward ? `${ward[1]}-${p.bed}` : p.bed;
}

/** SUP-02: every confirmed discharge (shared fact K.dischargeConfirmed) becomes a bed-cleaning task. */
function autoCleaningTasks(): SupportTask[] {
  const kv = useDemo.getState().kv;
  const out: SupportTask[] = [];
  for (const p of patients) {
    if (kv[K.dischargeConfirmed(p.id)] !== true) continue;
    const bedId = bedIdOfPatient(p);
    if (!bedId) continue;
    out.push({
      id: `sup-auto-clean-${p.id}`,
      kind: "clean",
      from: `${p.ward ?? "Ward"} · bed ${p.bed}`,
      bedId,
      patientId: p.id,
      requestedBy: "Care coordinator (discharge confirmed)",
      auto: "discharge",
      detail: {
        en: "Discharge confirmed just now. Full terminal cleaning before the next patient.",
        kn: "ಡಿಸ್ಚಾರ್ಜ್ ಈಗ ಖಚಿತವಾಗಿದೆ. ಮುಂದಿನ ರೋಗಿಗೆ ಮೊದಲು ಸಂಪೂರ್ಣ ಸ್ವಚ್ಛತೆ ಮಾಡಿ.",
        hi: "छुट्टी अभी पक्की हुई है। अगले मरीज़ से पहले पूरी सफ़ाई करें।",
      },
    });
  }
  return out;
}

export const supportApi = {
  /** Auto tasks first (newest), then the seeded list. useQuery refetches when any shared fact changes. */
  tasks: async (): Promise<SupportTask[]> => [...autoCleaningTasks(), ...supportTasks],
  checklist: async () => CLEAN_CHECKLIST,
};

export type { SupportTask };
