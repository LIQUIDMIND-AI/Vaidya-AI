"use client";

// Scripted "listening" used by the ambient scribe (DOC-03), op-note dictation (SUR-03) and
// radiology dictation (DX-05). In the prototype the record button plays back a scripted
// transcript; real speech-to-text in Indian languages comes in the pilot.

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Languages, Mic, ShieldCheck, Square } from "lucide-react";
import { StatusPill } from "@/components/kit";
import { Button } from "@/components/ui/button";
import { clock } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface ScribeLine {
  speaker: string;
  text: string;
  /** Script of the spoken line, for the right font. */
  lang?: "hi" | "kn";
  /** English gloss shown under a non-English line. */
  gloss?: string;
}

export function Waveform({ active, className, bars = 28 }: { active: boolean; className?: string; bars?: number }) {
  return (
    <div aria-hidden className={cn("flex h-8 items-center gap-[3px]", className)}>
      {Array.from({ length: bars }).map((_, i) => (
        <motion.span
          key={i}
          className="w-[3px] rounded-full bg-brand"
          animate={active ? { height: [6, 10 + ((i * 37) % 20), 5, 14 + ((i * 53) % 14), 6] } : { height: 4 }}
          transition={active ? { duration: 1.1 + (i % 5) * 0.13, repeat: Infinity, ease: "easeInOut", delay: (i % 7) * 0.06 } : { duration: 0.2 }}
          style={{ opacity: active ? 0.9 : 0.35 }}
        />
      ))}
    </div>
  );
}

export function Scribe({
  lines,
  onEnd,
  title = "Ambient scribe",
  startLabel = "Start consult",
  endLabel = "End consult",
  consent,
  languages = "English + Hindi",
  primarySpeaker = "Doctor",
  lineDelayMs = 1500,
  className,
}: {
  lines: ScribeLine[];
  onEnd: () => void;
  title?: string;
  startLabel?: string;
  endLabel?: string;
  /** If set, the user must confirm this consent line before listening starts (DPDP Act). */
  consent?: string;
  languages?: string;
  /** Lines from this speaker align left; others right. */
  primarySpeaker?: string;
  lineDelayMs?: number;
  className?: string;
}) {
  const [phase, setPhase] = useState<"idle" | "consent" | "listening" | "ended">("idle");
  const [count, setCount] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (phase !== "listening") return;
    if (count >= lines.length) return;
    const id = setTimeout(() => setCount((c) => c + 1), count === 0 ? 700 : lineDelayMs);
    return () => clearTimeout(id);
  }, [phase, count, lines.length, lineDelayMs]);

  useEffect(() => {
    if (phase !== "listening") return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [phase]);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [count]);

  const start = () => (consent ? setPhase("consent") : setPhase("listening"));
  const end = () => {
    setCount(lines.length);
    setPhase("ended");
    onEnd();
  };

  return (
    <section data-testid="scribe" data-phase={phase} className={cn("overflow-hidden rounded-xl border border-border bg-card", className)}>
      <header className="flex flex-wrap items-center gap-3 border-b border-border/70 px-4 py-3">
        <span className="relative grid size-8 place-items-center rounded-full bg-brand-soft text-brand">
          {phase === "listening" && <span className="animate-pulse-ring absolute inset-0 rounded-full bg-brand/30" />}
          <Mic aria-hidden className="relative size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold">{title}</h3>
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <Languages aria-hidden className="size-3" /> {languages} · scripted playback in the prototype
          </p>
        </div>
        {phase === "listening" && (
          <StatusPill tone="danger" icon={null} className="gap-1.5">
            <span className="size-1.5 animate-pulse rounded-full bg-danger" /> Listening <span className="tabular">{clock(seconds)}</span>
          </StatusPill>
        )}
        {phase === "ended" && <StatusPill tone="success">Captured · {clock(seconds)}</StatusPill>}
      </header>

      {phase === "idle" && (
        <div className="flex flex-col items-center gap-4 px-6 py-9 text-center">
          <Waveform active={false} />
          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">Vaidya listens to the conversation and drafts a structured note. You review and sign it.</p>
          <Button size="lg" onClick={start} data-testid="scribe-start">
            <Mic /> {startLabel}
          </Button>
        </div>
      )}

      {phase === "consent" && (
        <div className="flex flex-col items-center gap-4 px-6 py-8 text-center">
          <span className="grid size-10 place-items-center rounded-full bg-info-soft text-info">
            <ShieldCheck aria-hidden className="size-5" />
          </span>
          <div>
            <p className="text-sm font-semibold">Confirm patient consent</p>
            <p className="mx-auto mt-1 max-w-md text-sm leading-relaxed text-muted-foreground">{consent}</p>
          </div>
          <div className="flex gap-2">
            <Button size="lg" onClick={() => setPhase("listening")} data-testid="scribe-consent">
              <ShieldCheck /> Patient has consented
            </Button>
            <Button size="lg" variant="ghost" onClick={() => setPhase("idle")}>
              Not now
            </Button>
          </div>
          <p className="text-[11px] text-muted-foreground">Consent is recorded in the audit trail before any listening starts.</p>
        </div>
      )}

      {(phase === "listening" || phase === "ended") && (
        <>
          <div ref={scroller} className="scrollbar-thin max-h-72 space-y-2.5 overflow-y-auto px-4 py-4">
            <AnimatePresence initial={false}>
              {lines.slice(0, count).map((l, i) => {
                const mine = l.speaker === primarySpeaker;
                return (
                  <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className={cn("flex flex-col", mine ? "items-start" : "items-end")}>
                    <span className="mb-0.5 text-[10.5px] font-semibold tracking-wide text-muted-foreground uppercase">{l.speaker}</span>
                    <p lang={l.lang} className={cn("max-w-[85%] rounded-2xl px-3 py-1.5 text-sm leading-relaxed", mine ? "rounded-tl-md bg-brand-soft text-foreground" : "rounded-tr-md bg-muted text-foreground")}>
                      {l.text}
                    </p>
                    {l.gloss && <span className="mt-0.5 max-w-[85%] text-[11px] text-muted-foreground italic">{l.gloss}</span>}
                  </motion.div>
                );
              })}
            </AnimatePresence>
            {phase === "listening" && count < lines.length && <p className="text-xs text-muted-foreground">…</p>}
          </div>
          {phase === "listening" && (
            <footer className="flex items-center gap-4 border-t border-border/70 px-4 py-3">
              <Waveform active className="flex-1 overflow-hidden" />
              <Button size="lg" variant="destructive" onClick={end} data-testid="scribe-end">
                <Square className="fill-current" /> {endLabel}
              </Button>
            </footer>
          )}
        </>
      )}
    </section>
  );
}
