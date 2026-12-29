"use client";

// FR-06: AI draft card, the shared component behind every AI output (note, summary, claim,
// handover, reply). It always shows a "Draft" tag, its sources, and Approve, Edit and Reject.
//  - Edit opens inline editing; changed words are highlighted afterwards.
//  - Every action writes an audit event (FR-07) and, where earned, an XP event (FR-11).
//  - Approving in under 10 seconds saves the draft but gives no XP, with a hint.
//  - "Flag AI error" earns more than approving, so staff are rewarded for staying alert.

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, CircleAlert, CircleHelp, Flag, History, PenLine, RotateCcw, Sparkles, Timer, TriangleAlert, Undo2, X } from "lucide-react";
import { EngineLabel, StatusPill } from "@/components/kit";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FLAG_REASONS, MIN_REVIEW_MS } from "@/data/game-rules";
import { ai } from "@/lib/adapters/ai";
import { sleep } from "@/lib/adapters/stream";
import { diffWords } from "@/lib/diff";
import { clock, fmtTime } from "@/lib/format";
import { xpForApproval } from "@/lib/game/engine";
import { useDemo } from "@/lib/store/demo";
import { useGame } from "@/lib/store/game";
import { usePersonaStore } from "@/lib/store/persona";
import { useUI } from "@/lib/store/ui";
import { personaById } from "@/data/personas";
import type { AIDraft, Citation, DraftFlag, DraftKind, Engine } from "@/lib/types";
import { cn } from "@/lib/utils";
import { RecordSources, SourceChips } from "./citations";

export interface DraftResult {
  edited: boolean;
  content: Record<string, string>;
  xp: number;
}

export interface AIDraftCardProps {
  /** A prepared draft to show. Provide this or `request`. */
  draft?: AIDraft;
  /** Or ask the AI adapter for it (streams in like a model). */
  request?: { kind: DraftKind; draftId?: string; patientId?: string; claimId?: string; transcriptId?: string };
  title: string;
  subtitle?: React.ReactNode;
  /** LiquidMind engine behind this feature (insurance and pharmacy workspaces). */
  engine?: Engine;
  /** Reveal the draft section by section the first time it is shown. Default true. */
  animate?: boolean;
  approveLabel?: string;
  /** What the XP toast calls this, e.g. "discharge summary". Defaults from the kind. */
  noun?: string;
  /** Non-document sources, e.g. ["Case sheet", "Lab results", "Medication chart"]. */
  recordSources?: string[];
  /** Per-section source label, shown at the end of each section (DOC-04: source for each line). */
  sectionSources?: Record<string, string>;
  /** Sections written in a local script: sets lang for the right font. */
  sectionLang?: Record<string, "kn" | "hi">;
  /** Adds an event to the patient timeline on approve. */
  timelineText?: string;
  /** Game events to track() on approve, e.g. ["note.reviewed"]. */
  trackEvents?: string[];
  onApproved?: (r: DraftResult) => void;
  onRejected?: () => void;
  /** Rendered between the body and the action bar (tabs, extra checks). */
  children?: React.ReactNode;
  /** Disable approve until something else is done (e.g. a conflict is resolved). */
  approveDisabled?: string | false;
  className?: string;
}

const nounFor: Record<DraftKind, string> = {
  note: "consultation note",
  discharge: "discharge summary",
  opnote: "operation note",
  handover: "SBAR handover",
  preauth: "pre-auth",
  reply: "insurer reply",
  coding: "code set",
  message: "message",
  report: "report",
  plan: "plan",
  summary: "summary",
  appeal: "appeal",
};

const flagMeta: Record<DraftFlag["type"], { label: string; tone: "danger" | "warning" }> = {
  conflict: { label: "Conflict", tone: "danger" },
  missing: { label: "Missing", tone: "warning" },
  risk: { label: "Check", tone: "warning" },
};

