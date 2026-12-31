"use client";

// SIM-01: Ask Vaidya inside a persona's portal. Every answer is grounded in one of two places and
// says which: the hospital's documents (with citations that open the cited page) or the hospital
// database (with the rows it read). If neither has the answer, it says so and does not guess.

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUp, Check, Database, FileText, Flag, SearchX, Sparkles } from "lucide-react";
import { FlagDialog } from "@/components/ai/flag-dialog";
import { SourceChips } from "@/components/ai/citations";
import { Illustrative } from "@/components/kit";
import type { DbAnswer, SimPersona } from "@/data/sim";
import { matchAnswer } from "@/lib/adapters/knowledge";
import { sleep, streamText } from "@/lib/adapters/stream";
import { useGame } from "@/lib/store/game";
import type { Citation } from "@/lib/types";
import { cn } from "@/lib/utils";

interface Turn {
  id: number;
  q: string;
  text: string;
  state: "thinking" | "streaming" | "done";
  kind: "doc" | "db" | "none";
  citations?: Citation[];
  table?: DbAnswer["table"];
  reported?: boolean;
}

const WRONG_REASONS = ["Wrong fact", "Wrong source cited", "Out of date", "Does not answer the question"];

const NOT_FOUND = "I could not find this in the hospital's documents or database, so I will not guess. Try the name of a policy, a patient list or a record.";
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9\s-]/g, " ").replace(/\s+/g, " ").trim();

function matchDb(q: string, items: DbAnswer[]) {
  const n = norm(q);
  return items.find((d) => norm(d.q) === n) ?? items.find((d) => d.keywords.filter((k) => n.includes(k)).length >= 2) ?? null;
}

