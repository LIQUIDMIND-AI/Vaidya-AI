"use client";

// FD-04: Registration by document scan. Sample documents are read by the extraction engine,
// the front desk checks the fields against the paper, and a possible duplicate is flagged
// before a second record is created.

import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, CircleAlert, CircleCheck, Equal, FileCheck2, FileUp, Paperclip, Printer, RotateCcw, ScanLine, ScanSearch, TriangleAlert, UserRoundPlus, UsersRound } from "lucide-react";
import { EngineLabel, Panel, RuleTag, StatusPill, comingSoon, type Tone } from "@/components/kit";
import { PatientLink } from "@/components/patient/patient-drawer";
import { toast } from "@/components/shell/toasts";
import { Button } from "@/components/ui/button";
import { ai, type ExtractedField } from "@/lib/adapters/ai";
import { frontdeskApi, type Registered, type SampleDoc } from "@/lib/adapters/frontdesk";
import { useQuery } from "@/lib/adapters/hooks";
import { sleep } from "@/lib/adapters/stream";
import { timeAgo } from "@/lib/format";
import { useDemo, useShared } from "@/lib/store/demo";
import { useGame } from "@/lib/store/game";
import { cn } from "@/lib/utils";
import { MockDoc } from "./sample-docs";

interface FieldState extends ExtractedField {
  original: string;
  /** A person confirmed or corrected this field. */
  checked: boolean;
}

const sectionTitle: Record<SampleDoc["kind"], string> = { id: "Identity", insurance: "Insurance", lab: "Past results and medicines" };
const confidence: Record<ExtractedField["confidence"], { label: string; tone: Tone }> = {
  high: { label: "High", tone: "success" },
  medium: { label: "Medium", tone: "warning" },
  low: { label: "Low: check", tone: "danger" },
};

type Result = { kind: "created"; uhid: string; name: string; docs: number } | { kind: "attached"; uhid: string; name: string; patientId: string; docs: number };

