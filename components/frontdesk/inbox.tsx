"use client";

// FD-02: Patient message inbox. A generic messaging look (no third-party branding).
// Routine questions are answered by the agent; anything clinical or urgent goes to a person.

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, CalendarCheck, CalendarPlus, Check, CheckCheck, Languages, Phone, PhoneCall, Pin, Search, SendHorizontal, ShieldCheck, Siren, Stethoscope, UserRound } from "lucide-react";
import { AIDraftCard, type DraftResult } from "@/components/ai/ai-draft-card";
import { Avatar, EmptyState, StatusPill } from "@/components/kit";
import { PatientLink } from "@/components/patient/patient-drawer";
import { usePersona } from "@/components/shell/app-shell";
import { toast } from "@/components/shell/toasts";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { apptKey, EMERGENCY_LINE, type ChatMessage } from "@/lib/adapters/frontdesk";
import { fmtTime, timeAgo } from "@/lib/format";
import { useDemo } from "@/lib/store/demo";
import { useGame } from "@/lib/store/game";
import { cn } from "@/lib/utils";
import { needsAction, slotLabel, useAppointments, useThreads, type LiveTag, type LiveThread } from "./hooks";
import { TagPill } from "./tag-pill";

type Filter = "all" | "you" | "ai" | "booked";

const filters: { id: Filter; label: string; match: (t: LiveThread) => boolean }[] = [
  { id: "all", label: "All", match: () => true },
  { id: "you", label: "Needs you", match: needsAction },
  { id: "ai", label: "Handled by AI", match: (t) => t.liveTag === "ai" },
  { id: "booked", label: "Booked", match: (t) => t.liveTag === "booked" },
];

const rank: Record<LiveTag, number> = { urgent: 0, "needs-staff": 1, ai: 2, booked: 2, resolved: 2 };
const last = (t: LiveThread) => t.all[t.all.length - 1];

