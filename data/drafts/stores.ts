import type { AIDraft } from "@/lib/types";

// Prepared AI drafts for the stores workspace. The mock AI adapter streams these (lib/adapters/ai.ts).
// Stock Keeper has no free-text AI drafts in the prototype: its AI outputs are suggestions
// (duplicate groups, forecasts, HS codes) that the stores manager accepts or rejects one by one.
export const drafts: AIDraft[] = [];
