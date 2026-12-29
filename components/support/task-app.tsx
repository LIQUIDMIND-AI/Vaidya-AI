"use client";

// SUP-01: Task app for ward attenders, shown at phone size: large buttons, task cards (patient
// transfer, sample run, bed cleaning, equipment fault), voice request playback (simulated) and a
// language switch: English, Kannada, Hindi. Accept → Start → Done.
// SUP-02: Auto tasks. A confirmed discharge (K.dischargeConfirmed) adds a bed-cleaning task;
// finishing it with the terminal-cleaning checklist marks the bed ready on Flow Master (K.bedStatus).

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Accessibility, ArrowLeft, BatteryMedium, BedDouble, Check, ChevronRight, Clock, MapPin, Pause, Play, Signal, Sparkles, TestTube, Wifi, Wrench, type LucideIcon } from "lucide-react";
import { Waveform } from "@/components/ai/scribe";
import { toast } from "@/components/shell/toasts";
import { CLEAN_CHECKLIST, FAULT_CHOICES, KIND_LABEL, LANGS, T, type SupportLang, type TKey, type TaskKind } from "@/data/support";
import { usePatients, useQuery } from "@/lib/adapters/hooks";
import { supportApi, type SupportTask } from "@/lib/adapters/support";
import { fmtTime } from "@/lib/format";
import { useDemo, useShared } from "@/lib/store/demo";
import { useGame } from "@/lib/store/game";
import { K } from "@/lib/store/keys";
import { cn } from "@/lib/utils";

export type TaskStatus = "new" | "accepted" | "started" | "done";
export type TaskStates = Record<string, { status: TaskStatus; at: string; checks?: number[] }>;

const KIND_ICON: Record<TaskKind, LucideIcon> = { transfer: Accessibility, sample: TestTube, clean: BedDouble, equipment: Wrench };
const KIND_TINT: Record<TaskKind, string> = { transfer: "bg-info-soft text-info", sample: "bg-warning-soft text-warning", clean: "bg-brand-soft text-brand-strong", equipment: "bg-muted text-foreground/70" };
const STATUS_KEY: Record<TaskStatus, TKey> = { new: "stNew", accepted: "stAccepted", started: "stStarted", done: "stDone" };

/** Translated text with the right lang attribute, so the Kannada / Devanagari font applies. */
function L({ k, lang, className }: { k: TKey; lang: SupportLang; className?: string }) {
  return (
    <span lang={lang} className={className}>
      {T[k][lang]}
    </span>
  );
}

export function useSupportTasks() {
  const tasks = useQuery("support:tasks", () => supportApi.tasks());
  const [states, setStates] = useShared<TaskStates>("support:taskState", {});
  return { tasks, states, setStates };
}

