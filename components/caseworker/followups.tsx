"use client";

// CW-03: Follow-up planner. Recently discharged patients get an AI-drafted follow-up message in
// their own language; replies are sorted into Doing well, Needs a call and Red flag for the case
// worker to review. A red flag becomes a task for the doctor. The agent gives no medical advice.

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, CircleAlert, CircleCheck, Languages, MessageCircleReply, PhoneCall, PhoneOutgoing, Send, Sparkles, Stethoscope, type LucideIcon } from "lucide-react";
import { AIDraftCard } from "@/components/ai/ai-draft-card";
import { Avatar, EmptyState, Illustrative, Panel, StatTile, StatusPill, comingSoon, type Tone } from "@/components/kit";
import { PatientLink } from "@/components/patient/patient-drawer";
import { toast } from "@/components/shell/toasts";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Switch } from "@/components/ui/switch";
import type { FollowUp, ReplyBucket } from "@/data/caseworker";
import { caseworkerApi } from "@/lib/adapters/caseworker";
import { useQuery } from "@/lib/adapters/hooks";
import { timeAgo } from "@/lib/format";
import { useDemo, useShared } from "@/lib/store/demo";
import { useGame } from "@/lib/store/game";
import { cn } from "@/lib/utils";

const LANG: Record<FollowUp["language"], string> = { kn: "Kannada", hi: "Hindi", en: "English" };

const BUCKETS: { id: ReplyBucket; label: string; hint: string; tone: Tone; icon: LucideIcon }[] = [
  { id: "redflag", label: "Red flag", hint: "A clinician must see this today", tone: "danger", icon: CircleAlert },
  { id: "call", label: "Needs a call", hint: "A question the agent must not answer", tone: "warning", icon: PhoneCall },
  { id: "well", label: "Doing well", hint: "No symptom, no question", tone: "success", icon: CircleCheck },
];

interface Review {
  at: string;
  /** What the case worker did, in words. */
  action: string;
}

const daysSince = (iso: string) => Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 86_400_000));