export function Inbox() {
  const { threads, append, update } = useThreads();
  const [filter, setFilter] = useState<Filter>("all");
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<string | null>(null);

  // Deep link from the home screen: /frontdesk/inbox?t=<thread id>
  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("t");
    if (t) setSelected(t);
  }, []);

  const sorted = useMemo(
    () => [...(threads ?? [])].sort((a, b) => rank[a.liveTag] - rank[b.liveTag] || last(b).at.localeCompare(last(a).at)),
    [threads],
  );
  const visible = sorted.filter((t) => filters.find((f) => f.id === filter)!.match(t) && (!q || `${t.name} ${t.topic} ${t.relation ?? ""}`.toLowerCase().includes(q.toLowerCase())));
  const current = sorted.find((t) => t.id === selected) ?? sorted[0];

  return (
    <div className="grid h-[calc(100dvh-14.5rem)] min-h-[36rem] overflow-hidden rounded-xl border border-border bg-card shadow-[0_1px_2px_rgb(15_60_60/0.04)] md:grid-cols-[17.5rem_1fr] xl:grid-cols-[21.5rem_1fr]">
      {/* Thread list */}
      <aside className="flex min-h-0 flex-col border-b border-border/70 max-md:max-h-72 md:border-r md:border-b-0">
        <div className="space-y-2.5 border-b border-border/70 p-3">
          <label className="relative block">
            <Search aria-hidden className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or topic" aria-label="Search threads" className="h-8 w-full rounded-lg border border-input bg-background pr-2 pl-8 text-[13px] outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-3 focus:ring-ring/20" />
          </label>
          <div role="tablist" aria-label="Filter threads" className="flex flex-wrap gap-1.5">
            {filters.map((f) => {
              const n = sorted.filter(f.match).length;
              return (
                <button
                  key={f.id}
                  role="tab"
                  type="button"
                  aria-selected={filter === f.id}
                  onClick={() => setFilter(f.id)}
                  className={cn("rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors", filter === f.id ? "border-brand/40 bg-brand-soft text-brand-strong" : "border-border text-muted-foreground hover:bg-muted")}
                >
                  {f.label} <span className="tabular opacity-70">{n}</span>
                </button>
              );
            })}
          </div>
        </div>
        <ul className="scrollbar-thin min-h-0 flex-1 overflow-y-auto" data-testid="thread-list">
          {!threads && [0, 1, 2, 3, 4].map((i) => <li key={i} className="mx-3 my-2 h-14 animate-pulse rounded-lg bg-muted/60" />)}
          {visible.map((t) => {
            const m = last(t);
            const active = current?.id === t.id;
            return (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() => setSelected(t.id)}
                  data-testid="thread-row"
                  data-thread={t.id}
                  data-tag={t.liveTag}
                  aria-current={active}
                  className={cn("relative flex w-full items-start gap-2.5 border-b border-border/60 px-3 py-3 text-left transition-colors", active ? "bg-brand-soft/50" : "hover:bg-muted/50", t.liveTag === "urgent" && !active && "bg-danger-soft/40")}
                >
                  {active && <span aria-hidden className="absolute inset-y-0 left-0 w-0.5 bg-brand" />}
                  {t.liveTag === "urgent" ? (
                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-danger-soft text-danger">
                      <Siren className="size-4" />
                    </span>
                  ) : (
                    <Avatar name={t.name} size="sm" />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline gap-2">
                      <span className="truncate text-[13px] font-medium">{t.name}</span>
                      {t.liveTag === "urgent" && <Pin aria-label="Pinned to the top" className="size-3 shrink-0 self-center text-danger" />}
                      <span className="tabular ml-auto shrink-0 text-[10.5px] text-muted-foreground">{timeAgo(m.at)}</span>
                    </span>
                    <span lang={m.lang} className="mt-0.5 block truncate text-xs text-muted-foreground">
                      {m.from === "agent" ? "Agent: " : m.from === "staff" ? "You: " : ""}
                      {m.text}
                    </span>
                    <span className="mt-1.5 flex items-center gap-1.5">
                      <TagPill tag={t.liveTag} />
                      {t.lang === "kn" && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-muted px-1.5 py-0.5 text-[10.5px] font-medium text-muted-foreground">
                          <Languages aria-hidden className="size-3" /> Kannada
                        </span>
                      )}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
          {threads && visible.length === 0 && <li className="px-4 py-10 text-center text-xs text-muted-foreground">No threads match.</li>}
        </ul>
      </aside>

      {/* Conversation */}
      {current ? <Conversation key={current.id} thread={current} append={append} update={update} /> : <EmptyState title="Select a thread" className="m-auto" />}
    </div>
  );
}

type Append = ReturnType<typeof useThreads>["append"];
type Update = ReturnType<typeof useThreads>["update"];

function Conversation({ thread: t, append, update }: { thread: LiveThread; append: Append; update: Update }) {
  const persona = usePersona();
  const first = persona.name.split(" ")[0];
  const [english, setEnglish] = useState(false);
  const [text, setText] = useState("");
  const [calling, setCalling] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const { appointments, doctors, slots, book } = useAppointments();

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: t.all.length > t.messages.length ? "smooth" : "auto" });
  }, [t.all.length, t.messages.length]);

  const resolve = (messages: Parameters<Append>[1], tag: LiveTag = "resolved") => {
    const wasOpen = t.liveTag === "needs-staff";
    append(t.id, messages, wasOpen ? { tag } : {});
    if (wasOpen) useGame.getState().track("inbox.resolved");
  };

  const sendTyped = () => {
    const body = text.trim();
    if (!body) return;
    resolve([{ from: "staff", text: body }]);
    useDemo.getState().addAudit({ action: "sent", targetId: t.id, target: `Patient message reply · ${t.name}`, note: "Typed by staff" });
    setText("");
  };

  const sendDraft = (r: DraftResult) => {
    if (t.liveTag !== "needs-staff") return;
    const knText = r.content["Reply (Kannada)"];
    resolve([knText ? { from: "staff", text: knText, en: r.content["English meaning"], lang: "kn" } : { from: "staff", text: r.content.Reply ?? Object.values(r.content)[0] }]);
    toast({ kind: "info", title: "Reply sent on WhatsApp", body: `${t.name} · thread marked resolved.` });
  };

  /* Urgent thread actions */
  const callPatient = () => {
    setCalling(true);
    setTimeout(() => {
      setCalling(false);
      append(t.id, [{ from: "system", text: `${persona.name} phoned ${t.name} on ${t.phone} (simulated call). Family advised to come to Emergency, Gate 2.` }], { called: true });
    }, 1600);
  };
  const handToDoctor = () => {
    useDemo.getState().addTask({ toCohort: "doctor", text: `URGENT from WhatsApp: ${t.name} reports his father (67) has chest pain and sweating since morning. Family is about 15 minutes away and coming to Emergency. Call back: ${t.phone}`, patientId: t.patientId });
    useDemo.getState().addAudit({ action: "acknowledged", targetId: t.id, target: `Urgent patient message · ${t.name}`, sources: ["Pre-approved emergency message"], note: "Handed to duty doctor" });
    useGame.getState().track("inbox.urgent");
    append(t.id, [{ from: "system", text: `${persona.name} handed this thread to the duty doctor. It is now in the Doctors workspace task list.` }], { handed: true });
    toast({ kind: "task", title: "Handed to duty doctor", body: "A task is now at the top of the Doctors workspace." });
  };

  /* Booking request */
  const b = t.booking;
  const doc = doctors?.find((d) => d.id === b?.doctorId);
  const freeSlot = useMemo(() => {
    if (!b || !appointments || !slots) return null;
    if (!appointments[apptKey(b.doctorId, b.time)]) return b.time;
    return slots.evening.find((s) => !appointments[apptKey(b.doctorId, s)]) ?? null;
  }, [b, appointments, slots]);
  const bookSlot = () => {
    if (!b || !doc || !freeSlot) return;
    book({ doctorId: b.doctorId, time: freeSlot, name: b.patientName, reason: b.reason, state: "booked", bookedBy: "From chat" });
    resolve(
      [
        { from: "staff", text: `Confirmed: ${doc.name}, ${doc.department}, today at ${slotLabel(freeSlot)}, ${doc.room}. Please come 10 minutes early with a photo ID for registration. Reply CHANGE to reschedule. – ${first}, Front desk` },
        { from: "system", text: `Slot ${slotLabel(freeSlot)} with ${doc.name} is now filled on the appointment calendar.` },
      ],
      "booked",
    );
    useDemo.getState().addAudit({ action: "sent", targetId: t.id, target: `Appointment confirmation · ${b.patientName}`, note: `${doc.name}, ${slotLabel(freeSlot)}` });
    toast({ kind: "info", title: "Slot booked and confirmation sent", body: `${b.patientName} · ${doc.name} · ${slotLabel(freeSlot)}` });
  };

  const urgent = t.liveTag === "urgent";

  return (
    <section className="flex min-h-0 min-w-0 flex-col" data-testid="conversation" data-thread={t.id}>
      <header className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-border/70 px-4 py-3">
        <Avatar name={t.name} size="md" />
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-x-2 text-sm font-semibold">
            {t.name}
            <TagPill tag={t.liveTag} />
            {t.state.handed && (
              <StatusPill tone="info" icon={Stethoscope}>
                With duty doctor
              </StatusPill>
            )}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {t.relation && <>{t.relation} · </>}
            <span className="tabular">{t.phone}</span> · WhatsApp
            {t.patientId && (
              <>
                {" · "}
                <PatientLink id={t.patientId} className="text-xs font-medium text-brand">
                  Open record
                </PatientLink>
              </>
            )}
          </p>
        </div>
        {t.lang === "kn" && (
          <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium">
            <Languages aria-hidden className="size-3.5 text-muted-foreground" />
            English translation
            <Switch checked={english} onCheckedChange={setEnglish} aria-label="Show English translation" data-testid="translate-toggle" />
          </label>
        )}
      </header>

      {urgent && (
        <div role="alert" className="border-b border-danger/25 bg-danger-soft px-4 py-3" data-testid="urgent-banner">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5">
            <div className="flex min-w-0 flex-1 basis-72 items-start gap-2.5">
              <Siren aria-hidden className="mt-0.5 size-4 shrink-0 text-danger" />
              <p className="text-[13px] leading-snug text-foreground/90">
                <span className="font-semibold text-danger">Urgent: a person must take over. </span>
                The agent sent only the hospital's pre-approved emergency message and gave no medical advice.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              {t.state.called ? (
                <StatusPill tone="success" icon={Check} size="md">
                  Patient called
                </StatusPill>
              ) : (
                <Button size="lg" variant="outline" className="bg-card" onClick={callPatient} disabled={calling} data-testid="call-patient">
                  {calling ? <PhoneCall className="animate-pulse" /> : <Phone />} {calling ? "Calling…" : "Call patient now"}
                </Button>
              )}
              {t.state.handed ? (
                <StatusPill tone="success" icon={Check} size="md">
                  Handed to duty doctor
                </StatusPill>
              ) : (
                <Button size="lg" onClick={handToDoctor} data-testid="hand-to-doctor">
                  <Stethoscope /> Hand to duty doctor
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Messages */}
      <div ref={scroller} className="scrollbar-thin bg-dots min-h-0 flex-1 space-y-3 overflow-y-auto bg-surface/70 px-4 py-4" data-testid="messages">
        <p className="mx-auto w-fit rounded-full bg-card px-3 py-1 text-[11px] text-muted-foreground shadow-[0_0_0_1px_var(--border)]">Messages reach the hospital's WhatsApp number · the AI agent replies first</p>
        <AnimatePresence initial={false}>
          {t.all.map((m) => (
            <Bubble key={m.id} m={m} english={english} staffName={first} />
          ))}
        </AnimatePresence>
      </div>

      {/* Staff tools */}
      <div className="scrollbar-thin max-h-[58%] shrink-0 space-y-3 overflow-y-auto border-t border-border/70 bg-card px-4 py-3">
        {t.liveTag === "needs-staff" && t.reason && (
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <UserRound aria-hidden className="size-3.5 text-warning" />
            <span>
              <span className="font-medium text-foreground">Why this needs you:</span> {t.reason}
            </span>
          </p>
        )}

        {t.liveTag === "needs-staff" && b && doc && (
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-brand/25 bg-brand-soft/40 px-3.5 py-3" data-testid="booking-request">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-card text-brand shadow-[0_0_0_1px_var(--border)]">
              <CalendarPlus className="size-[18px]" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold">
                {doc.name} · today {freeSlot ? slotLabel(freeSlot) : slotLabel(b.time)}
              </p>
              <p className="text-xs text-muted-foreground">
                {freeSlot === b.time ? "Slot is free on the calendar" : freeSlot ? `${slotLabel(b.time)} was taken; next free slot shown` : "No free slot left this evening"} · {doc.department}, {doc.room}
              </p>
            </div>
            <Button size="lg" onClick={bookSlot} disabled={!freeSlot} data-testid="book-slot">
              <CalendarCheck /> Book slot
            </Button>
          </div>
        )}

        {t.liveTag === "needs-staff" && t.draftId && (
          <AIDraftCard
            request={{ kind: "message", draftId: t.draftId }}
            title="Suggested reply"
            subtitle={`To ${t.name} · the agent drafted this, a person sends it`}
            sectionLang={t.lang === "kn" ? { "Reply (Kannada)": "kn" } : undefined}
            recordSources={["Front office FAQ", "This chat"]}
            approveLabel="Approve & send"
            noun="patient reply"
            onApproved={sendDraft}
          />
        )}

        {t.liveTag === "booked" && t.state.tag === "booked" && (
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <CalendarCheck aria-hidden className="size-3.5 text-success" />
            Booked from this chat.
            <Link href="/frontdesk/calendar" className="font-medium text-brand hover:underline">
              View on calendar
            </Link>
          </p>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendTyped();
          }}
          className="flex items-end gap-2"
        >
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                sendTyped();
              }
            }}
            rows={1}
            placeholder={urgent ? `Type a message as ${first} (the agent stays silent on urgent threads)` : `Reply as ${first}, Front desk`}
            aria-label="Type a reply"
            className="max-h-28 min-h-9 flex-1 resize-none rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-3 focus:ring-ring/20"
          />
          <Button type="submit" size="lg" variant={text.trim() ? "default" : "outline"} disabled={!text.trim()} data-testid="send-typed">
            <SendHorizontal /> Send
          </Button>
        </form>
        {urgent && (
          <p className="text-[11px] text-muted-foreground">
            Emergency line on the pre-approved message: <span className="tabular font-medium text-foreground">{EMERGENCY_LINE}</span>. The message text is approved by the Medical Superintendent and cannot be changed by the agent.
          </p>
        )}
      </div>
    </section>
  );
}

