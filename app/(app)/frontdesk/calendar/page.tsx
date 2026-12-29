"use client";

// FD-03: Appointment calendar. Slots per doctor for today: booked, reminder sent, free.

import { Fragment, useState } from "react";
import { BellRing, Bot, CalendarCheck, CalendarX, Check, MessageSquareText, Plus, Search, Sun, Sunset, UserRoundPlus } from "lucide-react";
import { slotLabel, useAppointments } from "@/components/frontdesk/hooks";
import { Avatar, Field, PageHeader, StatusPill } from "@/components/kit";
import { PatientLink } from "@/components/patient/patient-drawer";
import { toast } from "@/components/shell/toasts";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { apptKey, type Appointment, type DeskDoctor } from "@/lib/adapters/frontdesk";
import { usePatients } from "@/lib/adapters/hooks";
import { useDemo } from "@/lib/store/demo";
import { cn } from "@/lib/utils";

const confirmText = (name: string, d: DeskDoctor, time: string) =>
  `Hello ${name.split(" ")[0]}. Your appointment is confirmed: ${d.name}, ${d.department}, today at ${slotLabel(time)}, ${d.room}, Sunrise Multispeciality Hospital. Please come 10 minutes early. Reply CHANGE to reschedule.`;
const reminderText = (name: string, d: DeskDoctor, time: string) => `Reminder for ${name.split(" ")[0]}: your appointment with ${d.name} is today at ${slotLabel(time)}, ${d.room}. Reply 1 to confirm or CHANGE to reschedule.`;