export function FollowUpPlanner() {
  const items = useQuery("caseworker:followups", () => caseworkerApi.followUps());
  const [reviews, setReviews] = useShared<Record<string, Review>>("caseworker:followupReviews", {});
  const [moved, setMoved] = useShared<Record<string, ReplyBucket>>("caseworker:followupBucket", {});
  const [english, setEnglish] = useShared<boolean>("caseworker:followupEnglish", true);
  const drafts = useDemo((s) => s.drafts);
  const [pick, setPick] = useState<string | null>(null);

  if (!items) return <div className="h-96 animate-pulse rounded-xl bg-muted/60" />;

  const replies = items.filter((f) => f.reply);
  const due = items.filter((f) => f.draftId);
  const bucketOf = (f: FollowUp) => moved[f.id] ?? f.reply!.bucket;
  const isSent = (f: FollowUp) => ["approved", "edited"].includes(drafts[f.draftId!]?.status ?? "");
  const toReview = replies.filter((f) => !reviews[f.id]);
  const openFlags = toReview.filter((f) => bucketOf(f) === "redflag").length;
  const toSend = due.filter((f) => !isSent(f));
  const selected = due.find((f) => f.id === pick) ?? toSend[0] ?? due[0];

  const review = (f: FollowUp, action: string, note?: string) => {
    setReviews((r) => ({ ...r, [f.id]: { at: new Date().toISOString(), action } }));
    useGame.getState().track("followup.reviewed");
    useDemo.getState().addAudit({ action: "acknowledged", targetId: f.id, target: `Follow-up reply · ${f.name}`, note: note ?? action });
  };

  const sendToDoctor = (f: FollowUp) => {
    const r = f.reply!;
    useDemo.getState().addTask({ toCohort: "doctor", patientId: f.patientId, text: `Red flag in follow-up reply from ${f.name} (${f.reason}, discharged ${daysSince(f.dischargedAt)} d ago): "${r.english}" Please review today` });
    if (f.patientId) useDemo.getState().addTimeline(f.patientId, `Follow-up reply flagged as a red flag and sent to ${f.doctor}: "${r.english}"`);
    review(f, `Sent to ${f.doctor}`, "Red flag reviewed and sent to the doctor");
    toast({ kind: "task", title: "Red flag sent to the doctor", body: `${f.doctor}'s team has it under "From other teams".` });
  };

  const move = (f: FollowUp, to: ReplyBucket) => {
    setMoved((m) => ({ ...m, [f.id]: to }));
    useDemo.getState().addAudit({ action: "overridden", targetId: f.id, target: `Follow-up reply · ${f.name}`, note: `Re-sorted by the care coordinator to "${BUCKETS.find((b) => b.id === to)!.label}"` });
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label="Replies to review" value={toReview.length} sub={`of ${replies.length} received today`} icon={MessageCircleReply} tone={toReview.length ? "warning" : "success"} />
        <StatTile label="Red flags open" value={openFlags} sub="Go to a doctor, never the agent" icon={CircleAlert} tone={openFlags ? "danger" : "success"} />
        <StatTile label="Messages to send" value={toSend.length} sub="Drafted, waiting for you" icon={Send} tone="brand" />
        <StatTile label="Reply rate, last 7 days" value="78%" sub={<Illustrative />} icon={Languages} tone="info" hint="Share of follow-up messages that got a reply within 24 hours. Demo figure." />
      </div>

      {/* Replies, sorted */}
      <Panel
        title="Replies, sorted for review"
        description="Vaidya sorts each reply against the hospital's red-flag list. It answers nothing clinical: the patient only gets the pre-approved line that the care team will call."
        action={
          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-muted-foreground">
            <Languages aria-hidden className="size-3.5" />
            English translation
            <Switch checked={english} onCheckedChange={setEnglish} aria-label="Show English translation" data-testid="english-toggle" />
          </label>
        }
        bodyClassName="grid gap-3 p-3 lg:grid-cols-3"
        flush
      >
        {BUCKETS.map((b) => {
          const list = replies.filter((f) => bucketOf(f) === b.id);
          const open = list.filter((f) => !reviews[f.id]).length;
          return (
            <section key={b.id} data-testid={`bucket-${b.id}`} aria-label={b.label} className="flex min-w-0 flex-col rounded-xl bg-surface/70 p-2">
              <header className="px-1.5 pt-1 pb-2">
                <div className="flex items-center justify-between gap-2">
                  <StatusPill tone={b.tone} icon={b.icon} size="md">
                    {b.label}
                  </StatusPill>
                  <span className="tabular text-[11px] font-medium whitespace-nowrap text-muted-foreground">{open} open</span>
                </div>
                <p className="mt-1.5 truncate text-[11px] text-muted-foreground">{b.hint}</p>
              </header>
              <div className="flex flex-1 flex-col gap-2">
                <AnimatePresence initial={false}>
                  {list.map((f) => (
                    <motion.div key={f.id} layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                      <ReplyCard f={f} bucket={b.id} english={english} review={reviews[f.id]} onReview={review} onDoctor={sendToDoctor} onMove={move} />
                    </motion.div>
                  ))}
                </AnimatePresence>
                {list.length === 0 && <p className="rounded-lg border border-dashed border-border px-3 py-8 text-center text-xs text-muted-foreground">Nothing here</p>}
              </div>
            </section>
          );
        })}
      </Panel>

      {/* Messages to send */}
      <Panel title="Follow-up messages to send" description="Drafted from the discharge summary in the patient's language. Nothing goes out until you approve it." flush>
        {due.length === 0 ? (
          <EmptyState title="No follow-ups due" body="Messages appear here on day 3 and day 7 after discharge." />
        ) : (
          <div className="grid lg:grid-cols-[17rem_minmax(0,1fr)]">
            <ul className="divide-y divide-border/70 border-b border-border/70 lg:border-r lg:border-b-0" aria-label="Patients due for a follow-up">
              {due.map((f) => {
                const sent = isSent(f);
                return (
                  <li key={f.id}>
                    <button
                      type="button"
                      onClick={() => setPick(f.id)}
                      aria-current={selected?.id === f.id}
                      data-testid={`due-${f.id}`}
                      className={cn("flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/60", selected?.id === f.id && "bg-brand-soft/50 hover:bg-brand-soft/50")}
                    >
                      <Avatar name={f.name} size="sm" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-medium">{f.name}</span>
                        <span className="block truncate text-[11px] text-muted-foreground">
                          {f.reason} · {LANG[f.language]}
                        </span>
                      </span>
                      {sent ? (
                        <StatusPill tone="success" icon={Check}>
                          Sent
                        </StatusPill>
                      ) : (
                        <StatusPill tone="brand">Draft</StatusPill>
                      )}
                    </button>
                  </li>
                );
              })}
              <li className="hidden px-4 py-3 text-[11px] leading-relaxed text-muted-foreground lg:block">Replies come back into the sorted list above. Messages go out on WhatsApp; delivery is simulated in this prototype.</li>
            </ul>
            <div className="min-w-0 p-4">
              {selected && (
                <AIDraftCard
                  key={selected.draftId}
                  request={{ kind: "message", draftId: selected.draftId }}
                  title={`${selected.step} · ${selected.name}`}
                  subtitle={`${selected.age} ${selected.sex} · ${selected.reason} · discharged ${daysSince(selected.dischargedAt)} days ago · ${selected.doctor}`}
                  noun="follow-up message"
                  approveLabel="Approve & send"
                  sectionLang={selected.language === "en" ? undefined : { [`Message (${LANG[selected.language]})`]: selected.language }}
                  recordSources={["Discharge summary", "Follow-up plan", "Registered language"]}
                  onApproved={() => {
                    useDemo.getState().addAudit({ action: "sent", targetId: selected.draftId!, target: `Follow-up message · ${selected.name}`, note: "Sent on WhatsApp (simulated)" });
                    toast({ kind: "info", title: `Follow-up sent to ${selected.name}`, body: "Sent on WhatsApp (simulated). The reply will be sorted for your review." });
                  }}
                />
              )}
            </div>
          </div>
        )}
      </Panel>
    </div>
  );
}

