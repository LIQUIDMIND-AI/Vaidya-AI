// Crawl adapter: the web crawler that keeps public sources current (FR-05).
// Mock now; in the pilot this is a scheduled crawler with change alerts.

import { crawlFindings, crawlJobs } from "@/data/crawl";
import { getShared, useDemo } from "@/lib/store/demo";
import type { CrawlJob } from "@/lib/types";
import { sleep } from "./stream";

export interface CrawlAdapter {
  jobs(): Promise<CrawlJob[]>;
  runNow(jobId: string): AsyncIterable<{ status: CrawlJob["status"]; changesFound?: number }>;
}

type Override = Partial<Pick<CrawlJob, "status" | "lastRun" | "changesFound" | "changes">>;
const KEY = "crawl:overrides";

export const crawl: CrawlAdapter = {
  async jobs() {
    const over = getShared<Record<string, Override>>(KEY, {});
    return crawlJobs().map((j) => ({ ...j, ...(over[j.id] ?? {}) }));
  },

  async *runNow(jobId) {
    const patch = (o: Override) => {
      const over = getShared<Record<string, Override>>(KEY, {});
      useDemo.getState().setKV(KEY, { ...over, [jobId]: { ...(over[jobId] ?? {}), ...o } });
    };
    patch({ status: "running" });
    yield { status: "running" };
    await sleep(2600);
    const job = (await this.jobs()).find((j) => j.id === jobId)!;
    const now = new Date().toISOString();
    const changes = [{ at: now, text: crawlFindings[jobId] ?? "One page changed since the last run." }, ...job.changes];
    patch({ status: "ok", lastRun: now, changesFound: job.changesFound + 1, changes });
    yield { status: "ok", changesFound: job.changesFound + 1 };
  },
};