export function AIDraftCard(props: AIDraftCardProps) {
  const { title, subtitle, engine, animate = true, approveLabel = "Approve", recordSources, sectionSources, sectionLang, timelineText, trackEvents, onApproved, onRejected, children, approveDisabled, className } = props;
  const requestKey = props.request ? `${props.request.kind}:${props.request.draftId ?? props.request.claimId ?? props.request.transcriptId ?? props.request.patientId}` : null;

  const [loaded, setLoaded] = useState<AIDraft | null>(props.draft ?? null);
  const [shown, setShown] = useState<Record<string, string> | null>(null); // content revealed so far
  const [ready, setReady] = useState(false);
  const [editing, setEditing] = useState(false);
  const [buffer, setBuffer] = useState<Record<string, string>>({});
  const [flagOpen, setFlagOpen] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const readyAt = useRef<number | null>(null);

  const draftId = loaded?.id ?? props.draft?.id ?? null;
  const saved = useDemo((s) => (draftId ? s.drafts[draftId] : undefined));
  const setDraft = useDemo((s) => s.setDraft);
  const addAudit = useDemo((s) => s.addAudit);
  const addTimeline = useDemo((s) => s.addTimeline);
  const openHistory = useUI((s) => s.openHistory);
  const personaId = usePersonaStore((s) => s.personaId);
  const me = personaById(personaId);

  const status = saved?.status ?? "draft";
  const original = loaded?.content ?? {};
  const content = saved?.content ?? original;
  const edited = useMemo(() => Object.keys(original).some((k) => (content[k] ?? "") !== original[k]), [content, original]);
  const done = status === "approved" || status === "edited" || status === "rejected";

  // Load + reveal. A draft that was already reviewed (or seen) shows at once.
  useEffect(() => {
    let live = true;
    const run = async () => {
      const already = draftId ? useDemo.getState().drafts[draftId] : undefined;
      if (props.draft) {
        setLoaded(props.draft);
        if (already || !animate) {
          setShown(props.draft.content);
          setReady(true);
          return;
        }
        // Local reveal, section by section.
        const acc: Record<string, string> = {};
        await sleep(350);
        for (const [k, v] of Object.entries(props.draft.content)) {
          const words = v.split(/(\s+)/);
          const step = Math.max(3, Math.ceil(words.length / 5));
          for (let i = step; i < words.length + step; i += step) {
            if (!live) return;
            acc[k] = words.slice(0, i).join("");
            setShown({ ...acc });
            await sleep(40);
          }
        }
        if (live) setReady(true);
        return;
      }
      if (props.request) {
        let d: Partial<AIDraft> = {};
        for await (const part of ai.draft(props.request.kind, props.request)) {
          if (!live) return;
          d = { ...d, ...part };
          if (part.content) setShown(part.content);
        }
        if (!live) return;
        if (d.id && d.content) {
          setLoaded({ id: d.id, kind: d.kind ?? props.request.kind, patientId: d.patientId, content: d.content, sources: d.sources ?? [], flags: d.flags ?? [], status: "draft" });
          setShown(d.content);
        }
        setReady(true);
      }
    };
    setReady(false);
    setShown(null);
    void run();
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.draft?.id, requestKey]);

  // First time a draft is fully shown: log "suggested" and start the review clock.
  useEffect(() => {
    if (!ready || !loaded) return;
    readyAt.current = Date.now();
    setElapsed(0);
    if (!useDemo.getState().drafts[loaded.id]) {
      setDraft(loaded.id, { status: "draft" });
      addAudit({ action: "suggested", targetId: loaded.id, target: title, sources: sourceNames(loaded.sources, recordSources), note: loaded.flags.length ? `${loaded.flags.length} flag${loaded.flags.length > 1 ? "s" : ""} raised by the AI` : undefined });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, loaded?.id]);

  useEffect(() => {
    if (!ready || done) return;
    const id = setInterval(() => setElapsed(readyAt.current ? Date.now() - readyAt.current : 0), 500);
    return () => clearInterval(id);
  }, [ready, done]);

  if (!loaded && !shown) return <DraftSkeleton title={title} className={className} />;

  const kind = loaded?.kind ?? props.request?.kind ?? "note";
  const noun = props.noun ?? nounFor[kind];
  const body = ready ? content : (shown ?? {});
  const flags = ready ? (loaded?.flags ?? []) : [];
  const sources = loaded?.sources ?? [];

  const approve = () => {
    if (!loaded) return;
    const reviewMs = readyAt.current ? Date.now() - readyAt.current : 0;
    const r = xpForApproval({ reviewMs, edited });
    setDraft(loaded.id, { status: edited ? "edited" : "approved", content, reviewedBy: me?.name, reviewMs, at: new Date().toISOString() });
    addAudit({ action: "approved", targetId: loaded.id, target: title, sources: sourceNames(sources, recordSources), note: edited ? "Approved after edits" : r.tooFast ? "Approved in under 10 s (no XP)" : undefined });
    const patientId = loaded.patientId;
    if (patientId && timelineText) addTimeline(patientId, timelineText, { refId: loaded.id });
    const game = useGame.getState();
    game.countApproval(kind);
    let xp = 0;
    if (r.tooFast) game.notify({ kind: "hint", title: r.hint!, body: "The draft is saved. No XP for approvals under 10 seconds." });
    else xp = game.award(r.action, edited ? `Edited and approved ${noun}` : `Approved ${noun} after review`, { refId: loaded.id, once: true });
    for (const e of trackEvents ?? []) game.track(e);
    onApproved?.({ edited, content, xp });
  };

  const reject = () => {
    if (!loaded) return;
    setDraft(loaded.id, { status: "rejected", reviewedBy: me?.name, at: new Date().toISOString() });
    addAudit({ action: "rejected", targetId: loaded.id, target: title, sources: sourceNames(sources, recordSources) });
    onRejected?.();
  };

  const restore = () => loaded && setDraft(loaded.id, { status: "draft", content: undefined, reviewedBy: undefined });

  const startEdit = () => {
    setBuffer({ ...content });
    setEditing(true);
  };
  const saveEdit = () => {
    if (!loaded) return;
    const changed = Object.keys(buffer).some((k) => buffer[k] !== content[k]);
    setEditing(false);
    if (!changed) return;
    setDraft(loaded.id, { status: "draft", content: { ...buffer } });
    addAudit({ action: "edited", targetId: loaded.id, target: title, sources: sourceNames(sources, recordSources) });
  };

  const reviewed = elapsed >= MIN_REVIEW_MS;

  return (
    <section
      data-testid="ai-draft-card"
      data-status={status}
      className={cn(
        "overflow-hidden rounded-xl border bg-card shadow-[0_1px_2px_rgb(15_60_60/0.04)] transition-colors",
        status === "rejected" ? "border-danger/30" : done ? "border-success/35" : "border-brand/25",
        className,
      )}
    >
      <header className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-border/70 bg-gradient-to-r from-brand-soft/50 to-transparent px-4 py-3">
        <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand">
          <Sparkles aria-hidden className={cn("size-4", !ready && "animate-pulse")} />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-semibold">{title}</h3>
          {subtitle && <p className="truncate text-xs text-muted-foreground">{subtitle}</p>}
        </div>
        {engine && <EngineLabel engine={engine} />}
        {status === "draft" && (
          <StatusPill tone="brand" icon={PenLine}>
            {ready ? (edited ? "Draft · edited" : "Draft") : "Drafting…"}
          </StatusPill>
        )}
        {(status === "approved" || status === "edited") && (
          <StatusPill tone="success" icon={Check}>
            {status === "edited" ? "Edited & approved" : "Approved"}
          </StatusPill>
        )}
        {status === "rejected" && (
          <StatusPill tone="danger" icon={X}>
            Rejected
          </StatusPill>
        )}
        {loaded && (
          <Button variant="ghost" size="icon-sm" aria-label="History" title="History" onClick={() => openHistory(loaded.id, title)}>
            <History />
          </Button>
        )}
      </header>

      {/* Flags the AI raised on its own (e.g. allergy conflict, DOC-03) */}
      <AnimatePresence>
        {flags.length > 0 && status !== "rejected" && (
          <motion.ul initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="space-y-1.5 border-b border-border/70 bg-surface/60 px-4 py-3">
            {flags.map((f, i) => (
              <li key={i} data-testid="draft-flag" className={cn("flex items-start gap-2 rounded-lg border px-3 py-2 text-[13px] leading-snug", f.type === "conflict" ? "border-danger/30 bg-danger-soft text-danger" : "border-warning/30 bg-warning-soft text-warning")}>
                {f.type === "conflict" ? <CircleAlert aria-hidden className="mt-px size-4 shrink-0" /> : f.type === "missing" ? <CircleHelp aria-hidden className="mt-px size-4 shrink-0" /> : <TriangleAlert aria-hidden className="mt-px size-4 shrink-0" />}
                <span>
                  <span className="font-semibold">{flagMeta[f.type].label}: </span>
                  <span className="text-foreground/90">{f.text}</span>
                </span>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>

      <div className={cn("space-y-4 px-4 py-4", status === "rejected" && "opacity-50")}>
        {Object.keys(loaded?.content ?? body).map((key) => {
          const value = body[key];
          if (value === undefined) return null;
          const lang = sectionLang?.[key];
          return (
            <div key={key}>
              <div className="mb-1 flex items-center justify-between gap-2">
                <h4 className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">{key}</h4>
                {sectionSources?.[key] && ready && <span className="text-[10.5px] text-muted-foreground">Source: {sectionSources[key]}</span>}
              </div>
              {editing ? (
                <textarea
                  aria-label={key}
                  lang={lang}
                  value={buffer[key] ?? ""}
                  onChange={(e) => setBuffer((b) => ({ ...b, [key]: e.target.value }))}
                  rows={Math.min(9, Math.max(2, Math.ceil((buffer[key] ?? "").length / 80) + (buffer[key] ?? "").split("\n").length - 1))}
                  className="w-full resize-y rounded-lg border border-input bg-background px-3 py-2 text-sm leading-relaxed outline-none focus:border-ring focus:ring-3 focus:ring-ring/20"
                />
              ) : (
                <p lang={lang} className={cn("text-sm leading-relaxed whitespace-pre-line text-foreground/90", !ready && key === lastKey(body) && "stream-caret")}>
                  {ready && edited && value !== original[key]
                    ? diffWords(original[key] ?? "", value).map((p, i) =>
                        p.changed ? (
                          <mark key={i} title="Changed by the reviewer" className="rounded-[3px] bg-info-soft px-0.5 text-info ring-1 ring-info/25">
                            {p.text}
                          </mark>
                        ) : (
                          <span key={i}>{p.text}</span>
                        ),
                      )
                    : value}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {ready && children && <div className="border-t border-border/70 px-4 py-4">{children}</div>}

      {ready && (sources.length > 0 || !!recordSources?.length) && (
        <div className="space-y-2 border-t border-border/70 bg-surface/50 px-4 py-3">
          <SourceChips citations={sources as Citation[]} />
          {recordSources && <RecordSources sources={recordSources} />}
        </div>
      )}

      {/* Action bar */}
      <footer className="flex flex-wrap items-center gap-2 border-t border-border/70 px-4 py-3">
        {!ready ? (
          <p className="text-xs text-muted-foreground">Vaidya is drafting from the record…</p>
        ) : editing ? (
          <>
            <Button size="lg" onClick={saveEdit} data-testid="draft-save-edit">
              <Check /> Save edits
            </Button>
            <Button size="lg" variant="ghost" onClick={() => setEditing(false)}>
              Cancel
            </Button>
            <p className="ml-auto text-xs text-muted-foreground">Changed words will be highlighted.</p>
          </>
        ) : status === "draft" ? (
          <>
            <Button size="lg" onClick={approve} disabled={!!approveDisabled} title={approveDisabled || undefined} data-testid="draft-approve">
              <Check /> {approveLabel}
            </Button>
            <Button size="lg" variant="outline" onClick={startEdit} data-testid="draft-edit">
              <PenLine /> Edit
            </Button>
            <Button size="lg" variant="ghost" onClick={reject} data-testid="draft-reject">
              <X /> Reject
            </Button>
            <Button size="lg" variant="ghost" className="text-warning hover:bg-warning-soft hover:text-warning" onClick={() => setFlagOpen(true)} data-testid="draft-flag-error">
              <Flag /> Flag AI error
            </Button>
            <span
              className={cn("ml-auto inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors", reviewed || edited ? "bg-success-soft text-success" : "bg-muted text-muted-foreground")}
              title="XP is for checked work: approvals under 10 seconds earn none."
              data-testid="review-timer"
            >
              {reviewed || edited ? <Check aria-hidden className="size-3" /> : <Timer aria-hidden className="size-3" />}
              <span className="tabular">{edited ? "Edited · +15 XP on approve" : reviewed ? `Reviewed ${clock(elapsed / 1000)} · +10 XP on approve` : `Reviewing ${clock(elapsed / 1000)} · XP after 0:10`}</span>
            </span>
          </>
        ) : (
          <>
            <p className="text-xs text-muted-foreground">
              {status === "rejected" ? "Rejected" : "Signed off"} by <span className="font-medium text-foreground">{saved?.reviewedBy ?? "you"}</span>
              {saved?.at && <> at {fmtTime(saved.at)}</>}
              {status !== "rejected" && <> · every AI draft needs a named person to approve it</>}
            </p>
            <Button size="sm" variant="ghost" className="ml-auto" onClick={restore}>
              {status === "rejected" ? <RotateCcw /> : <Undo2 />} {status === "rejected" ? "Restore draft" : "Reopen"}
            </Button>
          </>
        )}
      </footer>

      {loaded && <FlagDialog open={flagOpen} onOpenChange={setFlagOpen} targetId={loaded.id} title={title} sources={sourceNames(sources, recordSources)} />}
    </section>
  );
}

const lastKey = (o: Record<string, string>) => Object.keys(o)[Object.keys(o).length - 1];

const sourceNames = (c: Citation[], rec?: string[]) => [...new Set([...c.map((x) => x.title.split(":")[0]), ...(rec ?? [])])];

function DraftSkeleton({ title, className }: { title: string; className?: string }) {
  return (
    <section className={cn("overflow-hidden rounded-xl border border-brand/25 bg-card", className)} aria-busy>
      <header className="flex items-center gap-3 border-b border-border/70 bg-gradient-to-r from-brand-soft/50 to-transparent px-4 py-3">
        <span className="grid size-7 place-items-center rounded-lg bg-brand-soft text-brand">
          <Sparkles aria-hidden className="size-4 animate-pulse" />
        </span>
        <h3 className="text-sm font-semibold">{title}</h3>
        <StatusPill tone="brand" icon={PenLine} className="ml-auto">
          Drafting…
        </StatusPill>
      </header>
      <div className="space-y-3 p-4">
        {[92, 78, 85, 60].map((w, i) => (
          <div key={i} className="h-3 animate-pulse rounded bg-muted" style={{ width: `${w}%` }} />
        ))}
      </div>
    </section>
  );
}

/** FR-11: flag an AI error (+25 XP). The reviewer must pick a reason. Reusable outside the card. */
export function FlagDialog({
  open,
  onOpenChange,
  targetId,
  title,
  sources = [],
  action = "flagError",
  heading = "Flag an AI error",
  reasons = FLAG_REASONS,
  onFlagged,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  targetId: string;
  title: string;
  sources?: string[];
  action?: "flagError" | "reportAnswer";
  heading?: string;
  reasons?: string[];
  onFlagged?: (reason: string) => void;
}) {
  const [reason, setReason] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const submit = () => {
    if (!reason) return;
    useDemo.getState().addAudit({ action: "flagged", targetId, target: title, sources, note: `${reason}${note ? `: ${note}` : ""}` });
    useGame.getState().award(action, action === "flagError" ? `Flagged an AI error (${reason.toLowerCase()})` : `Reported a wrong answer (${reason.toLowerCase()})`, { refId: targetId, once: true });
    onFlagged?.(reason);
    onOpenChange(false);
    setReason(null);
    setNote("");
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{heading}</DialogTitle>
          <DialogDescription>Catching a mistake earns more than approving. Pick what is wrong so the hospital's AI owner can fix it.</DialogDescription>
        </DialogHeader>
        <div role="radiogroup" aria-label="Reason" className="grid grid-cols-2 gap-2">
          {reasons.map((r) => (
            <button
              key={r}
              type="button"
              role="radio"
              aria-checked={reason === r}
              onClick={() => setReason(r)}
              className={cn("rounded-lg border px-3 py-2 text-left text-[13px] transition-colors", reason === r ? "border-brand bg-brand-soft font-medium text-brand-strong" : "border-border hover:bg-muted")}
            >
              {r}
            </button>
          ))}
        </div>
        <textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Optional note for the reviewer" aria-label="Optional note" rows={2} className="w-full resize-none rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/20" />
        <DialogFooter>
          <Button variant="ghost" size="lg" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button size="lg" onClick={submit} disabled={!reason} data-testid="flag-submit">
            <Flag /> Submit flag
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