export function Register() {
  const lib = useQuery("frontdesk:samples", () => frontdeskApi.samples());
  const [setId, setSetId] = useState("new");
  const [fields, setFields] = useState<Record<string, FieldState[]>>({});
  const [scanning, setScanning] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [dupChoice, setDupChoice] = useState<null | "asking" | "create">(null);
  const [dupReason, setDupReason] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [added, setAdded] = useShared<Registered[]>("frontdesk:registered", []);
  const [dragOver, setDragOver] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const busy = useRef(false);

  const set = lib?.sets.find((s) => s.id === setId);
  const docs = set?.docs ?? [];
  const scannedDocs = docs.filter((d) => fields[d.id]);
  const previewDoc = docs.find((d) => d.id === preview) ?? docs[0];

  const idDoc = docs.find((d) => d.kind === "id");
  const idFields = idDoc ? fields[idDoc.id] : undefined;
  const val = (name: string) => idFields?.find((f) => f.name === name)?.value ?? "";
  const name = val("Full name");

  // Rule-based duplicate check: same date of birth and same mobile as an existing record.
  const existing = lib?.existing;
  const duplicate = !!idFields && !!existing && val("Date of birth") === existing.dob && val("Mobile") === existing.mobile;

  const all = scannedDocs.flatMap((d) => fields[d.id]);
  const toCheck = all.filter((f) => f.confidence === "low" && !f.checked).length;
  const corrected = all.filter((f) => f.value !== f.original).length;

  const reset = (nextSet = setId) => {
    setSetId(nextSet);
    setFields({});
    setPreview(null);
    setDupChoice(null);
    setDupReason(null);
    setResult(null);
  };

  const scan = async (doc: SampleDoc) => {
    if (busy.current || fields[doc.id]) {
      setPreview(doc.id);
      return;
    }
    busy.current = true;
    setPreview(doc.id);
    setScanning(doc.id);
    const [res] = await Promise.all([ai.extract(doc.id), sleep(1500)]);
    setFields((f) => ({ ...f, [doc.id]: res.fields.map((x) => ({ ...x, original: x.value, checked: false })) }));
    setScanning(null);
    busy.current = false;
    useDemo.getState().addAudit({ action: "suggested", targetId: `scan-${doc.id}`, target: `Registration extract · ${doc.title}`, sources: [doc.title], note: `${res.fields.length} fields read` });
  };

  const scanAll = async () => {
    for (const d of docs) if (!fields[d.id]) await scan(d);
  };

  const onFiles = () => {
    const next = docs.find((d) => !fields[d.id]);
    if (!next) return toast({ kind: "info", title: "All sample documents are scanned", body: "Check the fields on the right, then create the patient." });
    toast({ kind: "info", title: "Reading your file as a sample document", body: `The prototype reads every upload as the next sample: ${next.title}.` });
    void scan(next);
  };

  const edit = (docId: string, i: number, patch: Partial<FieldState>) => setFields((f) => ({ ...f, [docId]: f[docId].map((x, j) => (j === i ? { ...x, ...patch } : x)) }));

  const createPatient = () => {
    if (!name) return;
    const uhid = `SMH-26-${105717 + added.length * 37}`;
    const demo = useDemo.getState();
    if (duplicate && existing) demo.addAudit({ action: "overridden", targetId: `dup-${existing.patientId}`, target: `Duplicate warning · ${name}`, note: `New record created anyway: ${dupReason}` });
    demo.addAudit({ action: "approved", targetId: `reg-${uhid}`, target: `Registration extract · ${name}`, sources: scannedDocs.map((d) => d.title), note: corrected ? `${corrected} field${corrected > 1 ? "s" : ""} corrected by staff` : "All fields confirmed against the documents" });
    setAdded((prev) => [{ uhid, name, at: new Date().toISOString(), docs: scannedDocs.length }, ...prev]);
    const game = useGame.getState();
    game.track("reg.scanned");
    game.award("careAction", "Registered a patient by document scan", { refId: `reg-${setId}`, once: true });
    setResult({ kind: "created", uhid, name, docs: scannedDocs.length });
  };

  const useExisting = () => {
    if (!existing) return;
    const demo = useDemo.getState();
    demo.addTimeline(existing.patientId, `Documents attached by scan: ${scannedDocs.map((d) => d.title.toLowerCase()).join(", ")}. Duplicate record avoided.`);
    demo.addAudit({ action: "acknowledged", targetId: `dup-${existing.patientId}`, target: `Duplicate warning · ${name}`, sources: scannedDocs.map((d) => d.title), note: `Existing record ${existing.uhid} used` });
    useGame.getState().track("reg.duplicate");
    toast({ kind: "info", title: "Duplicate avoided", body: `Documents attached to ${existing.name}, ${existing.uhid}.` });
    setResult({ kind: "attached", uhid: existing.uhid, name: existing.name, patientId: existing.patientId, docs: scannedDocs.length });
  };

  const recent = useMemo(() => [...added, ...(lib?.recent ?? [])].sort((a, b) => b.at.localeCompare(a.at)), [added, lib]);
  const blocked = !name ? "Scan the photo ID first" : scanning ? "Scanning…" : toCheck ? `Check ${toCheck} low-confidence field${toCheck > 1 ? "s" : ""} first` : duplicate && dupChoice !== "create" ? "Resolve the duplicate warning first" : duplicate && !dupReason ? "Pick a reason for creating a second record" : false;

  const recentPanel = (
    <Panel title="Registered by scan today" flush>
          <ul className="divide-y divide-border/70">
            {recent.map((r) => (
              <li key={r.uhid} className="flex items-center gap-3 px-4 py-2.5">
                <FileCheck2 aria-hidden className="size-4 shrink-0 text-success" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-medium">{r.patientId ? <PatientLink id={r.patientId} name={r.name} /> : r.name}</p>
                  <p className="tabular text-[11px] text-muted-foreground">
                    {r.uhid} · {r.docs} documents attached
                  </p>
                </div>
                <span className="shrink-0 text-[11px] text-muted-foreground">{timeAgo(r.at)}</span>
              </li>
            ))}
          </ul>
        </Panel>
  );

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      {/* ------------------------------ Left: documents ------------------------------ */}
      <div className="flex flex-col gap-6">
        <Panel title="1 · Scan documents" description="Photograph or drop the patient's papers. The originals stay attached to the record.">
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              onFiles();
            }}
            data-testid="drop-zone"
            className={cn("flex w-full items-center gap-3 rounded-xl border border-dashed px-4 py-4 text-left transition-colors", dragOver ? "border-brand bg-brand-soft" : "border-border bg-surface/60 hover:border-brand/50 hover:bg-brand-soft/40")}
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-card text-brand shadow-[0_0_0_1px_var(--border)]">
              <FileUp className="size-5" />
            </span>
            <span>
              <span className="block text-sm font-medium">Drop photos or scans here</span>
              <span className="block text-xs text-muted-foreground">ID card, insurance card, referral letter or old reports · JPG, PNG or PDF</span>
            </span>
          </button>
          <input ref={fileInput} type="file" accept="image/*,.pdf" multiple className="hidden" aria-label="Upload documents" onChange={(e) => (e.target.files?.length && onFiles(), (e.target.value = ""))} />

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-medium text-muted-foreground">Or try a sample set</p>
            <div role="tablist" aria-label="Sample set" className="inline-flex rounded-lg bg-muted p-0.5">
              {lib?.sets.map((s) => (
                <button key={s.id} type="button" role="tab" aria-selected={setId === s.id} onClick={() => setId !== s.id && reset(s.id)} data-testid={`set-${s.id}`} className={cn("rounded-md px-2.5 py-1 text-xs font-medium transition-colors", setId === s.id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>
                  {s.label}
                </button>
              ))}
            </div>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">{set?.hint}</p>

          <div className="mt-3 grid grid-cols-3 gap-2.5">
            {!lib && [0, 1, 2].map((i) => <div key={i} className="h-28 animate-pulse rounded-lg bg-muted/60" />)}
            {docs.map((d) => {
              const done = !!fields[d.id];
              const now = scanning === d.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => scan(d)}
                  data-testid="sample-doc"
                  data-doc={d.id}
                  data-scanned={done}
                  className={cn("group @container flex flex-col gap-2 rounded-xl border p-2 text-left transition-all", preview === d.id || (!preview && d === docs[0]) ? "border-brand/50 bg-brand-soft/30" : "border-border hover:border-brand/40 hover:bg-muted/40")}
                >
                  <span className="relative block overflow-hidden rounded-md">
                    <MockDoc doc={d} className="text-[calc(100cqw/33)]" />
                    {now && <ScanBeam />}
                  </span>
                  <span className="flex items-center justify-between gap-1 px-0.5">
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-medium">{d.title}</span>
                      <span className="block text-[10px] text-muted-foreground">Sample · synthetic</span>
                    </span>
                    {done ? <CircleCheck aria-label="Scanned" className="size-4 shrink-0 text-success" /> : now ? <ScanLine aria-label="Scanning" className="size-4 shrink-0 animate-pulse text-brand" /> : <ScanLine aria-hidden className="size-4 shrink-0 text-muted-foreground/60 group-hover:text-brand" />}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="mt-3 flex items-center justify-between gap-2">
            <p className="text-xs text-muted-foreground">Click a document to scan it.</p>
            <Button variant="outline" onClick={scanAll} disabled={!!scanning || scannedDocs.length === docs.length} data-testid="scan-all">
              <ScanSearch /> Scan all {docs.length}
            </Button>
          </div>
        </Panel>

        {/* Large preview */}
        {previewDoc && (
          <Panel
            title={previewDoc.title}
            description={scanning === previewDoc.id ? "Reading text and finding fields…" : fields[previewDoc.id] ? `${fields[previewDoc.id].length} fields read · original attached` : "Not scanned yet"}
            action={<EngineLabel engine="Patram" />}
            bodyClassName="@container bg-dots bg-surface/60 rounded-b-xl"
            className="max-xl:hidden"
          >
            <div className="relative mx-auto w-fit overflow-hidden rounded-xl">
              <MockDoc doc={previewDoc} className="text-[calc(100cqw/33)]" />
              {scanning === previewDoc.id && <ScanBeam />}
            </div>
          </Panel>
        )}

        <div className="max-xl:hidden">{recentPanel}</div>
      </div>

      {/* ------------------------------ Right: fields ------------------------------ */}
      <div className="space-y-6">
        {result ? (
          <Done result={result} onAgain={() => reset(setId === "new" ? "dup" : "new")} />
        ) : scannedDocs.length === 0 && !scanning ? (
          <Panel title="2 · Check the extracted fields" action={<EngineLabel engine="Patram" />}>
            <div className="grid place-items-center gap-4 py-10 text-center">
              <span className="grid size-12 place-items-center rounded-xl bg-brand-soft text-brand">
                <ScanLine className="size-6" />
              </span>
              <div>
                <p className="text-sm font-medium">Nothing scanned yet</p>
                <p className="mx-auto mt-1 max-w-sm text-[13px] leading-relaxed text-muted-foreground">Scan a document on the left. Name, date of birth, policy number, past results and medicines will appear here, each with a confidence tag for you to check.</p>
              </div>
              <Button size="lg" onClick={scanAll} disabled={!lib}>
                <ScanSearch /> Scan the sample set
              </Button>
            </div>
          </Panel>
        ) : (
          <>
            <AnimatePresence>
              {duplicate && existing && (
                <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                  <DuplicateWarning
                    scanned={{ name, dob: val("Date of birth"), sex: val("Sex"), mobile: val("Mobile"), address: val("Address") }}
                    existing={existing}
                    choice={dupChoice}
                    reason={dupReason}
                    reasons={lib?.duplicateReasons ?? []}
                    onUseExisting={useExisting}
                    onCreateAnyway={() => setDupChoice("create")}
                    onReason={setDupReason}
                    onBack={() => (setDupChoice(null), setDupReason(null))}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            <Panel
              title="2 · Check the extracted fields"
              description="Compare with the paper and correct anything that is wrong. Low-confidence fields must be confirmed by a person."
              action={<EngineLabel engine="Patram" />}
              data-testid="extract-form"
            >
              <div className="space-y-5">
                {docs.map((d) => {
                  const fs = fields[d.id];
                  if (!fs && scanning !== d.id) return null;
                  return (
                    <section key={d.id}>
                      <header className="mb-2.5 flex items-center gap-2">
                        <h3 className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">{sectionTitle[d.kind]}</h3>
                        <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[10.5px] font-medium text-muted-foreground">
                          <Paperclip aria-hidden className="size-3" /> {d.title}
                        </span>
                        <span aria-hidden className="h-px flex-1 bg-border/70" />
                      </header>
                      {!fs ? (
                        <div className="grid gap-3 sm:grid-cols-2">
                          {[0, 1, 2, 3].map((i) => (
                            <div key={i} className="h-[58px] animate-pulse rounded-lg bg-muted/60" />
                          ))}
                        </div>
                      ) : (
                        <motion.div initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.05 } } }} className="grid gap-x-3 gap-y-3 sm:grid-cols-2">
                          {fs.map((f, i) => (
                            <FieldRow key={f.name} f={f} wide={f.value.length > 34 || f.confidence === "low"} onChange={(value) => edit(d.id, i, { value, checked: true })} onConfirm={() => edit(d.id, i, { checked: true })} />
                          ))}
                        </motion.div>
                      )}
                    </section>
                  );
                })}
              </div>

              <footer className="-mx-4 mt-5 -mb-4 flex flex-wrap items-center gap-3 rounded-b-xl border-t border-border/70 bg-surface/50 px-4 py-3">
                <div className="min-w-0 flex-1 basis-56 text-xs text-muted-foreground">
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="tabular font-medium text-foreground">{all.length} fields read</span>
                    {toCheck > 0 ? (
                      <StatusPill tone="danger">{toCheck} to check</StatusPill>
                    ) : (
                      all.length > 0 && (
                        <StatusPill tone="success" icon={Check}>
                          Nothing left to check
                        </StatusPill>
                      )
                    )}
                    {corrected > 0 && <StatusPill tone="info">{corrected} corrected</StatusPill>}
                  </p>
                  <p className="mt-1 flex items-center gap-1">
                    <Paperclip aria-hidden className="size-3" /> {scannedDocs.length} of {docs.length} originals attached
                  </p>
                </div>
                <Button size="lg" onClick={createPatient} disabled={!!blocked} title={blocked || undefined} data-testid="create-patient">
                  <UserRoundPlus /> Create patient
                </Button>
                {blocked && <p className="basis-full text-right text-[11px] text-muted-foreground">{blocked}</p>}
              </footer>
            </Panel>
          </>
        )}
      </div>
      <div className="xl:hidden">{recentPanel}</div>
    </div>
  );
}

