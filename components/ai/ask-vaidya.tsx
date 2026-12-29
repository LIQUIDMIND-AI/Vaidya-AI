"use client";

// FR-03: Ask Vaidya (cited Q&A). Opens as a side panel from anywhere and as a full page.
//  - 4 suggested questions for the current cohort
//  - answers stream word by word, each with source chips that open the viewer at the cited page
//  - scope filter: Hospital SOPs, NABH, Insurer policies, Formulary, Web sources
//  - no prepared answer → "I couldn't find this in the hospital's sources", never a made-up one
//  - "Report a wrong answer" awards XP

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUp, Flag, Maximize2, SearchX, Sparkles, ThumbsUp } from "lucide-react";
import { usePersona } from "@/components/shell/app-shell";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { knowledge, NOT_FOUND_TEXT } from "@/lib/adapters/knowledge";
import { useQuery } from "@/lib/adapters/hooks";
import { uid } from "@/lib/format";
import { useDemo } from "@/lib/store/demo";
import { useGame } from "@/lib/store/game";
import { useUI } from "@/lib/store/ui";
import type { Citation, DocType } from "@/lib/types";
import { cn } from "@/lib/utils";
import { FlagDialog } from "./ai-draft-card";
import { SourceChips } from "./citations";

const SCOPES: { id: string; label: string; types: DocType[] }[] = [
  { id: "sop", label: "Hospital SOPs", types: ["SOP"] },
  { id: "nabh", label: "NABH", types: ["NABH"] },
  { id: "insurer", label: "Insurer policies", types: ["InsurerPolicy"] },
  { id: "formulary", label: "Formulary", types: ["Formulary"] },
  { id: "web", label: "Web sources", types: ["Circular", "PackageList"] },
];

interface Turn {
  id: string;
  question: string;
  text: string;
  citations: Citation[];
  state: "thinking" | "streaming" | "done" | "notFound";
  used?: boolean;
  reported?: boolean;
}

const WRONG_REASONS = ["Wrong fact", "Wrong source cited", "Out of date", "Does not answer the question"];