function ReplyCard({ f, bucket, english, review, onReview, onDoctor, onMove }: { f: FollowUp; bucket: ReplyBucket; english: boolean; review?: Review; onReview: (f: FollowUp, action: string) => void; onDoctor: (f: FollowUp) => void; onMove: (f: FollowUp, to: ReplyBucket) => void }) {
  const r = f.reply!;
  const local = f.language !== "en";
  return (
    <article data-testid={`reply-${f.id}`} data-reviewed={!!review} className={cn("rounded-lg border bg-card p-3 shadow-[0_1px_2px_rgb(15_60_60/0.05)]", bucket === "redflag" && !review ? "border-danger/35" : "border-border", review && "opacity-70")}>
      <div className="flex items-start gap-2.5">
        <Avatar name={f.name} size="sm" />
        <div className="min-w-0 flex-1">
          {f.patientId ? <PatientLink id={f.patientId} name={f.name} className="block truncate text-[13px] leading-snug font-semibold" /> : <p className="truncate text-[13px] leading-snug font-semibold">{f.name}</p>}
          <p className="truncate text-[11px] text-muted-foreground">
            <span className="tabular">
              {f.age} {f.sex}
            </span>{" "}
            · {f.reason}
          </p>
        </div>
        <span className="shrink-0 rounded-md bg-muted px-1.5 py-0.5 text-[10.5px] font-medium text-muted-foreground">{f.step}</span>
      </div>

      {/* The patient's reply */}
      <div className="mt-2.5 rounded-lg rounded-tl-sm bg-muted/70 px-3 py-2">
        <p lang={f.language} className="text-[13px] leading-relaxed text-foreground">
          {r.text}
        </p>
        {local && english && (
          <p className="mt-1.5 border-t border-border/70 pt-1.5 text-xs leading-relaxed text-muted-foreground" data-testid="reply-english">
            <span className="font-medium text-foreground/70">English: </span>
            {r.english}
          </p>
        )}
        <p className="mt-1 text-[10.5px] text-muted-foreground">
          {local ? `${LANG[f.language]} · ` : ""}replied {timeAgo(r.at)} · home {daysSince(f.dischargedAt)} d
        </p>
      </div>

      <p className="mt-2 flex items-start gap-1.5 text-[11px] leading-snug text-muted-foreground">
        <Sparkles aria-hidden className="mt-px size-3 shrink-0 text-brand" />
        <span>{r.why}</span>
      </p>

      <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-border/70 pt-2.5">
        {review ? (
          <p className="flex items-center gap-1.5 text-xs font-medium text-success" data-testid="reply-reviewed">
            <Check aria-hidden className="size-3.5" /> {review.action} · {timeAgo(review.at)}
          </p>
        ) : (
          <>
            {bucket === "redflag" && (
              <>
                <Button size="sm" onClick={() => onDoctor(f)} data-testid="send-doctor">
                  <Stethoscope /> Send to doctor
                </Button>
                <Button size="sm" variant="outline" onClick={() => comingSoon("Calling the patient")}>
                  <PhoneOutgoing /> Call now
                </Button>
              </>
            )}
            {bucket === "call" && (
              <Button size="sm" onClick={() => onReview(f, "Call done and logged")} data-testid="log-call">
                <PhoneCall /> Log call done
              </Button>
            )}
            {bucket === "well" && (
              <Button size="sm" variant="outline" onClick={() => onReview(f, "Reviewed")} data-testid="mark-reviewed">
                <Check /> Mark reviewed
              </Button>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="sm" variant="ghost" className="ml-auto text-muted-foreground" aria-label={`Re-sort reply from ${f.name}`}>
                  Re-sort <ChevronDown />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuLabel>The AI sorted this. Move to</DropdownMenuLabel>
                {BUCKETS.filter((b) => b.id !== bucket).map((b) => (
                  <DropdownMenuItem key={b.id} onClick={() => onMove(f, b.id)}>
                    <b.icon /> {b.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        )}
      </div>
    </article>
  );
}