function Bubble({ m, english, staffName }: { m: ChatMessage; english: boolean; staffName: string }) {
  if (m.from === "system") {
    return (
      <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-md rounded-lg bg-card px-3 py-1.5 text-center text-[11px] leading-relaxed text-muted-foreground shadow-[0_0_0_1px_var(--border)]" data-from="system">
        {m.text}
      </motion.p>
    );
  }
  const mine = m.from !== "patient";
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }} className={cn("flex", mine ? "justify-end" : "justify-start")} data-from={m.from}>
      <div
        className={cn(
          "max-w-[min(34rem,82%)] rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-relaxed shadow-[0_1px_1px_rgb(15_60_60/0.05)]",
          !mine && "rounded-bl-md border border-border bg-card",
          m.from === "agent" && !m.preApproved && "rounded-br-md border border-brand/20 bg-brand-soft",
          m.from === "staff" && "rounded-br-md border border-info/25 bg-info-soft",
          m.preApproved && "rounded-br-md border border-danger/30 bg-card",
        )}
      >
        {mine && (
          <p className={cn("mb-1 flex items-center gap-1 text-[10.5px] font-semibold tracking-wide uppercase", m.preApproved ? "text-danger" : m.from === "agent" ? "text-brand-strong" : "text-info")}>
            {m.preApproved ? <ShieldCheck aria-hidden className="size-3" /> : m.from === "agent" ? <Bot aria-hidden className="size-3" /> : <UserRound aria-hidden className="size-3" />}
            {m.preApproved ? "Pre-approved emergency message" : m.from === "agent" ? "AI agent" : `${staffName} · Front desk`}
          </p>
        )}
        <p lang={m.lang} className="whitespace-pre-line text-foreground">
          {m.text}
        </p>
        {m.en && english && (
          <p className="mt-1.5 border-t border-foreground/10 pt-1.5 text-[12.5px] text-muted-foreground" data-testid="translation">
            <span className="mr-1 text-[10px] font-semibold tracking-wide uppercase">EN</span>
            {m.en}
          </p>
        )}
        <p className="tabular mt-1 flex items-center justify-end gap-1 text-[10px] text-muted-foreground">
          {m.preApproved && <span className="mr-auto normal-case">Sent by the agent · no other reply allowed</span>}
          {fmtTime(m.at)}
          {mine && <CheckCheck aria-hidden className="size-3 text-info" />}
        </p>
      </div>
    </motion.div>
  );
}
