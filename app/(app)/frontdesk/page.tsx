"use client";

// FD-01: Front desk home and live queue board.

import { useMemo, useState } from "react";
import Link from "next/link";
import { LayoutGroup, motion } from "framer-motion";
import { ArrowRight, Bot, CalendarCheck, CalendarDays, Check, CircleCheck, DoorOpen, Hourglass, Megaphone, MessagesSquare, Siren, Stethoscope, UserRoundCheck } from "lucide-react";
import { TagPill } from "@/components/frontdesk/tag-pill";
import { needsAction, useAppointments, useNow, useQueue, useThreads, waitClock } from "@/components/frontdesk/hooks";
import { TaskInbox, WorkspaceHeader } from "@/components/game/home";
import { Avatar, Illustrative, Panel, Sparkline, StatTile, StatusPill } from "@/components/kit";
import { PatientLink } from "@/components/patient/patient-drawer";
import { toast } from "@/components/shell/toasts";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { frontdeskApi, type QueueEntry, type QueueStatus } from "@/lib/adapters/frontdesk";
import { useQuery } from "@/lib/adapters/hooks";
import { fmtTime, timeAgo } from "@/lib/format";
import { cn } from "@/lib/utils";

const columns: { status: QueueStatus; title: string; icon: typeof Hourglass; hint: string }[] = [
  { status: "waiting", title: "Waiting", icon: Hourglass, hint: "Longest wait first" },
  { status: "with", title: "With doctor", icon: Stethoscope, hint: "In the consulting room" },
  { status: "done", title: "Done", icon: CircleCheck, hint: "Visit finished today" },
];

