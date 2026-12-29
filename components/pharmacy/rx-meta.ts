// PH-01: labels, icons and formulary citations for prescription flags.
import { Copy, FlaskConical, Pill, ShieldAlert, SpellCheck, type LucideIcon } from "lucide-react";
import { cite } from "@/lib/adapters/knowledge";
import type { RxFlag } from "@/lib/adapters/ai";
import type { Citation } from "@/lib/types";

export const flagTypeMeta: Record<RxFlag["type"], { label: string; icon: LucideIcon }> = {
  interaction: { label: "Interaction", icon: FlaskConical },
  dose: { label: "Dose out of range", icon: Pill },
  allergy: { label: "Allergy clash", icon: ShieldAlert },
  duplicate: { label: "Duplicate therapy", icon: Copy },
  lasa: { label: "Look-alike name", icon: SpellCheck },
};

export function flagCitations(flag: RxFlag): Citation[] {
  switch (flag.type) {
    case "interaction":
      return [cite("formulary", "5.", "Warfarin with NSAIDs such as diclofenac, ibuprofen or aspirin for pain increases the risk of serious bleeding; avoid the combination and use paracetamol for pain.")];
    case "allergy":
      return [cite("formulary", "9.", "The pharmacist does not dispense against an allergy clash until the prescriber has reviewed it.")];
    case "dose":
      return [cite("formulary", "8.", "Oral and intravenous doses count towards the same daily limit.")];
    case "duplicate":
      return [cite("formulary", "5.", "Two medicines of the same class, for example two NSAIDs, are duplicate therapy and are flagged.")];
    case "lasa":
      return [cite("formulary", "4.", "Glycimet (metformin) and Glimera (glimepiride)."), cite("nabh-mom", "MOM 4")];
  }
}

export interface FlagResolution {
  status: "sent" | "overridden";
  /** Doctor asked, or the override reason. */
  detail: string;
  note?: string;
  at: string;
  by: string;
}

export const RX_FLAGS_KEY = "pharmacy:rxFlags";
export const RX_DISPENSED_KEY = "pharmacy:dispensed";