function ScanBeam() {
  return (
    <>
      <span aria-hidden className="absolute inset-0 bg-brand/5" />
      <motion.span
        aria-hidden
        className="absolute inset-x-0 h-[18%] border-b-2 border-brand bg-gradient-to-b from-transparent to-brand/25"
        initial={{ top: "-18%" }}
        animate={{ top: ["-18%", "100%"] }}
        transition={{ duration: 1.1, repeat: Infinity, ease: "linear" }}
      />
    </>
  );
}

function FieldRow({ f, wide, onChange, onConfirm }: { f: FieldState; wide: boolean; onChange: (v: string) => void; onConfirm: () => void }) {
  const edited = f.value !== f.original;
  const needs = f.confidence === "low" && !f.checked;
  const c = confidence[f.confidence];
  const id = `f-${f.name.replace(/\W+/g, "-")}`;
  return (
    <motion.div variants={{ hidden: { opacity: 0, y: 6 }, show: { opacity: 1, y: 0 } }} className={cn("rounded-lg border px-3 pt-2 pb-2.5 transition-colors", needs ? "border-danger/40 bg-danger-soft/50" : "border-border bg-card", wide && "sm:col-span-2")} data-testid="field" data-confidence={f.confidence} data-needs={needs}>
      <div className="mb-1 flex items-center justify-between gap-2">
        <label htmlFor={id} className="truncate text-[11px] font-medium text-muted-foreground">
          {f.name}
        </label>
        {edited ? (
          <StatusPill tone="info" icon={Check}>
            Corrected by you
          </StatusPill>
        ) : f.checked ? (
          <StatusPill tone="info" icon={Check}>
            Checked by you
          </StatusPill>
        ) : (
          <StatusPill tone={c.tone}>{c.label}</StatusPill>
        )}
      </div>
      <div className="flex items-center gap-2">
        <input id={id} value={f.value} onChange={(e) => onChange(e.target.value)} className="h-7 min-w-0 flex-1 rounded-md border border-transparent bg-transparent px-1.5 text-sm font-medium text-foreground outline-none hover:border-input focus:border-ring focus:bg-background focus:ring-3 focus:ring-ring/20 -ml-1.5" />
        {needs && (
          <Button size="sm" variant="outline" className="bg-card" onClick={onConfirm} data-testid="confirm-field">
            <Check /> Matches paper
          </Button>
        )}
      </div>
    </motion.div>
  );
}