export default function FrontDeskHome() {
  const { queue, move } = useQueue();
  const { threads } = useThreads();
  const { appointments, doctors, slots } = useAppointments();
  const stats = useQuery("frontdesk:inboxStats", () => frontdeskApi.inboxStats());
  const [doctor, setDoctor] = useState("all");

  const action = (threads ?? []).filter(needsAction);
  const urgent = action.filter((t) => t.liveTag === "urgent").length;
  const staff = action.length - urgent;

  const appts = Object.values(appointments ?? {});
  const totalSlots = (doctors?.length ?? 0) * ((slots?.morning.length ?? 0) + (slots?.evening.length ?? 0));
  const byAi = appts.filter((a) => a.bookedBy === "AI agent").length;

  const doctorNames = useMemo(() => [...new Set((queue ?? []).map((e) => e.doctor))], [queue]);
  const visible = (queue ?? []).filter((e) => doctor === "all" || e.doctor === doctor);
  const inColumn = (s: QueueStatus) =>
    visible.filter((e) => e.status === s).sort((a, b) => (s === "done" ? b.since.localeCompare(a.since) : a.since.localeCompare(b.since)));

  const callIn = (e: QueueEntry) => {
    const current = (queue ?? []).filter((x) => x.status === "with" && x.doctor === e.doctor);
    move([...current.map((x) => ({ patientId: x.patientId, status: "done" as const })), { patientId: e.patientId, status: "with" as const }]);
    toast({
      kind: "info",
      title: `Token ${String(e.token).padStart(2, "0")} called to ${e.room}`,
      body: `${e.name} → ${e.doctor}.${current.length ? ` ${current[0].name} marked done.` : ""}`,
    });
  };
  const next = inColumn("waiting")[0];

  return (
    <div>
      <WorkspaceHeader
        waiting={action.length}
        waitingLabel="Messages waiting for you"
        waitingHint={action.length ? [urgent && `${urgent} urgent`, staff && `${staff} need staff`].filter(Boolean).join(" · ") : "Inbox is clear"}
        waitingHref="/frontdesk/inbox"
        subtitle="The AI agent answers routine messages. You handle exceptions and anything urgent."
      />

      {/* Today at a glance */}
      <div className="mb-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatTile label="Appointments today" value={appointments ? appts.length : "–"} icon={CalendarDays} tone="brand" sub={appointments ? `${totalSlots - appts.length} of ${totalSlots} slots still free` : undefined}>
          <Link href="/frontdesk/calendar" className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline">
            Open calendar <ArrowRight className="size-3" />
          </Link>
        </StatTile>
        <StatTile
          label="Handled by AI"
          value={stats ? `${Math.round((stats.handledByAi / stats.messagesToday) * 100)}%` : "–"}
          icon={Bot}
          tone="success"
          sub={stats ? `${stats.handledByAi} of ${stats.messagesToday} messages, no staff needed` : undefined}
          hint="Messages today that the agent answered fully from the hospital's approved FAQ, without passing them to staff."
        >
          <div className="flex items-end justify-between gap-3">
            {stats && <Sparkline data={stats.handledTrend} tone="success" className="w-24" />}
            <Illustrative />
          </div>
        </StatTile>
        <StatTile label="Waiting for staff" value={threads ? action.length : "–"} icon={MessagesSquare} tone={action.length ? "warning" : "success"} sub={urgent ? `${urgent} urgent, pinned to the top` : action.length ? "Suggested replies are ready" : "Nothing waiting"}>
          <Link href="/frontdesk/inbox" className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline">
            Open inbox <ArrowRight className="size-3" />
          </Link>
        </StatTile>
        <StatTile label="Booked by AI" value={stats ? stats.bookedByAi : "–"} icon={CalendarCheck} tone="info" sub="Booked or rescheduled on chat since midnight" hint={`Appointments the agent booked or rescheduled on chat since midnight, for today and later days. ${byAi} of today's calendar slots were booked by the agent.`}>
          <div className="flex justify-end">
            <Illustrative />
          </div>
        </StatTile>
      </div>

      {/* Queue board */}
      <Panel
        title="OPD queue"
        description="Live from the token counter. Waiting times tick; nothing here is scored or timed for points."
        action={
          <>
            <Select value={doctor} onValueChange={setDoctor}>
              <SelectTrigger size="sm" className="w-44" aria-label="Filter by doctor">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All doctors</SelectItem>
                {doctorNames.map((d) => (
                  <SelectItem key={d} value={d}>
                    {d}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={() => next && callIn(next)} disabled={!next} data-testid="call-next">
              <Megaphone /> Call next
            </Button>
          </>
        }
        flush
        className="mb-6"
      >
        <LayoutGroup>
          <div className="grid divide-y divide-border/70 lg:grid-cols-3 lg:divide-x lg:divide-y-0">
            {columns.map((c) => {
              const items = inColumn(c.status);
              return (
                <section key={c.status} data-testid={`queue-${c.status}`} className="flex min-w-0 flex-col">
                  <header className="flex items-center gap-2 px-4 pt-3.5 pb-2">
                    <c.icon aria-hidden className={cn("size-4", c.status === "waiting" ? "text-warning" : c.status === "with" ? "text-brand" : "text-success")} />
                    <h3 className="text-[13px] font-semibold">{c.title}</h3>
                    <span className="tabular rounded-full bg-muted px-1.5 py-px text-[11px] font-medium text-muted-foreground">{items.length}</span>
                    <span className="ml-auto text-[11px] text-muted-foreground">{c.hint}</span>
                  </header>
                  <ul className="scrollbar-thin grid max-h-[27.5rem] flex-1 auto-rows-min grid-cols-1 content-start gap-2 overflow-y-auto px-3 pt-1 pb-3 sm:grid-cols-2 lg:min-h-40 lg:grid-cols-1">
                    {!queue && [0, 1, 2].map((i) => <li key={i} className="h-[62px] animate-pulse rounded-lg bg-muted/60" />)}
                    {items.map((e, i) => (
                      <QueueCard key={e.patientId} entry={e} first={c.status === "waiting" && i === 0} onCall={() => callIn(e)} onDone={() => move([{ patientId: e.patientId, status: "done" }])} />
                    ))}
                    {queue && items.length === 0 && <li className="col-span-full grid h-24 place-items-center rounded-lg border border-dashed border-border text-xs text-muted-foreground">No one here right now</li>}
                  </ul>
                </section>
              );
            })}
          </div>
        </LayoutGroup>
      </Panel>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel
          title="Needs you in the inbox"
          description="Threads the agent could not finish on its own."
          action={
            <Button variant="outline" asChild>
              <Link href="/frontdesk/inbox">
                Open inbox <ArrowRight />
              </Link>
            </Button>
          }
          flush
        >
          {action.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground">{threads ? "All caught up. The agent is handling the rest." : "Loading…"}</p>
          ) : (
            <ul className="divide-y divide-border/70">
              {[...action]
                .sort((a, b) => Number(b.liveTag === "urgent") - Number(a.liveTag === "urgent"))
                .map((t) => (
                  <li key={t.id}>
                    <Link href={`/frontdesk/inbox?t=${t.id}`} className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/50">
                      {t.liveTag === "urgent" ? (
                        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-danger-soft text-danger">
                          <Siren className="size-4" />
                        </span>
                      ) : (
                        <Avatar name={t.name} size="sm" />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="flex items-center gap-2 text-[13px] font-medium">
                          <span className="truncate">{t.name}</span>
                          <TagPill tag={t.liveTag} />
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {t.topic} · {t.reason}
                        </p>
                      </div>
                      <span className="shrink-0 text-[11px] text-muted-foreground">{timeAgo(t.all[t.all.length - 1].at)}</span>
                    </Link>
                  </li>
                ))}
            </ul>
          )}
        </Panel>
        <TaskInbox />
      </div>
    </div>
  );
}

function QueueCard({ entry: e, first, onCall, onDone }: { entry: QueueEntry; first: boolean; onCall: () => void; onDone: () => void }) {
  const now = useNow(1000);
  const elapsed = now - new Date(e.since).getTime();
  const long = e.status === "waiting" && elapsed > 30 * 60_000;
  return (
    <motion.li
      layout
      layoutId={`q-${e.patientId}`}
      transition={{ type: "spring", stiffness: 420, damping: 36 }}
      data-testid="queue-card"
      data-patient={e.patientId}
      className={cn("flex items-center gap-3 rounded-lg border bg-card px-3 py-2.5", first ? "border-brand/40 shadow-[0_1px_2px_rgb(15_60_60/0.06)]" : "border-border", e.status === "done" && "bg-surface/60")}
    >
      <span className={cn("tabular grid size-9 shrink-0 place-items-center rounded-lg text-[13px] font-semibold", e.status === "done" ? "bg-muted text-muted-foreground" : e.status === "with" ? "bg-brand-soft text-brand-strong" : "bg-muted text-foreground")} aria-label={`Token ${e.token}`}>
        {String(e.token).padStart(2, "0")}
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex">
          <PatientLink id={e.patientId} name={e.name} className="truncate text-[13px]" />
        </p>
        <p className="truncate text-[11px] text-muted-foreground">
          {e.doctor} · {e.room}
          {e.via === "Walk-in" && " · Walk-in"}
        </p>
      </div>
      {e.status === "waiting" && (
        <>
          <span className={cn("tabular inline-flex shrink-0 items-center gap-1 text-xs font-medium", long ? "text-warning" : "text-muted-foreground")} title={long ? "Waiting more than 30 minutes" : "Waiting time"}>
            <Hourglass aria-hidden className="size-3" />
            {waitClock(elapsed)}
            {long && <span className="sr-only">, long wait</span>}
          </span>
          <Button size="sm" variant={first ? "default" : "outline"} onClick={onCall} aria-label={`Call ${e.name} in`}>
            <DoorOpen /> Call in
          </Button>
        </>
      )}
      {e.status === "with" && (
        <>
          <span className="tabular inline-flex shrink-0 items-center gap-1 text-xs font-medium text-brand">
            <UserRoundCheck aria-hidden className="size-3" />
            {waitClock(elapsed)}
          </span>
          <Button size="sm" variant="ghost" onClick={onDone} aria-label={`Mark ${e.name} done`}>
            <Check /> Done
          </Button>
        </>
      )}
      {e.status === "done" && (
        <StatusPill tone="success" icon={Check}>
          {fmtTime(e.since)}
        </StatusPill>
      )}
    </motion.li>
  );
}
