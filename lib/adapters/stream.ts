// Helpers that make prepared content feel like a live model (Build plan: mock behaviour rules).

import { seeded } from "@/lib/format";

const rand = seeded(20261229);

export const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** 300–900 ms of seeded delay, so the demo is repeatable. Used on every AI call. */
export function latency(min = 300, max = 900): Promise<void> {
  return sleep(min + rand() * (max - min));
}

/** Emit prepared text in small chunks every 20–40 ms. `totalMs` caps the whole stream. */
export async function* streamText(text: string, opts: { totalMs?: number } = {}): AsyncIterable<string> {
  const words = text.split(/(\s+)/);
  const per = opts.totalMs ? Math.max(6, Math.min(40, opts.totalMs / Math.max(1, words.length / 2))) : 0;
  let i = 0;
  while (i < words.length) {
    // 1–3 words per chunk
    const take = 2 + Math.floor(rand() * 4);
    yield words.slice(i, i + take).join("");
    i += take;
    await sleep(per || 20 + rand() * 20);
  }
}