export default function CalendarPage() {
  const { doctors, slots, appointments, book, patch, patchMany, cancel } = useAppointments();
  const [open, setOpen] = useState<{ doctor: DeskDoctor; time: string } | null>(null);

  const all = Object.entries(appointments ?? {});
  const total = (doctors?.length ?? 0) * ((slots?.morning.length ?? 0) + (slots?.evening.length ?? 0));
  const reminders = all.filter(([, a]) => a.state === "reminder").length;
  const pending = all.filter(([, a]) => a.state === "booked").map(([k]) => k);

  const remindAll = () => {
    patchMany(pending, { state: "reminder" });
    useDemo.getState().addAudit({ action: "sent", targetId: "frontdesk-reminders", target: "Appointment reminders", note: `${pending.length} reminders sent on WhatsApp` });
    toast({ kind: "info", title: `${pending.length} reminders sent`, body: "Sent on WhatsApp from the approved reminder template." });
  };

  const openAppt = open && appointments ? appointments[apptKey(open.doctor.id, open.time)] : undefined;

  return (
    <div>
      <PageHeader
        title="Appointments"
        description="Today's slots for each doctor. The AI agent books and reschedules on chat; you can book any free slot here."
        actions={
          <Button size="lg" variant="outline" onClick={remindAll} disabled={!pending.length} data-testid="remind-all">
            <BellRing /> Send {pending.length || ""} pending reminders
          </Button>
        }
        className="mb-4"
      />

      <div className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
        <Legend icon={CalendarCheck} tone="text-brand" label="Booked" n={appointments ? all.length - reminders : undefined} />
        <Legend icon={BellRing} tone="text-info" label="Reminder sent" n={appointments ? reminders : undefined} />
        <Legend icon={Plus} tone="text-muted-foreground" label="Free" n={appointments ? total - all.length : undefined} />
        <span className="inline-flex items-center gap-1.5">
          <Bot aria-hidden className="size-3.5 text-brand" /> booked by the AI agent
        </span>
        <span className="ml-auto">Click a free slot to book, or a booked slot for details.</span>
      </div>

      <div className="scrollbar-thin overflow-x-auto rounded-xl border border-border bg-card shadow-[0_1px_2px_rgb(15_60_60/0.04)]">
        {!doctors || !slots || !appointments ? (
          <div className="h-96 animate-pulse bg-muted/40" />
        ) : (
          <div role="table" aria-label="Appointment slots by doctor" className="grid min-w-[46rem] grid-cols-[5.25rem_repeat(6,minmax(0,1fr))]">
            {/* Header */}
            <div role="row" className="contents">
              <div role="columnheader" className="sticky top-0 border-b border-border/70 bg-card px-3 py-3 text-[11px] font-medium text-muted-foreground">
                Time
              </div>
              {doctors.map((d) => {
                const n = all.filter(([, a]) => a.doctorId === d.id).length;
                return (
                  <div key={d.id} role="columnheader" className="flex min-w-0 items-center gap-2 border-b border-l border-border/70 bg-card px-2.5 py-2.5">
                    <Avatar name={d.name.replace("Dr ", "")} size="sm" className="max-lg:hidden" />
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold">{d.name}</p>
                      <p className="truncate text-[11px] text-muted-foreground" title={`${d.department} · ${d.room} · ${n} booked today`}>
                        {d.department}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {(["morning", "evening"] as const).map((session) => (
              <Fragment key={session}>
                <div className="col-span-full flex items-center gap-2 border-b border-border/70 bg-surface/70 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                  {session === "morning" ? <Sun aria-hidden className="size-3.5" /> : <Sunset aria-hidden className="size-3.5" />}
                  {session === "morning" ? "Morning OPD · 9:00 am – 1:00 pm" : "Evening OPD · 4:00 pm – 7:00 pm"}
                </div>
                {slots[session].map((time) => (
                  <div key={time} role="row" className="contents">
                    <div role="rowheader" className="tabular flex items-center border-b border-border/50 px-3 text-xs font-medium whitespace-nowrap text-muted-foreground">
                      {slotLabel(time)}
                    </div>
                    {doctors.map((d) => (
                      <div key={d.id} role="cell" className="border-b border-l border-border/50 p-1">
                        <Slot appt={appointments[apptKey(d.id, time)]} label={`${d.name}, ${slotLabel(time)}`} onClick={() => setOpen({ doctor: d, time })} />
                      </div>
                    ))}
                  </div>
                ))}
              </Fragment>
            ))}
          </div>
        )}
      </div>

      {open &&
        (openAppt ? (
          <DetailsDialog
            key="details"
            appt={openAppt}
            doctor={open.doctor}
            onClose={() => setOpen(null)}
            onRemind={() => {
              patch(apptKey(open.doctor.id, open.time), { state: "reminder" });
              useDemo.getState().addAudit({ action: "sent", targetId: apptKey(open.doctor.id, open.time), target: `Appointment reminder · ${openAppt.name}` });
              toast({ kind: "info", title: "Reminder sent on WhatsApp", body: `${openAppt.name} · ${open.doctor.name} · ${slotLabel(open.time)}` });
            }}
            onCancel={() => {
              cancel(apptKey(open.doctor.id, open.time));
              setOpen(null);
              toast({ kind: "info", title: "Booking cancelled", body: `${slotLabel(open.time)} with ${open.doctor.name} is free again.` });
            }}
          />
        ) : (
          <BookDialog
            key="book"
            doctor={open.doctor}
            time={open.time}
            onClose={() => setOpen(null)}
            onBook={(a) => {
              book(a);
              useDemo.getState().addAudit({ action: "sent", targetId: apptKey(a.doctorId, a.time), target: `Appointment confirmation · ${a.name}` });
              if (a.patientId) useDemo.getState().addTimeline(a.patientId, `Appointment booked: ${open.doctor.name}, today ${slotLabel(a.time)}`);
            }}
          />
        ))}
    </div>
  );
}

function Legend({ icon: I, tone, label, n }: { icon: typeof Plus; tone: string; label: string; n?: number }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <I aria-hidden className={cn("size-3.5", tone)} />
      <span className="font-medium text-foreground">{label}</span>
      {n !== undefined && <span className="tabular">{n}</span>}
    </span>
  );
}

function Slot({ appt, label, onClick }: { appt?: Appointment; label: string; onClick: () => void }) {
  if (!appt) {
    return (
      <button type="button" onClick={onClick} aria-label={`Free slot: ${label}. Book`} data-testid="slot" data-state="free" className="group flex h-12 w-full items-center justify-center gap-1 rounded-lg border border-dashed border-border/80 text-[11px] font-medium text-muted-foreground/80 transition-colors hover:border-brand/50 hover:bg-brand-soft/50 hover:text-brand-strong">
        <Plus aria-hidden className="size-3" /> Free
      </button>
    );
  }
  const reminded = appt.state === "reminder";
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${appt.name}, ${reminded ? "reminder sent" : "booked"}: ${label}`}
      data-testid="slot"
      data-state={appt.state}
      className={cn(
        "flex h-12 w-full min-w-0 flex-col justify-center rounded-lg border px-2 text-left transition-colors",
        reminded ? "border-info/20 bg-info-soft/60 hover:bg-info-soft" : "border-brand/20 bg-brand-soft/50 hover:bg-brand-soft",
        appt.bookedBy === "From chat" && "ring-2 ring-brand/40",
      )}
    >
      <span className="truncate text-xs font-medium text-foreground">{appt.name}</span>
      <span className={cn("flex items-center gap-1 text-[10.5px] font-medium", reminded ? "text-info" : "text-brand-strong")}>
        {reminded ? <BellRing aria-hidden className="size-3 shrink-0" /> : <CalendarCheck aria-hidden className="size-3 shrink-0" />}
        <span className="truncate">{reminded ? "Reminder sent" : "Booked"}</span>
        {appt.bookedBy === "AI agent" && <Bot aria-label="Booked by the AI agent" className="ml-auto size-3 shrink-0 opacity-70" />}
        {appt.bookedBy === "From chat" && <MessageSquareText aria-label="Booked from a chat thread" className="ml-auto size-3 shrink-0 opacity-70" />}
      </span>
    </button>
  );
}

function MessagePreview({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-xl border border-border bg-surface/70 p-3">
      <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
        <MessageSquareText aria-hidden className="size-3.5" /> {title}
      </p>
      <p className="rounded-lg rounded-bl-sm border border-brand/20 bg-brand-soft px-3 py-2 text-[13px] leading-relaxed" data-testid="message-preview">
        {text}
      </p>
    </div>
  );
}

function BookDialog({ doctor, time, onClose, onBook }: { doctor: DeskDoctor; time: string; onClose: () => void; onBook: (a: Appointment) => void }) {
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState<{ id?: string; name: string } | null>(null);
  const [reason, setReason] = useState("");
  const [done, setDone] = useState<Appointment | null>(null);
  const matches = usePatients(q).slice(0, 5);
  const typed = q.trim();

  const submit = () => {
    if (!picked) return;
    const a: Appointment = { doctorId: doctor.id, time, patientId: picked.id, name: picked.name, reason: reason.trim() || undefined, state: "booked", bookedBy: "Front desk" };
    onBook(a);
    setDone(a);
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md" data-testid="book-dialog">
        <DialogHeader>
          <DialogTitle>{done ? "Slot booked" : "Book this slot"}</DialogTitle>
          <DialogDescription>
            {doctor.name} · {doctor.department} · today at {slotLabel(time)} · {doctor.room}
          </DialogDescription>
        </DialogHeader>

        {done ? (
          <div className="space-y-3">
            <StatusPill tone="success" icon={Check} size="md">
              {done.name} is booked for {slotLabel(time)}
            </StatusPill>
            <MessagePreview title="Confirmation sent on WhatsApp" text={confirmText(done.name, doctor, time)} />
          </div>
        ) : picked ? (
          <div className="space-y-3">
            <div className="flex items-center gap-3 rounded-xl border border-border px-3 py-2.5">
              <Avatar name={picked.name} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{picked.name}</p>
                <p className="text-xs text-muted-foreground">{picked.id ? "Existing patient" : "New patient: register at the desk on arrival"}</p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setPicked(null)}>
                Change
              </Button>
            </div>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-muted-foreground">Reason for visit (optional)</span>
              <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Review with reports" className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/20" />
            </label>
            <MessagePreview title="Confirmation that will be sent" text={confirmText(picked.name, doctor, time)} />
          </div>
        ) : (
          <div className="space-y-2">
            <label className="relative block">
              <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search patient by name or UHID, or type a new name" aria-label="Patient" data-testid="book-search" className="h-9 w-full rounded-lg border border-input bg-background pr-3 pl-9 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/20" />
            </label>
            <ul className="divide-y divide-border/70 overflow-hidden rounded-xl border border-border">
              {matches.map((p) => (
                <li key={p.id}>
                  <button type="button" onClick={() => setPicked({ id: p.id, name: p.name })} data-testid="book-option" className="flex w-full items-center gap-3 px-3 py-2 text-left transition-colors hover:bg-muted/60">
                    <Avatar name={p.name} size="sm" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-medium">{p.name}</span>
                      <span className="tabular block text-[11px] text-muted-foreground">
                        {p.uhid} · {p.age} {p.sex}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
              {typed.length > 1 && (
                <li>
                  <button type="button" onClick={() => setPicked({ name: typed })} data-testid="book-new" className="flex w-full items-center gap-3 px-3 py-2 text-left transition-colors hover:bg-muted/60">
                    <span className="grid size-8 place-items-center rounded-full bg-brand-soft text-brand">
                      <UserRoundPlus className="size-4" />
                    </span>
                    <span className="text-[13px]">
                      Book for new patient <span className="font-medium">“{typed}”</span>
                    </span>
                  </button>
                </li>
              )}
              {matches.length === 0 && typed.length <= 1 && <li className="px-3 py-4 text-center text-xs text-muted-foreground">No patient found.</li>}
            </ul>
          </div>
        )}

        <DialogFooter>
          {done ? (
            <Button size="lg" onClick={onClose} data-testid="book-done">
              Done
            </Button>
          ) : (
            <>
              <Button size="lg" variant="ghost" onClick={onClose}>
                Cancel
              </Button>
              <Button size="lg" onClick={submit} disabled={!picked} data-testid="book-confirm">
                <CalendarCheck /> Book and send confirmation
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function DetailsDialog({ appt, doctor, onClose, onRemind, onCancel }: { appt: Appointment; doctor: DeskDoctor; onClose: () => void; onRemind: () => void; onCancel: () => void }) {
  const reminded = appt.state === "reminder";
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md" data-testid="appt-dialog">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {appt.patientId ? <PatientLink id={appt.patientId} name={appt.name} className="text-base font-semibold" /> : appt.name}
            <StatusPill tone={reminded ? "info" : "brand"} icon={reminded ? BellRing : CalendarCheck}>
              {reminded ? "Reminder sent" : "Booked"}
            </StatusPill>
          </DialogTitle>
          <DialogDescription>
            {doctor.name} · {doctor.department} · today at {slotLabel(appt.time)} · {doctor.room}
          </DialogDescription>
        </DialogHeader>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
          <Field label="Reason" className="col-span-2">
            {appt.reason ?? "Not given"}
          </Field>
          <Field label="Booked by">{appt.bookedBy}</Field>
          <Field label="Record">{appt.patientId ? "Existing patient" : "New: register on arrival"}</Field>
        </dl>
        <MessagePreview title={reminded ? "Reminder sent on WhatsApp" : "Reminder that will be sent"} text={reminderText(appt.name, doctor, appt.time)} />
        <DialogFooter className="sm:justify-between">
          <Button size="lg" variant="ghost" className="text-danger hover:bg-danger-soft hover:text-danger" onClick={onCancel} data-testid="appt-cancel">
            <CalendarX /> Cancel booking
          </Button>
          <Button size="lg" onClick={onRemind} disabled={reminded} data-testid="appt-remind">
            {reminded ? <Check /> : <BellRing />} {reminded ? "Reminder sent" : "Send reminder"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