function DbTable({ table }: { table: NonNullable<Turn["table"]> }) {
  return (
    <div className="mt-3 overflow-hidden rounded-lg border border-border" data-testid="db-source">
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 border-b border-border bg-surface px-3 py-2 text-[11px] font-medium text-muted-foreground">
        <Database className="size-3.5 text-info" aria-hidden />
        <span className="font-semibold text-foreground">{table.name}</span>
        <span>· read at {table.asOf}</span>
        <Illustrative className="ml-auto" />
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-border/70 text-muted-foreground">
              {table.columns.map((c) => (
                <th key={c} className="px-3 py-1.5 font-medium whitespace-nowrap">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {table.rows.map((r) => (
              <tr key={r.join("|")}>
                {r.map((cell, i) => (
                  <td key={`${i}-${cell}`} className={cn("px-3 py-1.5", i === 0 && "font-medium whitespace-nowrap")}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function SimAsk({ persona, className, tall }: { persona: SimPersona; className?: string; tall?: boolean }) {
  const [report, setReport] = useState<Turn | null>(null);
  const counted = useRef(new Set<string>());
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const nextId = useRef(1);
  const alive = useRef(true);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [turns]);

  const patch = (id: number, p: Partial<Turn>) => alive.current && setTurns((ts) => ts.map((t) => (t.id === id ? { ...t, ...p } : t)));

  const ask = async (raw: string) => {
    const q = raw.trim();
    if (!q || busy) return;
    setBusy(true);
    setInput("");
    const id = nextId.current++;
    const db = matchDb(q, persona.askDb);
    const doc = db ? null : matchAnswer(q);
    const kind: Turn["kind"] = db ? "db" : doc ? "doc" : "none";
    setTurns((ts) => [...ts, { id, q, text: "", state: "thinking", kind }]);
    await sleep(650);
    const full = db?.answer ?? doc?.answer ?? NOT_FOUND;
    let text = "";
    patch(id, { state: "streaming" });
    for await (const chunk of streamText(full, { totalMs: 1300 })) {
      if (!alive.current) return;
      text += chunk;
      patch(id, { text });
    }
    patch(id, { state: "done", text: full, citations: doc?.citations, table: db?.table });
    // A grounded answer counts towards the "cited answers" mission and badge, once per question.
    if (kind !== "none" && alive.current && !counted.current.has(q)) {
      counted.current.add(q);
      useGame.getState().track("ask.cited");
    }
    if (alive.current) setBusy(false);
  };

  const asked = new Set(turns.map((t) => t.q));
  // Alternate document and database questions, so both kinds are always on offer.
  const docQs = persona.askDocs.map((q) => ({ q, kind: "doc" as const })).filter((s) => !asked.has(s.q));
  const dbQs = persona.askDb.map((d) => ({ q: d.q, kind: "db" as const })).filter((s) => !asked.has(s.q));
  const suggestions = Array.from({ length: Math.max(docQs.length, dbQs.length) }, (_, i) => [docQs[i], dbQs[i]]).flat().filter(Boolean);

  const kindPill = (kind: Turn["kind"]) => (
    <p className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold", kind === "doc" ? "bg-brand-soft text-brand-strong" : kind === "db" ? "bg-info-soft text-info" : "bg-muted text-muted-foreground")}>
      {kind === "doc" && <FileText className="size-3" aria-hidden />}
      {kind === "db" && <Database className="size-3" aria-hidden />}
      {kind === "none" && <SearchX className="size-3" aria-hidden />}
      {kind === "doc" ? "From hospital documents" : kind === "db" ? "From the hospital database" : "Not found in any source"}
    </p>
  );
  const suggestButton = (s: (typeof suggestions)[number], shape: "card" | "row" | "pill") => (
    <button
      key={s.q}
      type="button"
      disabled={busy}
      onClick={() => ask(s.q)}
      data-testid={`suggest-${s.kind}`}
      className={cn(
        "border border-border bg-background text-left font-medium transition-colors hover:border-brand/50 hover:bg-brand-soft/40 disabled:opacity-50",
        shape === "card" && "flex items-start gap-2.5 rounded-xl p-3 text-[13px] leading-snug",
        shape === "row" && "flex items-center gap-2 rounded-lg px-3 py-2 text-[13px]",
        shape === "pill" && "inline-flex max-w-[22rem] shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs",
      )}
    >
      {s.kind === "doc" ? <FileText className={cn("shrink-0 text-brand", shape === "card" ? "mt-0.5 size-4" : "size-3.5")} aria-hidden /> : <Database className={cn("shrink-0 text-info", shape === "card" ? "mt-0.5 size-4" : "size-3.5")} aria-hidden />}
      <span className={cn("min-w-0 flex-1", shape === "pill" && "truncate")}>{s.q}</span>
    </button>
  );

  return (
    <section className={cn("flex flex-col overflow-hidden rounded-2xl border border-border bg-card", tall && "h-[calc(100dvh-13.5rem)] min-h-[34rem]", className)} data-testid="sim-ask">
      <header className={cn("flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-border", tall ? "px-5 py-3" : "px-4 py-3.5")}>
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand text-primary-foreground">
          <Sparkles className="size-4" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-[15px] leading-tight font-semibold">Ask Vaidya</h2>
          <p className="truncate text-xs text-muted-foreground">{tall ? `Questions suggested for ${persona.name}` : "Every answer shows its source"}</p>
        </div>
        <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
          <span className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-2 py-0.5 text-brand-strong">
            <FileText className="size-3" aria-hidden /> 12 documents
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-info-soft px-2 py-0.5 text-info">
            <Database className="size-3" aria-hidden /> {tall ? "Hospital database" : "Database"}
          </span>
        </div>
      </header>

      <div ref={scroller} className={cn("scrollbar-thin flex-1 overflow-y-auto", tall ? "space-y-6 px-5 py-5" : "max-h-[26rem] space-y-4 p-4", !tall && turns.length === 0 && "hidden")}>
        {tall && turns.length === 0 && (
          <div className="mx-auto flex h-full max-w-2xl flex-col items-center justify-center text-center">
            <span className="grid size-12 place-items-center rounded-2xl bg-brand-soft text-brand">
              <Sparkles className="size-6" aria-hidden />
            </span>
            <h3 className="mt-4 text-xl font-semibold tracking-tight">What do you need to check?</h3>
            <p className="mt-1 max-w-md text-sm leading-relaxed text-muted-foreground">Ask about a policy, a patient list or a record. If the hospital&apos;s sources do not hold the answer, Vaidya says so and does not guess.</p>
            <div className="mt-6 grid w-full gap-2 text-left sm:grid-cols-2">{suggestions.slice(0, 4).map((s) => suggestButton(s, "card"))}</div>
          </div>
        )}
        {turns.map((t) => (
          <motion.div key={t.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={tall ? "space-y-3" : "space-y-2"}>
            <p className={cn("ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-brand text-primary-foreground", tall ? "px-4 py-2.5 text-sm" : "px-3.5 py-2 text-[13px]")}>{t.q}</p>
            <div className="flex items-start gap-3">
              {tall && (
                <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand">
                  <Sparkles className="size-4" aria-hidden />
                </span>
              )}
              <div className={cn("min-w-0 flex-1", !tall && "rounded-2xl rounded-bl-md border border-border bg-background p-3.5")} data-testid="ask-answer" data-kind={t.kind} data-state={t.state}>
                {t.state === "thinking" ? (
                  <p className={cn("flex items-center gap-2 text-[13px] text-muted-foreground", tall && "h-8")}>
                    <span className="size-1.5 animate-pulse rounded-full bg-brand" />
                    {t.kind === "db" ? "Reading the hospital database..." : "Searching the hospital's documents..."}
                  </p>
                ) : (
                  <>
                    {kindPill(t.kind)}
                    <p className={cn("mt-2 leading-relaxed whitespace-pre-line", tall ? "text-sm" : "text-[13px]", t.state === "streaming" && "stream-caret")}>{t.text}</p>
                    {t.state === "done" && t.citations && <SourceChips citations={t.citations} className="mt-3" />}
                    {t.state === "done" && t.table && <DbTable table={t.table} />}
                    {t.state === "done" && t.kind !== "none" && (
                      <div className="mt-3 flex justify-end">
                        {t.reported ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-success">
                            <Check className="size-3" aria-hidden /> Reported for review
                          </span>
                        ) : (
                          <button type="button" onClick={() => setReport(t)} data-testid="ask-report" className="inline-flex h-7 items-center gap-1 rounded-md border border-border px-2 text-[11px] font-medium text-muted-foreground transition-colors hover:border-danger/50 hover:text-danger">
                            <Flag className="size-3" aria-hidden /> Report a wrong answer
                          </button>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className={cn("space-y-2.5 bg-card", tall ? "border-t border-border px-5 py-3.5" : "p-4", !tall && turns.length > 0 && "border-t border-border")}>
        {!tall && suggestions.length > 0 && <div className="flex flex-col gap-1.5">{suggestions.slice(0, turns.length ? 2 : 4).map((s) => suggestButton(s, "row"))}</div>}
        {tall && turns.length > 0 && suggestions.length > 0 && <div className="scrollbar-thin flex gap-2 overflow-x-auto pb-0.5">{suggestions.slice(0, 4).map((s) => suggestButton(s, "pill"))}</div>}
        <form
          className="flex items-center gap-2 rounded-xl border border-input bg-background p-1.5 pl-3.5 transition-shadow focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/30"
          onSubmit={(e) => {
            e.preventDefault();
            ask(input);
          }}
        >
          <input value={input} onChange={(e) => setInput(e.target.value)} placeholder={tall ? "Ask about a policy, a patient list or a record…" : "Ask your own question…"} aria-label="Ask Vaidya a question" data-testid="ask-input" className="h-9 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
          <button type="submit" disabled={busy || !input.trim()} aria-label="Send" className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground transition-colors hover:bg-primary/85 disabled:opacity-40">
            <ArrowUp className="size-4" aria-hidden />
          </button>
        </form>
      </div>
      {report && (
        <FlagDialog
          open
          onOpenChange={(o) => !o && setReport(null)}
          targetId={`ask-${persona.id}-${report.id}`}
          title={`Ask Vaidya · “${report.q.slice(0, 60)}”`}
          sources={report.citations?.map((c) => c.title.split(":")[0]) ?? (report.table ? [report.table.name] : [])}
          action="reportAnswer"
          heading="Report a wrong answer"
          reasons={WRONG_REASONS}
          onFlagged={() => patch(report.id, { reported: true })}
        />
      )}
    </section>
  );
}