function DuplicateWarning({
  scanned,
  existing,
  choice,
  reason,
  reasons,
  onUseExisting,
  onCreateAnyway,
  onReason,
  onBack,
}: {
  scanned: { name: string; dob: string; sex: string; mobile: string; address: string };
  existing: { patientId: string; uhid: string; name: string; dob: string; sex: string; mobile: string; address: string; lastVisit: string };
  choice: null | "asking" | "create";
  reason: string | null;
  reasons: string[];
  onUseExisting: () => void;
  onCreateAnyway: () => void;
  onReason: (r: string) => void;
  onBack: () => void;
}) {
  const rows: { label: string; a: string; b: string; fuzzy?: boolean }[] = [
    { label: "Name", a: scanned.name, b: existing.name },
    { label: "Date of birth", a: scanned.dob, b: existing.dob },
    { label: "Mobile", a: scanned.mobile, b: existing.mobile },
    { label: "Sex", a: scanned.sex, b: existing.sex },
    { label: "Address", a: scanned.address, b: existing.address, fuzzy: true },
  ];
  const same = rows.filter((r) => r.a === r.b).length;
  return (
    <section role="alert" data-testid="duplicate-warning" className="overflow-hidden rounded-xl border border-warning/40 bg-card shadow-[0_1px_2px_rgb(15_60_60/0.04)]">
      <header className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-warning/25 bg-warning-soft px-4 py-3">
        <UsersRound aria-hidden className="size-5 shrink-0 text-warning" />
        <div className="min-w-0 flex-1 basis-60">
          <h2 className="text-sm font-semibold">Possible duplicate: this patient may already be registered</h2>
          <p className="text-xs text-foreground/75">
            {same} of {rows.length} details match an existing record exactly; the name is spelt slightly differently.
          </p>
        </div>
        <RuleTag />
      </header>

      <div className="grid grid-cols-[6.75rem_minmax(0,1fr)_minmax(0,1fr)_auto] text-[13px]">
        <div className="border-b border-border/70 px-4 py-2" />
        <div className="border-b border-border/70 px-3 py-2">
          <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">Scanned document</p>
          <p className="text-xs text-muted-foreground">Photo ID, just now</p>
        </div>
        <div className="border-b border-l border-border/70 bg-surface/50 px-3 py-2">
          <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">Existing record</p>
          <p className="tabular text-xs text-muted-foreground">
            {existing.uhid} · {existing.lastVisit}
          </p>
        </div>
        <div className="border-b border-border/70 bg-surface/50" />
        {rows.map((r) => {
          const match = r.a === r.b;
          return (
            <div key={r.label} className="contents" data-testid="dup-row" data-match={match}>
              <div className="border-b border-border/50 px-4 py-2 text-xs font-medium text-muted-foreground">{r.label}</div>
              <div className={cn("border-b border-border/50 px-3 py-2 font-medium", !match && !r.fuzzy && "bg-warning-soft/60")}>{r.a}</div>
              <div className={cn("border-b border-l border-border/50 bg-surface/50 px-3 py-2 font-medium", !match && !r.fuzzy && "bg-warning-soft/60")}>{r.label === "Name" ? <PatientLink id={existing.patientId} name={r.b} /> : r.b}</div>
              <div className="flex items-center border-b border-border/50 bg-surface/50 pr-4 pl-1">
                {match ? (
                  <StatusPill tone="success" icon={Equal}>
                    Same
                  </StatusPill>
                ) : (
                  <StatusPill tone="warning" icon={r.fuzzy ? CircleAlert : TriangleAlert}>
                    {r.fuzzy ? "Similar" : "Differs"}
                  </StatusPill>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <footer className="space-y-3 px-4 py-3">
        {choice === "create" ? (
          <div>
            <p className="mb-2 text-xs font-medium text-foreground">Why is a second record needed? This is written to the audit trail.</p>
            <div role="radiogroup" aria-label="Reason" className="flex flex-wrap gap-2">
              {reasons.map((r) => (
                <button key={r} type="button" role="radio" aria-checked={reason === r} onClick={() => onReason(r)} data-testid="dup-reason" className={cn("rounded-lg border px-3 py-1.5 text-[13px] transition-colors", reason === r ? "border-brand bg-brand-soft font-medium text-brand-strong" : "border-border hover:bg-muted")}>
                  {r}
                </button>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Button variant="ghost" onClick={onBack}>
                <RotateCcw /> Back
              </Button>
              <p className="text-xs text-muted-foreground">{reason ? "Now check the fields below and press Create patient." : "Pick a reason to continue."}</p>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <Button size="lg" onClick={onUseExisting} data-testid="use-existing">
              <Check /> Use existing record
            </Button>
            <Button size="lg" variant="outline" onClick={onCreateAnyway} data-testid="create-anyway">
              Create anyway…
            </Button>
            <p className="ml-auto text-xs text-muted-foreground">Using the existing record attaches these scans to it.</p>
          </div>
        )}
      </footer>
    </section>
  );
}

function Done({ result, onAgain }: { result: Result; onAgain: () => void }) {
  const created = result.kind === "created";
  return (
    <motion.section initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} data-testid="reg-done" data-kind={result.kind} className="overflow-hidden rounded-xl border border-success/35 bg-card shadow-[0_1px_2px_rgb(15_60_60/0.04)]">
      <div className="flex flex-col items-center gap-3 bg-gradient-to-b from-success-soft/70 to-transparent px-6 pt-10 pb-6 text-center">
        <span className="grid size-12 place-items-center rounded-full bg-success-soft text-success ring-4 ring-success/10">
          <Check className="size-6" />
        </span>
        <div>
          <h2 className="text-lg font-semibold">{created ? "Patient registered" : "Existing record used"}</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">{created ? `${result.name} is now in the hospital record.` : `No second record was created for ${result.name}.`}</p>
        </div>
        <div className="rounded-xl border border-border bg-card px-5 py-3">
          <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">{created ? "New UHID" : "UHID"}</p>
          <p className="tabular text-2xl font-semibold tracking-tight" data-testid="uhid">
            {result.uhid}
          </p>
        </div>
      </div>
      <ul className="mx-auto max-w-md space-y-2 px-6 pb-5 text-[13px]">
        <li className="flex items-start gap-2">
          <Paperclip aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
          {result.docs} original document{result.docs === 1 ? "" : "s"} attached to the record
        </li>
        <li className="flex items-start gap-2">
          <FileCheck2 aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
          {created ? "Extracted fields saved as structured data, with who checked them" : "Old results added to the patient's history; duplicate avoided"}
        </li>
        {result.kind === "attached" && (
          <li className="flex items-start gap-2">
            <UsersRound aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <span>
              Open <PatientLink id={result.patientId} name={result.name} className="text-brand" />
              's record to see it on the timeline
            </span>
          </li>
        )}
      </ul>
      <footer className="flex flex-wrap items-center justify-center gap-2 border-t border-border/70 px-4 py-3">
        <Button size="lg" onClick={onAgain} data-testid="register-another">
          <ScanLine /> Register another patient
        </Button>
        <Button size="lg" variant="outline" onClick={() => comingSoon("Printing the UHID label")}>
          <Printer /> Print UHID label
        </Button>
      </footer>
    </motion.section>
  );
}