export function TaskApp() {
  const { tasks, states, setStates } = useSupportTasks();
  const patients = usePatients();
  const [lang, setLang] = useShared<SupportLang>("support:lang", "en");
  const [tab, setTab] = useState<"todo" | "done">("todo");
  const [checklistFor, setChecklistFor] = useState<string | null>(null);
  const [faultOpen, setFaultOpen] = useState(false);
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(t);
  }, []);

  const statusOf = (t: SupportTask): TaskStatus => states[t.id]?.status ?? "new";
  const all = tasks ?? [];
  const todo = all.filter((t) => statusOf(t) !== "done");
  const done = all.filter((t) => statusOf(t) === "done");
  const list = tab === "todo" ? todo : done;
  const nameOf = (t: SupportTask) => patients.find((p) => p.id === t.patientId)?.name;
  const checklistTask = all.find((t) => t.id === checklistFor);

  const setStatus = (t: SupportTask, status: TaskStatus, checks?: number[]) => setStates((s) => ({ ...s, [t.id]: { status, at: new Date().toISOString(), checks: checks ?? s[t.id]?.checks } }));

  const finish = (t: SupportTask) => {
    setStatus(t, "done");
    const demo = useDemo.getState();
    const game = useGame.getState();
    if (t.kind === "clean" && t.bedId) {
      // Flow Master reads K.bedStatus and accepts: occupied | discharge | cleaning | ready | held.
      demo.setKV(K.bedStatus(t.bedId), "ready");
      demo.setKV("ops:since", { ...(demo.kv["ops:since"] as Record<string, string> | undefined), [t.bedId]: new Date().toISOString() });
      for (const x of demo.tasks) if (x.toCohort === "support" && x.status === "open" && x.text.includes(t.bedId)) demo.completeTask(x.id);
      demo.addAudit({ action: "acknowledged", targetId: `bed:${t.bedId}`, target: `Terminal cleaning · bed ${t.bedId}`, sources: ["Infection control manual: terminal bed cleaning checklist"], note: `All ${CLEAN_CHECKLIST.length} checklist steps ticked; bed released as ready` });
      if (t.patientId) demo.addTimeline(t.patientId, `Bed ${t.bedId}: terminal cleaning checklist complete; bed is ready for the next patient`);
      game.track("support.bedClean");
      game.award("careAction", "Completed the terminal cleaning checklist", { refId: `clean:${t.id}`, once: true });
      toast({ kind: "task", title: `Bed ${t.bedId} is ready`, body: "Flow Master now shows it as ready for the next patient." });
    } else {
      game.track("support.done");
      demo.addAudit({ action: "acknowledged", targetId: t.id, target: `${KIND_LABEL[t.kind].en} · ${t.from}`, note: "Task marked done by the attender" });
    }
    setChecklistFor(null);
  };

  const reportFault = (choice: (typeof FAULT_CHOICES)[number]) => {
    useDemo.getState().addTask({ toCohort: "operations", text: `Equipment fault reported from the wards: ${choice.label.en.toLowerCase()}. Please send biomedical engineering.` });
    setFaultOpen(false);
    toast({ kind: "task", title: "Fault reported", body: `${choice.label.en}: sent to the operations desk for biomedical engineering.` });
  };

  return (
    <div className="relative mx-auto w-[392px] max-w-full" data-testid="task-app">
      {/* Phone frame */}
      <div className="rounded-[2.75rem] border border-border bg-foreground/90 p-2.5 shadow-xl">
        <div className="relative flex h-[780px] flex-col overflow-hidden rounded-[2.1rem] bg-background">
          {/* Status bar */}
          <div className="tabular flex h-9 shrink-0 items-center justify-between px-6 pt-1 text-[12px] font-semibold text-foreground">
            <span>{now ? fmtTime(now) : ""}</span>
            <span aria-hidden className="absolute top-2 left-1/2 h-5 w-24 -translate-x-1/2 rounded-full bg-foreground/90" />
            <span className="flex items-center gap-1.5 text-foreground/80">
              <Signal aria-hidden className="size-3.5" />
              <Wifi aria-hidden className="size-3.5" />
              <BatteryMedium aria-hidden className="size-4" />
            </span>
          </div>

          {/* App header */}
          <div className="shrink-0 border-b border-border bg-card px-4 pt-3 pb-3">
            <p className="text-lg leading-tight font-semibold">
              <L k="greeting" lang={lang} />
            </p>
            <p className="text-[13px] text-muted-foreground">
              <L k="myTasks" lang={lang} /> · <span className="tabular">{todo.length}</span> <L k="todo" lang={lang} />
            </p>
            <div className="mt-3 grid grid-cols-3 gap-1 rounded-xl bg-muted p-1" role="group" aria-label="Language">
              {LANGS.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  lang={l.id}
                  aria-pressed={lang === l.id}
                  onClick={() => setLang(l.id)}
                  data-testid={`lang-${l.id}`}
                  className={cn("h-10 rounded-lg text-[15px] font-medium transition-colors", lang === l.id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          {/* Tabs */}
          <div className="grid shrink-0 grid-cols-2 border-b border-border bg-card text-[15px] font-medium">
            {(["todo", "done"] as const).map((id) => (
              <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)} className={cn("h-11 border-b-2 transition-colors", tab === id ? "border-brand text-foreground" : "border-transparent text-muted-foreground")}>
                <L k={id === "todo" ? "todo" : "doneTab"} lang={lang} /> <span className="tabular">({id === "todo" ? todo.length : done.length})</span>
              </button>
            ))}
          </div>

          {/* Task list */}
          <div className="scrollbar-thin flex-1 space-y-3 overflow-y-auto bg-surface px-3 py-3">
            {tasks && list.length === 0 && (
              <div className="grid place-items-center gap-2 px-6 py-14 text-center">
                <span className="grid size-12 place-items-center rounded-full bg-success-soft text-success">
                  <Check aria-hidden className="size-6" />
                </span>
                <p className="text-base font-medium">
                  <L k={tab === "todo" ? "nothingLeft" : "nothingDone"} lang={lang} />
                </p>
              </div>
            )}
            <AnimatePresence initial={false}>
              {list.map((t) => (
                <motion.div key={t.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.2 }}>
                  <TaskCard
                    t={t}
                    lang={lang}
                    status={statusOf(t)}
                    patientName={nameOf(t)}
                    onAccept={() => setStatus(t, "accepted")}
                    onStart={() => setStatus(t, "started")}
                    onDone={() => (t.kind === "clean" ? setChecklistFor(t.id) : finish(t))}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Bottom action */}
          <div className="shrink-0 border-t border-border bg-card px-3 pt-2.5 pb-4">
            <button type="button" onClick={() => setFaultOpen(true)} data-testid="report-fault" className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-border bg-background text-[15px] font-medium hover:bg-muted">
              <Wrench aria-hidden className="size-5" /> <L k="reportFault" lang={lang} />
            </button>
          </div>

          {/* Checklist overlay (SUP-02) */}
          <AnimatePresence>
            {checklistTask && (
              <Overlay key="checklist">
                <Checklist t={checklistTask} lang={lang} checks={states[checklistTask.id]?.checks ?? []} onChange={(c) => setStatus(checklistTask, "started", c)} onBack={() => setChecklistFor(null)} onFinish={() => finish(checklistTask)} />
              </Overlay>
            )}
            {faultOpen && (
              <Overlay key="fault">
                <div className="flex h-full flex-col">
                  <OverlayHeader lang={lang} onBack={() => setFaultOpen(false)} title={<L k="whatFault" lang={lang} />} />
                  <div className="flex-1 space-y-3 overflow-y-auto p-4">
                    {FAULT_CHOICES.map((c) => (
                      <button key={c.id} type="button" onClick={() => reportFault(c)} data-testid="fault-choice" className="flex h-16 w-full items-center gap-3 rounded-2xl border border-border bg-card px-4 text-left text-[17px] font-medium hover:bg-muted">
                        <span className="grid size-10 place-items-center rounded-xl bg-muted text-foreground/70">
                          <Wrench aria-hidden className="size-5" />
                        </span>
                        <span className="flex-1">
                          <span lang={lang}>{c.label[lang]}</span>
                          {lang !== "en" && <span className="block text-xs font-normal text-muted-foreground">{c.label.en}</span>}
                        </span>
                        <ChevronRight aria-hidden className="size-5 text-muted-foreground" />
                      </button>
                    ))}
                  </div>
                </div>
              </Overlay>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function Overlay({ children }: { children: React.ReactNode }) {
  return (
    <motion.div initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ duration: 0.25, ease: "easeOut" }} className="absolute inset-x-0 top-9 bottom-0 z-20 bg-background">
      {children}
    </motion.div>
  );
}

function OverlayHeader({ title, onBack, lang }: { title: React.ReactNode; onBack: () => void; lang: SupportLang }) {
  return (
    <div className="flex shrink-0 items-center gap-2 border-b border-border bg-card px-2 py-2">
      <button type="button" onClick={onBack} className="flex h-11 items-center gap-1 rounded-xl px-2.5 text-[15px] font-medium text-brand-strong hover:bg-muted">
        <ArrowLeft aria-hidden className="size-5" /> <L k="back" lang={lang} />
      </button>
      <p className="min-w-0 flex-1 truncate pr-2 text-right text-[15px] font-semibold">{title}</p>
    </div>
  );
}

function TaskCard({ t, lang, status, patientName, onAccept, onStart, onDone }: { t: SupportTask; lang: SupportLang; status: TaskStatus; patientName?: string; onAccept: () => void; onStart: () => void; onDone: () => void }) {
  const I = KIND_ICON[t.kind];
  const done = status === "done";
  const late = !done && t.dueAt && Date.parse(t.dueAt) < Date.now();
  return (
    <article className={cn("rounded-2xl border bg-card p-3.5 shadow-[0_1px_2px_rgb(15_60_60/0.05)]", status === "started" ? "border-brand/50" : "border-border", done && "opacity-80")} data-testid="task-card" data-kind={t.kind} data-status={status}>
      <div className="flex items-start gap-3">
        <span className={cn("grid size-12 shrink-0 place-items-center rounded-xl", KIND_TINT[t.kind])}>
          <I aria-hidden className="size-6" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[17px] leading-snug font-semibold">
            <span lang={lang}>{KIND_LABEL[t.kind][lang]}</span>
          </p>
          {lang !== "en" && <p className="text-xs text-muted-foreground">{KIND_LABEL[t.kind].en}</p>}
          {patientName && <p className="mt-0.5 truncate text-[15px] text-foreground/85">{patientName}</p>}
        </div>
        <span className={cn("flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-xs font-medium", done ? "bg-success-soft text-success" : status === "started" ? "bg-brand-soft text-brand-strong" : status === "accepted" ? "bg-info-soft text-info" : "bg-muted text-muted-foreground")}>
          {done && <Check aria-hidden className="size-3.5" />}
          <L k={STATUS_KEY[status]} lang={lang} />
        </span>
      </div>

      {t.auto && (
        <p className="mt-2.5 flex items-center gap-1.5 rounded-lg bg-brand-soft/60 px-2.5 py-1.5 text-xs font-medium text-brand-strong" data-testid="auto-tag">
          <Sparkles aria-hidden className="size-3.5 shrink-0" />
          <L k={t.auto === "discharge" ? "autoDischarge" : "autoScan"} lang={lang} />
        </p>
      )}

      <dl className="mt-3 space-y-1.5 text-[15px]">
        <div className="flex items-start gap-2">
          <MapPin aria-hidden className="mt-1 size-4 shrink-0 text-muted-foreground" />
          <dt className="w-16 shrink-0 text-[13px] text-muted-foreground">
            <L k={t.to ? "from" : "place"} lang={lang} />
          </dt>
          <dd className="font-medium">{t.from}</dd>
        </div>
        {t.to && (
          <div className="flex items-start gap-2">
            <ChevronRight aria-hidden className="mt-1 size-4 shrink-0 text-muted-foreground" />
            <dt className="w-16 shrink-0 text-[13px] text-muted-foreground">
              <L k="to" lang={lang} />
            </dt>
            <dd className="font-medium">{t.to}</dd>
          </div>
        )}
        {t.dueAt && !done && (
          <div className="flex items-start gap-2">
            <Clock aria-hidden className={cn("mt-1 size-4 shrink-0", late ? "text-warning" : "text-muted-foreground")} />
            <dt className="w-16 shrink-0 text-[13px] text-muted-foreground">
              <L k="by" lang={lang} />
            </dt>
            <dd className={cn("tabular font-medium", late && "text-warning")}>{fmtTime(t.dueAt)}</dd>
          </div>
        )}
      </dl>

      <p lang={lang} className="mt-2.5 text-[14px] leading-relaxed text-foreground/85">
        {t.detail[lang]}
      </p>
      {lang !== "en" && <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{t.detail.en}</p>}
      <p className="mt-1.5 text-xs text-muted-foreground">
        <L k="askedBy" lang={lang} />: {t.requestedBy}
      </p>

      {t.voice && <VoiceNote voice={t.voice} lang={lang} />}

      {!done && (
        <div className="mt-3.5">
          {status === "new" && (
            <BigButton onClick={onAccept} testid="task-accept">
              <L k="accept" lang={lang} />
            </BigButton>
          )}
          {status === "accepted" && (
            <BigButton onClick={onStart} testid="task-start">
              <Play aria-hidden className="size-5" /> <L k="start" lang={lang} />
            </BigButton>
          )}
          {status === "started" && (
            <BigButton onClick={onDone} testid="task-done" tone="success">
              <Check aria-hidden className="size-5" /> <L k={t.kind === "clean" ? "openChecklist" : "finish"} lang={lang} />
            </BigButton>
          )}
        </div>
      )}
    </article>
  );
}

function BigButton({ children, onClick, testid, tone = "brand", disabled }: { children: React.ReactNode; onClick: () => void; testid?: string; tone?: "brand" | "success"; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      data-testid={testid}
      className={cn(
        "flex h-14 w-full items-center justify-center gap-2 rounded-xl text-[17px] font-semibold text-primary-foreground transition-opacity focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none active:opacity-90 disabled:opacity-40",
        tone === "success" ? "bg-success" : "bg-primary",
      )}
    >
      {children}
    </button>
  );
}

function VoiceNote({ voice, lang }: { voice: NonNullable<SupportTask["voice"]>; lang: SupportLang }) {
  const [playing, setPlaying] = useState(false);
  const [heard, setHeard] = useState(false);
  const [secs, setSecs] = useState(0);
  useEffect(() => {
    if (!playing) return;
    const t = window.setInterval(() => {
      setSecs((s) => {
        if (s + 1 >= voice.seconds) {
          setPlaying(false);
          return voice.seconds;
        }
        return s + 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [playing, voice.seconds]);

  const toggle = () => {
    if (playing) return setPlaying(false);
    if (secs >= voice.seconds) setSecs(0);
    setHeard(true);
    setPlaying(true);
  };

  return (
    <div className="mt-3 rounded-xl border border-border bg-surface p-2.5" data-testid="voice-note">
      <div className="flex items-center gap-3">
        <button type="button" onClick={toggle} aria-label={playing ? T.stop[lang] : T.play[lang]} data-testid="voice-play" className="grid size-12 shrink-0 place-items-center rounded-full bg-brand text-primary-foreground">
          {playing ? <Pause aria-hidden className="size-5" /> : <Play aria-hidden className="size-5 translate-x-px" />}
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-medium">
            <L k={playing ? "stop" : "play"} lang={lang} />
          </p>
          <Waveform active={playing} bars={22} className="h-6" />
        </div>
        <span className="tabular shrink-0 text-xs text-muted-foreground">
          0:{String(secs).padStart(2, "0")} / 0:{String(voice.seconds).padStart(2, "0")}
        </span>
      </div>
      {heard && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2 border-t border-border/70 pt-2">
          <p lang={lang} className="text-[14px] leading-relaxed">
            “{voice.text[lang]}”
          </p>
          {lang !== "en" && <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">“{voice.text.en}”</p>}
          <p className="mt-1 text-[11px] text-muted-foreground">
            {voice.from} · <L k="simulated" lang={lang} />
            {lang !== "en" && " (simulated voice note)"}
          </p>
        </motion.div>
      )}
    </div>
  );
}

function Checklist({ t, lang, checks, onChange, onBack, onFinish }: { t: SupportTask; lang: SupportLang; checks: number[]; onChange: (c: number[]) => void; onBack: () => void; onFinish: () => void }) {
  const all = checks.length === CLEAN_CHECKLIST.length;
  const toggle = (i: number) => onChange(checks.includes(i) ? checks.filter((x) => x !== i) : [...checks, i]);
  return (
    <div className="flex h-full flex-col" data-testid="clean-checklist">
      <OverlayHeader lang={lang} onBack={onBack} title={t.from} />
      <div className="flex-1 overflow-y-auto p-4">
        <p className="text-lg leading-snug font-semibold">
          <L k="checklist" lang={lang} />
        </p>
        <p className="text-[13px] text-muted-foreground">
          <L k="checklistHint" lang={lang} /> · <span className="tabular">{checks.length}/{CLEAN_CHECKLIST.length}</span>
        </p>
        <ul className="mt-3 space-y-2.5">
          {CLEAN_CHECKLIST.map((c, i) => {
            const on = checks.includes(i);
            return (
              <li key={c.en}>
                <button type="button" role="checkbox" aria-checked={on} onClick={() => toggle(i)} data-testid="clean-step" className={cn("flex min-h-16 w-full items-center gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition-colors", on ? "border-success/50 bg-success-soft/60" : "border-border bg-card")}>
                  <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg border-2", on ? "border-success bg-success text-primary-foreground" : "border-border bg-background")}>{on && <Check aria-hidden className="size-5" />}</span>
                  <span className="min-w-0 flex-1">
                    <span lang={lang} className="block text-[15px] leading-snug font-medium">
                      {c[lang]}
                    </span>
                    {lang !== "en" && <span className="block text-xs text-muted-foreground">{c.en}</span>}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="shrink-0 border-t border-border bg-card px-3 pt-2.5 pb-4">
        <BigButton onClick={onFinish} disabled={!all} tone="success" testid="bed-clean-done">
          <Check aria-hidden className="size-5" /> <L k="bedReady" lang={lang} />
        </BigButton>
        <p className="mt-1.5 text-center text-xs text-muted-foreground">
          <L k="bedBoard" lang={lang} />
        </p>
      </div>
    </div>
  );
}
