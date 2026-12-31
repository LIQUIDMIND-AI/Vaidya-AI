"use client";

// FILES-01: Patient files. Add a patient's papers, then ask Vaidya about them. Each answer can
// carry text, a chart or an illustration, and always lists what it was grounded in:
// the patient's documents, medical knowledge, crawled web sources, clinician feedback and
// similar past cases. Scripted: nothing is really read and no model is called.

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUp, Check, ExternalLink, FileUp, Flag, Loader2, Plus, SearchX, ShieldCheck, Sparkles, ThumbsUp } from "lucide-react";
import { FlagDialog } from "@/components/ai/flag-dialog";
import { Avatar } from "@/components/kit";
import { Icon } from "@/components/kit/icon";
import { toast } from "@/components/shell/toasts";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { GROUNDS, NOT_IN_FILE, REVIEW_NOTE, caseFiles, matchCaseAnswer, type CaseAnswer, type CaseDoc, type CaseFile, type DocKind, type Evidence, type Ground } from "@/data/casefiles";
import { sleep, streamText } from "@/lib/adapters/stream";
import { useGame } from "@/lib/store/game";
import { cn } from "@/lib/utils";
import { FigureCard } from "./figures";

const GROUND_ORDER: Ground[] = ["record", "knowledge", "web", "feedback", "cases"];
const groundTone: Record<Ground, string> = {
  record: "bg-brand-soft text-brand-strong",
  knowledge: "bg-info-soft text-info",
  web: "bg-success-soft text-success",
  feedback: "bg-xp-soft text-xp",
  cases: "bg-muted text-foreground",
};
const docIcon: Record<DocKind, string> = {
  "Lab report": "TestTubes",
  Consultation: "Stethoscope",
  Imaging: "ScanLine",
  ECG: "Activity",
  Prescription: "Pill",
  "Discharge summary": "FileOutput",
  Pathology: "Microscope",
  Insurance: "ShieldCheck",
  Uploaded: "Paperclip",
};
const THINKING = ["Reading the documents in this file", "Checking medical knowledge and web sources", "Looking at clinician feedback", "Finding similar past cases"];
const WRONG_REASONS = ["Wrong fact", "Wrong source cited", "Misread the document", "Reads like advice"];

interface Turn {
  id: number;
  q: string;
  state: "thinking" | "streaming" | "done";
  step: number;
  text: string;
  answer: CaseAnswer | null;
  feedback?: "right" | "reported";
}
interface RoomState {
  /** Documents added during the demo (the sample, or the user's own files). */
  added: CaseDoc[];
  /** Ids of documents still being read. */
  reading: string[];
  turns: Turn[];
}
const emptyRoom: RoomState = { added: [], reading: [], turns: [] };

function GroundChip({ ground, count, className }: { ground: Ground; count?: number; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap", groundTone[ground], className)}>
      <Icon name={GROUNDS[ground].icon} className="size-3" />
      {count !== undefined && <span className="tabular">{count}</span>}
      {GROUNDS[ground].short}
    </span>
  );
}