export function AskVaidya({ variant = "panel", seed }: { variant?: "panel" | "page"; seed?: string | null }) {
  const persona = usePersona();
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [scope, setScope] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [report, setReport] = useState<Turn | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const seeded = useRef<string | null>(null);
  const suggestions = useQuery(`ask-suggest:${persona.cohort}:${persona.specialty ?? ""}`, () => knowledge.suggestions(persona.cohort, persona.specialty));

  const patch = (id: string, p: Partial<Turn>) => setTurns((ts) => ts.map((t) => (t.id === id ? { ...t, ...p } : t)));

  const ask = async (question: string) => {
    const q = question.trim();
    if (!q || busy) return;
    setBusy(true);
    setInput("");
    const id = uid("turn");
    setTurns((ts) => [...ts, { id, question: q, text: "", citations: [], state: "thinking" }]);
    const types = scope.length ? SCOPES.filter((s) => scope.includes(s.id)).flatMap((s) => s.types) : undefined;
    let text = "";
    let found = true;
    let citations: Citation[] = [];
    for await (const part of knowledge.ask(q, { cohort: persona.cohort, scope: types })) {
      if (part.notFound) {
        found = false;
        patch(id, { state: "notFound", text: NOT_FOUND_TEXT });
      }
      if (part.token) {
        text += part.token;
        patch(id, { state: "streaming", text });
      }
      if (part.citations) citations = part.citations;
    }
    if (found) {
      patch(id, { state: "done", citations });
      useDemo.getState().addAudit({ action: "suggested", targetId: id, target: `Ask Vaidya · “${q.slice(0, 60)}”`, sources: [...new Set(citations.map((c) => c.title.split(":")[0]))] });
    }
    setBusy(false);
  };

  // A question handed in from elsewhere (e.g. a suggested prompt on a home screen).
  useEffect(() => {
    if (seed && seeded.current !== seed) {
      seeded.current = seed;
      void ask(seed);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seed]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [turns]);

  // "Cited answers used" (Protocol Pro badge, doctor mission): counted once per answer,
  // when the reader opens a source or marks the answer as used.
  const markUsed = (t: Turn) => {
    if (t.used) return;
    patch(t.id, { used: true });
    useGame.getState().track("ask.cited");
  };

  const page = variant === "page";

  return (
    <div className={cn("flex min-h-0 flex-1 flex-col", page && "rounded-xl border border-border bg-card")}>
      {/* Scope filter */}
      <div className="flex shrink-0 flex-wrap items-center gap-1.5 border-b border-border px-4 py-2.5">
        <span className="mr-1 text-[11px] font-medium text-muted-foreground">Search in</span>
        <button type="button" onClick={() => setScope([])} aria-pressed={scope.length === 0} className={cn("rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors", scope.length === 0 ? "border-brand bg-brand-soft text-brand-strong" : "border-border text-muted-foreground hover:bg-muted")}>
          All sources
        </button>
        {SCOPES.map((s) => {
          const on = scope.includes(s.id);
          return (
            <button key={s.id} type="button" aria-pressed={on} onClick={() => setScope((cur) => (on ? cur.filter((x) => x !== s.id) : [...cur, s.id]))} className={cn("rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors", on ? "border-brand bg-brand-soft text-brand-strong" : "border-border text-muted-foreground hover:bg-muted")}>
              {s.label}
            </button>
          );
        })}
      </div>

      {/* Conversation */}
      <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto px-4 py-4" aria-live="polite">
        {turns.length === 0 ? (
          <div className={cn("mx-auto flex h-full max-w-xl flex-col justify-center", page ? "py-10" : "py-4")}>
            <span className="grid size-11 place-items-center rounded-xl bg-brand-soft text-brand">
              <Sparkles aria-hidden className="size-5" />
            </span>
            <h2 className="mt-4 text-lg font-semibold tracking-tight">Ask the hospital's own documents</h2>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">Answers come only from the knowledge hub: SOPs, NABH standards, insurer policies and the formulary. Every answer cites the page it came from.</p>
            <p className="mt-6 mb-2 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">Suggested for {persona.department}</p>
            <ul className="space-y-2">
              {(suggestions ?? []).map((s) => (
                <li key={s.id}>
                  <button type="button" onClick={() => ask(s.question)} data-testid="ask-suggestion" className="flex w-full items-center justify-between gap-3 rounded-xl border border-border bg-card px-3.5 py-2.5 text-left text-sm transition-colors hover:border-brand/40 hover:bg-brand-soft/40">
                    <span>{s.question}</span>
                    <ArrowUp aria-hidden className="size-4 shrink-0 rotate-45 text-muted-foreground" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <ol className="mx-auto flex max-w-2xl flex-col gap-5">
            {turns.map((t) => (
              <li key={t.id} className="flex flex-col gap-2.5">
                <p className="ml-auto max-w-[88%] rounded-2xl rounded-br-md bg-brand px-3.5 py-2 text-sm text-primary-foreground">{t.question}</p>
                <div data-testid="ask-answer" data-state={t.state} className={cn("max-w-[94%] rounded-2xl rounded-bl-md border px-4 py-3", t.state === "notFound" ? "border-warning/30 bg-warning-soft/60" : "border-border bg-card")}>
                  {t.state === "thinking" ? (
                    <p className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span className="flex gap-1">
                        {[0, 1, 2].map((i) => (
                          <span key={i} className="size-1.5 animate-bounce rounded-full bg-brand/60" style={{ animationDelay: `${i * 120}ms` }} />
                        ))}
                      </span>
                      Searching the knowledge hub…
                    </p>
                  ) : t.state === "notFound" ? (
                    <div className="flex items-start gap-2.5">
                      <SearchX aria-hidden className="mt-0.5 size-4 shrink-0 text-warning" />
                      <div>
                        <p className="text-sm font-medium">{t.text}</p>
                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">Vaidya only answers from documents in the knowledge hub, and never makes an answer up. Ask your department lead, or add the document to the hub.</p>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className={cn("text-sm leading-relaxed whitespace-pre-line", t.state === "streaming" && "stream-caret")}>{t.text}</p>
                      {t.state === "done" && (
                        <>
                          <SourceChips citations={t.citations} className="mt-3 border-t border-border/70 pt-3" onOpen={() => markUsed(t)} />
                          <div className="mt-3 flex flex-wrap items-center gap-1.5">
                            <Button size="sm" variant={t.used ? "secondary" : "outline"} onClick={() => markUsed(t)} disabled={t.used}>
                              <ThumbsUp /> {t.used ? "Marked as used" : "I used this answer"}
                            </Button>
                            <Button size="sm" variant="ghost" className="text-muted-foreground" onClick={() => setReport(t)} disabled={t.reported} data-testid="ask-report">
                              <Flag /> {t.reported ? "Reported" : "Report a wrong answer"}
                            </Button>
                          </div>
                        </>
                      )}
                    </>
                  )}
                </div>
              </li>
            ))}
            <div ref={endRef} />
          </ol>
        )}
      </div>

      {/* Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void ask(input);
        }}
        className="shrink-0 border-t border-border p-3"
      >
        <div className="mx-auto flex max-w-2xl items-end gap-2 rounded-xl border border-input bg-background p-1.5 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/20">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void ask(input);
              }
            }}
            rows={1}
            placeholder="Ask about a protocol, an insurer rule, a medicine…"
            aria-label="Ask Vaidya a question"
            data-testid="ask-input"
            className="max-h-32 min-h-9 flex-1 resize-none bg-transparent px-2.5 py-2 text-sm outline-none placeholder:text-muted-foreground"
          />
          <Button type="submit" size="icon-lg" disabled={!input.trim() || busy} aria-label="Send question">
            <ArrowUp />
          </Button>
        </div>
        <p className="mx-auto mt-1.5 max-w-2xl text-center text-[10.5px] text-muted-foreground">Reference only. Prepared answers on synthetic documents; not clinical advice.</p>
      </form>

      {report && (
        <FlagDialog
          open
          onOpenChange={(o) => !o && setReport(null)}
          targetId={report.id}
          title={`Ask Vaidya · “${report.question.slice(0, 60)}”`}
          sources={report.citations.map((c) => c.title.split(":")[0])}
          action="reportAnswer"
          heading="Report a wrong answer"
          reasons={WRONG_REASONS}
          onFlagged={() => patch(report.id, { reported: true })}
        />
      )}
    </div>
  );
}

/** Side panel, opened from the top bar on any screen. */
export function AskPanel() {
  const open = useUI((s) => s.askOpen);
  const seed = useUI((s) => s.askSeed);
  const close = useUI((s) => s.closeAsk);
  return (
    <Sheet open={open} onOpenChange={(o) => !o && close()}>
      <SheetContent className="w-full gap-0 p-0 sm:max-w-[30rem]" data-testid="ask-panel">
        <SheetHeader className="flex-row items-center gap-3 border-b border-border py-3 pr-12">
          <span className="grid size-8 place-items-center rounded-lg bg-brand-soft text-brand">
            <Sparkles aria-hidden className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <SheetTitle>Ask Vaidya</SheetTitle>
            <SheetDescription className="text-xs">Cited answers from the one knowledge hub</SheetDescription>
          </div>
          <Button asChild variant="ghost" size="icon-sm" aria-label="Open full page" title="Open full page" onClick={close}>
            <Link href="/ask">
              <Maximize2 />
            </Link>
          </Button>
        </SheetHeader>
        {open && <AskVaidya variant="panel" seed={seed} />}
      </SheetContent>
    </Sheet>
  );
}
