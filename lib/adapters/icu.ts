// ICU adapter: bed grid, deterioration flags and acceptance counts.
// Mock now; in the pilot this reads the monitor feed and the ICU chart through the Data service.

import { acceptanceSeed, DISMISS_REASONS, icuBeds, icuFlags } from "@/data/icu";
import { latency } from "./stream";

export type { IcuBed, IcuFlag, IcuLine, FlagValue } from "@/data/icu";

export const icuApi = {
  beds: async () => {
    await latency(80, 160);
    return icuBeds;
  },
  flags: async () => icuFlags,
  acceptance: async () => acceptanceSeed,
  dismissReasons: async () => [...DISMISS_REASONS],
};
