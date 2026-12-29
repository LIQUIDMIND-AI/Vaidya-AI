import { hoursAgo, minsAgo } from "@/lib/format";
import type { CrawlJob } from "@/lib/types";

// Mock crawl jobs (FR-05). URLs are placeholders on a reserved example domain: nothing is fetched.
export const crawlJobs = (): CrawlJob[] => [
  { id: "crawl-clearpath", name: "ClearPath TPA rule pages", url: "https://clearpath-tpa.example/network/rules", status: "ok", lastRun: minsAgo(55), changesFound: 1, schedule: "Every 6 hours", changes: [{ at: minsAgo(55), text: "Deduction reasons: 'coding mismatch' now needs the discharge summary attached to the appeal." }] },
  { id: "crawl-orbit", name: "Orbit Health Insurance pre-auth rules", url: "https://orbit-health.example/providers/cashless", status: "ok", lastRun: hoursAgo(3), changesFound: 0, schedule: "Every 6 hours", changes: [] },
  { id: "crawl-meridian", name: "Meridian General Insurance provider circulars", url: "https://meridian-general.example/hospitals/circulars", status: "ok", lastRun: hoursAgo(5), changesFound: 0, schedule: "Daily", changes: [] },
  { id: "crawl-regulator", name: "IRDAI circulars (cashless timelines)", url: "https://regulator.example/circulars/health", status: "ok", lastRun: hoursAgo(11), changesFound: 0, schedule: "Daily", changes: [] },
  { id: "crawl-cdsco", name: "CDSCO drug alerts and recalls", url: "https://drug-regulator.example/alerts", status: "ok", lastRun: hoursAgo(2), changesFound: 0, schedule: "Every 2 hours", changes: [] },
  { id: "crawl-pmjay", name: "PM-JAY package list", url: "https://health-scheme.example/packages", status: "failed", lastRun: hoursAgo(26), changesFound: 0, schedule: "Weekly", changes: [] },
];

/** The change each job "finds" when the presenter presses Run now. */
export const crawlFindings: Record<string, string> = {
  "crawl-clearpath": "Enhancement requests: itemised reason is now mandatory above ₹25,000.",
  "crawl-orbit": "Rule 4.2 updated: HbA1c report accepted if dated within 90 days (was 60).",
  "crawl-meridian": "New circular: stent invoices must show the price-cap category.",
  "crawl-regulator": "Clarification: the 3-hour discharge authorisation clock starts when the final bill is received.",
  "crawl-cdsco": "New alert: one batch of paracetamol infusion recalled (batch PCM-2291). Sent to Pharmacy recall tracer.",
  "crawl-pmjay": "Package list refreshed: 4 package rates revised in orthopaedics.",
};