function DocViewer({ doc, line, patient, onClose }: { doc: CaseDoc | null; line?: number; patient: string; onClose: () => void }) {
  return (
    <Dialog open={!!doc} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-xl" data-testid="doc-viewer">
        {doc && (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Icon name={docIcon[doc.kind]} className="size-4 text-brand" /> {doc.title}
              </DialogTitle>
              <DialogDescription>
                {doc.from} · {doc.date} · {doc.pages} {doc.pages === 1 ? "page" : "pages"}
              </DialogDescription>
            </DialogHeader>
            <div className="rounded-lg border border-border bg-background p-5 shadow-sm">
              <p className="flex items-baseline justify-between gap-3 border-b border-border pb-3 text-xs text-muted-foreground">
                <span className="text-sm font-semibold text-foreground">{doc.from}</span>
                <span>Patient: {patient}</span>
              </p>
              <dl className="mt-2 divide-y divide-border/60 text-[13px]">
                {doc.lines.map(([k, v], i) => (
                  <div key={k} data-cited={i === line} className={cn("grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3 px-2 py-2", i === line && "rounded-md bg-xp-soft ring-1 ring-xp/40")}>
                    <dt className="text-muted-foreground">{k}</dt>
                    <dd className="font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <p className="text-xs text-muted-foreground">{line !== undefined ? "The highlighted line is the one the answer used." : "Synthetic document, shown as read by Vaidya."}</p>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function EvidenceList({ evidence, onOpen }: { evidence: Evidence[]; onOpen: (e: Evidence) => void }) {
  const counts = GROUND_ORDER.map((g) => [g, evidence.filter((e) => e.ground === g).length] as const).filter(([, n]) => n > 0);
  const sorted = [...evidence].sort((a, b) => GROUND_ORDER.indexOf(a.ground) - GROUND_ORDER.indexOf(b.ground));
  return (
    <div className="mt-4" data-testid="answer-sources">
      <p className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
        Grounded in
        {counts.map(([g, n]) => (
          <GroundChip key={g} ground={g} count={n} className="tracking-normal normal-case" />
        ))}
      </p>
      <ol className="mt-2 divide-y divide-border/70 overflow-hidden rounded-xl border border-border bg-background">
        {sorted.map((e, i) => (
          <li key={`${e.title}-${e.ref}-${i}`} className="flex items-start gap-3 px-3 py-2.5" data-ground={e.ground}>
            <span className={cn("mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg", groundTone[e.ground])}>
              <Icon name={GROUNDS[e.ground].icon} className="size-3.5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] leading-snug">
                <span className="font-semibold">{e.title}</span>
                <span className="text-muted-foreground"> · {e.ref}</span>
              </p>
              <p className="mt-0.5 border-l-2 border-border pl-2 text-xs leading-relaxed text-muted-foreground">“{e.quote}”</p>
            </div>
            {e.docId && (
              <button type="button" onClick={() => onOpen(e)} data-testid="open-source" className="inline-flex shrink-0 items-center gap-1 rounded-md border border-border px-2 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:border-brand/50 hover:text-foreground">
                Open <ExternalLink className="size-3" aria-hidden />
              </button>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

function Room({ file, room, update }: { file: CaseFile; room: RoomState; update: (fn: (r: RoomState) => RoomState) => void }) {
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [viewer, setViewer] = useState<{ doc: CaseDoc; line?: number } | null>(null);
  const [report, setReport] = useState<Turn | null>(null);
  const nextId = useRef(1);
  const alive = useRef(true);
  const counted = useRef(new Set<string>());
  const scroller = useRef<HTMLDivElement>(null);
  const picker = useRef<HTMLInputElement>(null);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [room.turns]);

  const docs = [...file.docs, ...room.added];
  const ready = new Set(docs.filter((d) => !room.reading.includes(d.id)).map((d) => d.id));
  const sampleAdded = room.added.some((d) => d.id === file.sample.id);
  const patch = (id: number, p: Partial<Turn>) => alive.current && update((r) => ({ ...r, turns: r.turns.map((t) => (t.id === id ? { ...t, ...p } : t)) }));

  const addDoc = async (doc: CaseDoc, read: boolean) => {
    update((r) => ({ ...r, added: [...r.added, doc], reading: [...r.reading, doc.id] }));
    await sleep(1700);
    if (!alive.current) return;
    update((r) => ({ ...r, reading: r.reading.filter((x) => x !== doc.id) }));
    toast(read ? { kind: "info", title: `${doc.title} added`, body: `${doc.pages} ${doc.pages === 1 ? "page" : "pages"} read and indexed. Vaidya can now answer from it.` } : { kind: "info", title: `${doc.title} stored`, body: "In this prototype, your own files are stored but not read." });
  };

  const onPick = (files: FileList | null) => {
    const f = files?.[0];
    if (!f) return;
    addDoc({ id: `up-${Date.now()}`, kind: "Uploaded", title: f.name, from: "Uploaded by you", date: "Today", pages: 1, lines: [["Status", "Stored in this file"], ["Note", "In this prototype, your own files are not read. Add the sample document to see a new document being used."]] }, false);
    if (picker.current) picker.current.value = "";
  };

  const ask = async (raw: string) => {
    const q = raw.trim();
    if (!q || busy) return;
    setBusy(true);
    setInput("");
    const id = nextId.current++;
    const answer = matchCaseAnswer(file, q, ready);
    update((r) => ({ ...r, turns: [...r.turns, { id, q, state: "thinking", step: 0, text: "", answer }] }));
    for (let step = 1; step <= THINKING.length; step++) {
      await sleep(420);
      if (!alive.current) return;
      patch(id, { step });
    }
    const full = answer?.text ?? NOT_IN_FILE;
    let text = "";
    patch(id, { state: "streaming" });
    for await (const chunk of streamText(full, { totalMs: 1400 })) {
      if (!alive.current) return;
      text += chunk;
      patch(id, { text });
    }
    patch(id, { state: "done", text: full });
    if (answer && !counted.current.has(answer.id)) {
      counted.current.add(answer.id);
      useGame.getState().track("ask.cited");
    }
    if (alive.current) setBusy(false);
  };

  const openEvidence = (e: Evidence) => {
    const doc = docs.find((d) => d.id === e.docId);
    if (!doc) return;
    setViewer({ doc, line: e.line });
    useGame.getState().track("source.opened");
  };

  const asked = new Set(room.turns.map((t) => t.answer?.id));
  const suggestions = file.answers.filter((a) => !asked.has(a.id) && (!a.needs || ready.has(a.needs)));
  const who = `${file.patient.name}, ${file.patient.age}, ${file.patient.sex === "M" ? "male" : "female"}`;

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">
      {/* ------------------------------------------------ documents */}
      <aside className="space-y-4 lg:sticky lg:top-6">
        <section className="rounded-2xl border border-border bg-card" data-testid="doc-shelf">
          <header className="flex items-center justify-between px-4 pt-4">
            <h2 className="text-[15px] font-semibold">Documents</h2>
            <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground tabular">{docs.length}</span>
          </header>
          <ul className="mt-2 px-2">
            {docs.map((d) => {
              const reading = room.reading.includes(d.id);
              return (
                <li key={d.id}>
                  <button type="button" disabled={reading} onClick={() => setViewer({ doc: d })} data-testid="doc-item" data-doc={d.id} className="flex w-full items-center gap-3 rounded-xl p-2 text-left transition-colors hover:bg-muted disabled:cursor-default disabled:hover:bg-transparent">
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand">
                      <Icon name={docIcon[d.kind]} className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-semibold">{d.title}</span>
                      <span className="block truncate text-[11px] text-muted-foreground">
                        {reading ? "Reading and indexing…" : `${d.kind === "Uploaded" ? "Your file" : d.kind} · ${d.date}`}
                      </span>
                    </span>
                    {reading ? <Loader2 className="size-4 shrink-0 animate-spin text-brand" aria-hidden /> : <Check className="size-4 shrink-0 text-success" aria-label="Read" />}
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="m-3 mt-2 rounded-xl border border-dashed border-border bg-surface p-3">
            <p className="flex items-center gap-2 text-[13px] font-semibold">
              <FileUp className="size-4 text-brand" aria-hidden /> Add a document
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">Test reports, old consultations, scans, prescriptions. PDF or photo.</p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {!sampleAdded && (
                <button type="button" onClick={() => addDoc(file.sample, true)} data-testid="add-sample" className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary px-2.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/85">
                  <Plus className="size-3.5" aria-hidden /> Add {file.sample.title.toLowerCase()}
                </button>
              )}
              <button type="button" onClick={() => picker.current?.click()} className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-semibold transition-colors hover:bg-muted">
                Choose a file
              </button>
              <input ref={picker} type="file" accept=".pdf,image/*" className="sr-only" aria-label="Choose a file to add" onChange={(e) => onPick(e.target.files)} />
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-card p-4">
          <h2 className="text-[15px] font-semibold">What answers are grounded in</h2>
          <ul className="mt-3 space-y-3">
            {GROUND_ORDER.map((g) => (
              <li key={g} className="flex items-start gap-2.5">
                <span className={cn("mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg", groundTone[g])}>
                  <Icon name={GROUNDS[g].icon} className="size-3.5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[13px] font-semibold">{GROUNDS[g].label}</span>
                  <span className="block text-xs leading-relaxed text-muted-foreground">{GROUNDS[g].blurb}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      </aside>

      {/* ------------------------------------------------ chat */}
      <section className="flex h-[calc(100dvh-16.5rem)] min-h-[32rem] flex-col overflow-hidden rounded-2xl border border-border bg-card" data-testid="file-chat">
        <header className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-border px-5 py-3">
          <span className="grid size-8 place-items-center rounded-lg bg-brand text-primary-foreground">
            <Sparkles className="size-4" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-[15px] leading-tight font-semibold">Ask about {file.patient.name}&apos;s file</h2>
            <p className="truncate text-xs text-muted-foreground">
              {who} · {file.patient.uhid} · {ready.size} documents read
            </p>
          </div>
          <span className="hidden items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-[11px] font-medium text-muted-foreground sm:inline-flex">
            <ShieldCheck className="size-3.5 text-brand" aria-hidden /> For the doctor&apos;s review
          </span>
        </header>

        <div ref={scroller} className="scrollbar-thin flex-1 space-y-6 overflow-y-auto px-5 py-5">
          {room.turns.length === 0 && (
            <div className="mx-auto flex h-full max-w-xl flex-col items-center justify-center text-center">
              <span className="grid size-12 place-items-center rounded-2xl bg-brand-soft text-brand">
                <Sparkles className="size-6" aria-hidden />
              </span>
              <h3 className="mt-4 text-lg font-semibold tracking-tight">What would you like to know?</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                Vaidya has read {ready.size} documents for {file.patient.name}. It answers with text, a chart or an illustration, and shows every source it used.
              </p>
              <div className="mt-5 grid w-full gap-2 sm:grid-cols-2">
                {suggestions.slice(0, 4).map((s) => (
                  <button key={s.id} type="button" onClick={() => ask(s.q)} data-testid="file-suggest" className="flex items-start gap-2 rounded-xl border border-border bg-background p-3 text-left text-[13px] leading-snug font-medium transition-colors hover:border-brand/50 hover:bg-brand-soft/40">
                    <Icon name={s.figure ? "Image" : s.evidence.some((e) => e.ground === "cases") && s.keywords.includes("similar") ? "Users" : "MessageSquareText"} className="mt-0.5 size-4 shrink-0 text-brand" />
                    {s.q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {room.turns.map((t) => (
            <motion.div key={t.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
              <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-brand px-4 py-2.5 text-sm text-primary-foreground">{t.q}</p>
              <div className="flex items-start gap-3" data-testid="file-answer" data-state={t.state} data-found={!!t.answer}>
                <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand">
                  <Sparkles className="size-4" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  {t.state === "thinking" ? (
                    <ul className="space-y-1.5 rounded-xl border border-border bg-background p-3.5 text-[13px]">
                      {THINKING.map((line, i) => (
                        <li key={line} className={cn("flex items-center gap-2 transition-opacity", i > t.step && "opacity-35")}>
                          {i < t.step ? <Check className="size-3.5 text-success" aria-hidden /> : i === t.step ? <Loader2 className="size-3.5 animate-spin text-brand" aria-hidden /> : <span className="size-3.5" />}
                          {line}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <>
                      {!t.answer && (
                        <p className="mb-2 inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
                          <SearchX className="size-3" aria-hidden /> Not found in any source
                        </p>
                      )}
                      <p className={cn("text-sm leading-relaxed whitespace-pre-line", t.state === "streaming" && "stream-caret")}>{t.text}</p>
                      {t.state === "done" && t.answer && (
                        <>
                          {t.answer.figure && <FigureCard figure={t.answer.figure} className="mt-4" />}
                          <EvidenceList evidence={t.answer.evidence} onOpen={openEvidence} />
                          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                            <span>{REVIEW_NOTE}</span>
                            {t.feedback ? (
                              <span className="inline-flex items-center gap-1 font-medium text-success" data-testid="feedback-saved">
                                <Check className="size-3.5" aria-hidden /> {t.feedback === "right" ? "Marked as right. Saved as clinician feedback." : "Reported. Saved as clinician feedback."}
                              </span>
                            ) : (
                              <span className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  data-testid="feedback-right"
                                  onClick={() => {
                                    patch(t.id, { feedback: "right" });
                                    toast({ kind: "info", title: "Feedback saved", body: "Confirmed answers are kept as clinician feedback and ground later answers." });
                                  }}
                                  className="inline-flex h-7 items-center gap-1 rounded-md border border-border px-2 font-medium transition-colors hover:border-success/50 hover:text-success"
                                >
                                  <ThumbsUp className="size-3.5" aria-hidden /> Looks right
                                </button>
                                <button type="button" data-testid="feedback-wrong" onClick={() => setReport(t)} className="inline-flex h-7 items-center gap-1 rounded-md border border-border px-2 font-medium transition-colors hover:border-danger/50 hover:text-danger">
                                  <Flag className="size-3.5" aria-hidden /> Something is wrong
                                </button>
                              </span>
                            )}
                          </div>
                        </>
                      )}
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="border-t border-border bg-card px-5 py-3.5">
          {room.turns.length > 0 && suggestions.length > 0 && (
            <div className="scrollbar-thin mb-2.5 flex gap-2 overflow-x-auto pb-0.5">
              {suggestions.slice(0, 4).map((s) => (
                <button key={s.id} type="button" disabled={busy} onClick={() => ask(s.q)} data-testid="file-suggest" className="shrink-0 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium transition-colors hover:border-brand/50 hover:bg-brand-soft/40 disabled:opacity-50">
                  {s.q}
                </button>
              ))}
            </div>
          )}
          <form
            className="flex items-center gap-2 rounded-xl border border-input bg-background p-1.5 pl-3.5 transition-shadow focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/30"
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
            }}
          >
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder={`Ask about ${file.patient.name}'s reports…`} aria-label="Ask about this patient's file" data-testid="file-input" className="h-9 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
            <button type="submit" disabled={busy || !input.trim()} aria-label="Send" className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground transition-colors hover:bg-primary/85 disabled:opacity-40">
              <ArrowUp className="size-4" aria-hidden />
            </button>
          </form>
        </div>
      </section>

      <DocViewer doc={viewer?.doc ?? null} line={viewer?.line} patient={who} onClose={() => setViewer(null)} />
      {report && (
        <FlagDialog
          open
          onOpenChange={(o) => !o && setReport(null)}
          targetId={`file-${file.id}-${report.answer?.id ?? report.id}`}
          title={`Patient file · “${report.q.slice(0, 60)}”`}
          sources={report.answer?.evidence.map((e) => e.title) ?? []}
          action="reportAnswer"
          heading="Report a wrong answer"
          reasons={WRONG_REASONS}
          onFlagged={() => patch(report.id, { feedback: "reported" })}
        />
      )}
    </div>
  );
}

export function PatientFiles({ startWith }: { startWith: string }) {
  const [fileId, setFileId] = useState(startWith);
  const [rooms, setRooms] = useState<Record<string, RoomState>>({});
  const file = caseFiles.find((c) => c.id === fileId) ?? caseFiles[0];
  return (
    <div className="space-y-5">
      <div role="tablist" aria-label="Patient" className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4" data-testid="patient-tabs">
        {caseFiles.map((c) => {
          const on = c.id === file.id;
          return (
            <button key={c.id} type="button" role="tab" aria-selected={on} onClick={() => setFileId(c.id)} data-testid={`patient-${c.id}`} className={cn("flex w-full min-w-0 items-center gap-3 rounded-2xl border bg-card p-3 text-left transition-colors", on ? "border-brand ring-2 ring-brand/15" : "border-border hover:border-brand/40")}>
              <Avatar name={c.patient.name} />
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold">
                  {c.patient.name}, {c.patient.age}
                </span>
                <span className="block truncate text-xs text-muted-foreground">{c.reason}</span>
              </span>
            </button>
          );
        })}
      </div>
      {/* One room per patient, kept mounted so a chat survives switching to another file. */}
      {caseFiles.map((c) => (
        <div key={c.id} hidden={c.id !== file.id}>
          <Room file={c} room={rooms[c.id] ?? emptyRoom} update={(fn) => setRooms((all) => ({ ...all, [c.id]: fn(all[c.id] ?? emptyRoom) }))} />
        </div>
      ))}
    </div>
  );
}
