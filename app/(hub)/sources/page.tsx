"use client";

// FR-05: Connected sources. Three cards: the hospital database (via MCP), the PDF library
// and the web crawler with its jobs. "Run now" animates a run and adds one change item.

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CircleAlert, Database, FileText, Globe, Loader2, Lock, Play, RefreshCw, Table2 } from "lucide-react";
import { Illustrative, PageHeader, Panel, StatusPill } from "@/components/kit";
import { Button } from "@/components/ui/button";
import { crawl } from "@/lib/adapters/crawl";
import { data } from "@/lib/adapters/data";
import { useQuery } from "@/lib/adapters/hooks";
import { knowledge } from "@/lib/adapters/knowledge";
import { num, timeAgo } from "@/lib/format";
import { toast } from "@/components/shell/toasts";

const tableRows: Record<string, string> = { patients: "40", admissions: "18 open", beds: "200", claims: "16", pharmacy_stock: "30 items" };

export default function SourcesPage() {
  const docs = useQuery("knowledge:docs", () => knowledge.listDocs());
  const jobs = useQuery("crawl:jobs", () => crawl.jobs());
  const [running, setRunning] = useState<string | null>(null);
  const pdfs = (docs ?? []).filter((d) => d.source === "pdf");
  const pages = pdfs.reduce((n, d) => n + d.pages.length, 0);

  const run = async (jobId: string, name: string) => {
    setRunning(jobId);
    for await (const step of crawl.runNow(jobId)) {
      if (step.status === "ok") toast({ kind: "info", title: `Crawl finished: ${name}`, body: "1 change found and added to the knowledge hub." });
    }
    setRunning(null);
  };

  return (
    <>
      <PageHeader title="Connected sources" description="Everything Vaidya knows comes from three places, feeding one hub. In the pilot, these connect to your systems." />

      <div className="grid items-start gap-5 xl:grid-cols-2">
        {/* Hospital database via MCP */}
        <Panel
          title={
            <span className="flex items-center gap-2">
              <Database className="size-4 text-brand" /> Hospital database
            </span>
          }
          description={data.source.label}
          action={<StatusPill tone="success">Connected</StatusPill>}
          data-testid="source-mcp"
        >
          <div className="flex flex-wrap gap-2">
            <StatusPill tone="info" icon={Lock} size="md">
              Read-only
            </StatusPill>
            <StatusPill tone="neutral" icon={RefreshCw} size="md">
              Last sync {timeAgo(data.source.lastSync)}
            </StatusPill>
          </div>
          <p className="mt-4 mb-2 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">Tables exposed</p>
          <ul className="divide-y divide-border/70 rounded-lg border border-border">
            {data.source.tables.map((t) => (
              <li key={t} className="flex items-center justify-between px-3 py-2 text-[13px]">
                <span className="flex items-center gap-2 font-mono">
                  <Table2 className="size-3.5 text-muted-foreground" /> {t}
                </span>
                <span className="tabular text-xs text-muted-foreground">{tableRows[t]}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            The hospital's HIS stays where it is. An MCP server exposes chosen tables read-only; nothing is copied out per department. In this prototype the data is mock JSON behind the same adapter.
          </p>
        </Panel>

        {/* PDF library */}
        <Panel
          title={
            <span className="flex items-center gap-2">
              <FileText className="size-4 text-brand" /> PDF library
            </span>
          }
          description="SOPs, NABH standards, insurer policy wordings and the formulary"
          action={<StatusPill tone="success">Indexed</StatusPill>}
          data-testid="source-pdf"
        >
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-surface p-3">
              <p className="tabular text-2xl font-semibold">{pdfs.length}</p>
              <p className="text-xs text-muted-foreground">documents</p>
            </div>
            <div className="rounded-lg bg-surface p-3">
              <p className="tabular text-2xl font-semibold">{num(pages)}</p>
              <p className="text-xs text-muted-foreground">pages, split into cited sections</p>
            </div>
          </div>
          <ul className="mt-3 space-y-1.5">
            {pdfs.slice(0, 4).map((d) => (
              <li key={d.id}>
                <Link href={`/knowledge/${d.id}`} className="flex items-center justify-between gap-3 rounded-md px-2 py-1.5 text-[13px] hover:bg-muted">
                  <span className="truncate">{d.title}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">{d.pages.length} pages</span>
                </Link>
              </li>
            ))}
          </ul>
          <Button asChild variant="outline" className="mt-3">
            <Link href="/knowledge">
              Open the knowledge hub <ArrowRight />
            </Link>
          </Button>
        </Panel>

        {/* Web crawler */}
        <Panel
          className="xl:col-span-2"
          flush
          title={
            <span className="flex items-center gap-2">
              <Globe className="size-4 text-brand" /> Web crawler
            </span>
          }
          description="Keeps public sources current: insurer rule pages, IRDAI circulars, CDSCO drug alerts and the PM-JAY package list"
          action={<Illustrative>Simulated</Illustrative>}
          data-testid="source-crawl"
        >
          <ul className="divide-y divide-border/70">
            {(jobs ?? []).map((j) => {
              const busy = running === j.id || j.status === "running";
              return (
                <li key={j.id} className="px-4 py-3.5" data-testid="crawl-job">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    <div className="min-w-0 flex-1 basis-64">
                      <p className="text-sm font-medium">{j.name}</p>
                      <p className="truncate font-mono text-[11px] text-muted-foreground">{j.url}</p>
                    </div>
                    {busy ? (
                      <StatusPill tone="info" icon={Loader2} className="[&>svg]:animate-spin">
                        Running
                      </StatusPill>
                    ) : j.status === "failed" ? (
                      <StatusPill tone="danger" icon={CircleAlert}>
                        Failed
                      </StatusPill>
                    ) : (
                      <StatusPill tone="success">OK</StatusPill>
                    )}
                    <span className="w-28 text-xs text-muted-foreground">{j.schedule}</span>
                    <span className="w-24 text-xs text-muted-foreground">Ran {timeAgo(j.lastRun)}</span>
                    <span className="w-32">
                      {j.changesFound > 0 ? (
                        <StatusPill tone="warning" icon={null} data-testid="changes-found">
                          {j.changesFound} change{j.changesFound > 1 ? "s" : ""} found
                        </StatusPill>
                      ) : (
                        <span className="text-xs text-muted-foreground">No changes</span>
                      )}
                    </span>
                    <Button variant="outline" disabled={!!running} onClick={() => run(j.id, j.name)} data-testid="run-now">
                      {busy ? <Loader2 className="animate-spin" /> : <Play />} Run now
                    </Button>
                  </div>
                  {busy && (
                    <div className="mt-3 h-1 overflow-hidden rounded-full bg-muted">
                      <div className="h-full w-1/3 animate-[crawl_1.3s_ease-in-out_infinite] rounded-full bg-brand" />
                    </div>
                  )}
                  {j.changes.length > 0 && (
                    <ul className="mt-2.5 space-y-1.5">
                      {j.changes.map((c, i) => (
                        <li key={i} className="flex items-start gap-2 rounded-lg bg-warning-soft/60 px-3 py-2 text-[13px] leading-snug">
                          <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-warning" />
                          <span>
                            {c.text} <span className="text-xs text-muted-foreground">· {timeAgo(c.at)}</span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
          <style>{`@keyframes crawl { 0% { transform: translateX(-100%); } 100% { transform: translateX(300%); } }`}</style>
        </Panel>
      </div>
      <p className="mt-4 text-xs text-muted-foreground">URLs are placeholders on a reserved example domain. Nothing is fetched from the internet in the prototype.</p>
    </>
  );
}
