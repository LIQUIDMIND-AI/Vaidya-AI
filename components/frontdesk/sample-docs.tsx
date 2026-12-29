"use client";

// FD-04: mock documents for registration by scan, drawn in HTML/CSS (no real ID or insurer artwork).
// Everything is sized in em, so the same drawing works as a thumbnail and as the large preview:
// set the font size on the wrapper (about 4.5px for a thumbnail, 10–11px for the preview).

import { FlaskConical, ShieldPlus, UserRound } from "lucide-react";
import type { SampleDoc } from "@/lib/adapters/frontdesk";
import { cn } from "@/lib/utils";

const bars = "bg-[repeating-linear-gradient(90deg,var(--foreground)_0_0.12em,transparent_0.12em_0.3em,var(--foreground)_0.3em_0.36em,transparent_0.36em_0.62em)]";

function SampleStamp({ className }: { className?: string }) {
  return <span className={cn("rounded-[0.3em] border border-current px-[0.5em] py-[0.1em] text-[0.8em] font-semibold tracking-[0.12em] uppercase opacity-70", className)}>Sample · synthetic</span>;
}

function Line({ label, value, wide }: { label: string; value: string; wide?: boolean }) {
  return (
    <div className={cn("min-w-0", wide && "col-span-2")}>
      <div className="text-[0.72em] tracking-[0.08em] text-muted-foreground uppercase">{label}</div>
      <div className="text-[1.05em] leading-snug font-medium text-foreground">{value}</div>
    </div>
  );
}

function IdCard({ doc }: { doc: SampleDoc }) {
  const p = doc.print;
  return (
    <div className="flex h-[21em] w-[33em] flex-col overflow-hidden rounded-[1em] border border-border bg-card text-left shadow-[0_0.1em_0.4em_rgb(15_60_60/0.08)]">
      <div className="flex items-center justify-between bg-warning-soft px-[1.2em] py-[0.7em] text-warning">
        <span className="flex items-center gap-[0.5em] text-[1em] font-semibold tracking-[0.1em] uppercase">
          <span className="grid size-[1.6em] place-items-center rounded-full border-[0.12em] border-current text-[0.8em]">ID</span>
          Identity card
        </span>
        <SampleStamp />
      </div>
      <div className="flex flex-1 gap-[1.2em] px-[1.2em] py-[1em]">
        <div className="grid h-[9.5em] w-[7.6em] shrink-0 place-items-center rounded-[0.5em] border border-border bg-muted text-muted-foreground">
          <UserRound className="size-[4.4em]" strokeWidth={1.2} />
        </div>
        <div className="grid min-w-0 flex-1 grid-cols-2 content-start gap-x-[1em] gap-y-[0.55em]">
          <Line label="Name" value={p.Name} wide />
          <Line label="Date of birth" value={p["Date of birth"]} />
          <Line label="Sex" value={p.Sex} />
          <Line label="Mobile" value={p.Mobile} />
          <Line label="ID number" value={p["ID number"]} />
        </div>
      </div>
      <div className="flex items-end justify-between gap-[1.2em] border-t border-border/70 px-[1.2em] py-[0.7em]">
        <div className="min-w-0">
          <div className="text-[0.72em] tracking-[0.08em] text-muted-foreground uppercase">Address</div>
          <div className="text-[0.92em] leading-snug text-foreground">{p.Address}</div>
        </div>
        <div className={cn("h-[2em] w-[8em] shrink-0 opacity-70", bars)} />
      </div>
    </div>
  );
}

function InsuranceCard({ doc }: { doc: SampleDoc }) {
  const p = doc.print;
  return (
    <div className="flex h-[21em] w-[33em] flex-col overflow-hidden rounded-[1em] border border-border bg-card text-left shadow-[0_0.1em_0.4em_rgb(15_60_60/0.08)]">
      <div className="flex items-center justify-between bg-info-soft px-[1.2em] py-[0.8em] text-info">
        <span className="flex items-center gap-[0.6em]">
          <ShieldPlus className="size-[2em]" strokeWidth={1.6} />
          <span>
            <span className="block text-[1.15em] leading-tight font-semibold">{p.Insurer}</span>
            <span className="block text-[0.75em] tracking-[0.1em] uppercase opacity-80">Health · cashless e-card</span>
          </span>
        </span>
        <SampleStamp />
      </div>
      <div className="grid flex-1 grid-cols-2 content-start gap-x-[1.2em] gap-y-[0.7em] px-[1.2em] py-[1em]">
        <Line label="Member" value={p.Member} wide />
        <Line label="Policy no." value={p["Policy no."]} />
        <Line label="Member ID" value={p["Member ID"]} />
        <Line label="Valid till" value={p["Valid till"]} />
        <Line label="Sum insured" value={p["Sum insured"]} />
      </div>
      <div className="flex items-center justify-between border-t border-border/70 bg-surface/60 px-[1.2em] py-[0.65em] text-[0.85em] text-muted-foreground">
        <span>
          TPA: <span className="font-medium text-foreground">{p.TPA}</span>
        </span>
        <span>Show this card at the insurance desk</span>
      </div>
    </div>
  );
}

function LabReport({ doc }: { doc: SampleDoc }) {
  const p = doc.print;
  return (
    <div className="flex h-[21em] w-[33em] flex-col overflow-hidden rounded-[0.5em] border border-border bg-card text-left shadow-[0_0.1em_0.4em_rgb(15_60_60/0.08)]">
      <div className="flex items-center justify-between border-b-[0.15em] border-success/50 px-[1.2em] py-[0.7em]">
        <span className="flex items-center gap-[0.5em] text-success">
          <FlaskConical className="size-[1.7em]" strokeWidth={1.6} />
          <span>
            <span className="block text-[1.1em] leading-tight font-semibold">{p.Lab}</span>
            <span className="block text-[0.72em] tracking-[0.1em] text-muted-foreground uppercase">Laboratory report</span>
          </span>
        </span>
        <SampleStamp className="text-muted-foreground" />
      </div>
      <div className="grid grid-cols-3 gap-x-[1em] px-[1.2em] py-[0.6em]">
        <Line label="Patient" value={p.Patient} />
        <Line label="Collected on" value={p["Collected on"]} />
        <Line label="Referred by" value={p["Referred by"]} />
      </div>
      <table className="mx-[1.2em] w-[calc(100%-2.4em)] border-collapse text-[0.92em]">
        <thead>
          <tr className="border-y border-border text-[0.8em] tracking-[0.06em] text-muted-foreground uppercase">
            <th className="py-[0.3em] text-left font-medium">Test</th>
            <th className="py-[0.3em] text-right font-medium">Result</th>
            <th className="py-[0.3em] pl-[0.6em] text-left font-medium">Unit</th>
            <th className="py-[0.3em] text-right font-medium">Reference</th>
          </tr>
        </thead>
        <tbody>
          {doc.rows?.map((r) => (
            <tr key={r.test} className="border-b border-border/50">
              <td className="py-[0.3em] text-foreground">{r.test}</td>
              <td className={cn("tabular py-[0.3em] text-right font-semibold", r.flag ? "text-danger" : "text-foreground")}>
                {r.value}
                {r.flag && <span className="ml-[0.3em] text-[0.8em]">{r.flag}</span>}
              </td>
              <td className="py-[0.3em] pl-[0.6em] text-muted-foreground">{r.unit}</td>
              <td className="tabular py-[0.3em] text-right text-muted-foreground">{r.range}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {doc.handwritten && (
        <div className="mt-auto flex items-end justify-between px-[1.4em] pb-[0.9em]">
          <span className="-rotate-2 text-[1.35em] text-info italic [font-family:'Segoe_Script','Bradley_Hand',cursive]">{doc.handwritten}</span>
          <svg viewBox="0 0 60 20" className="h-[1.8em] w-[5.4em] text-muted-foreground" aria-hidden>
            <path d="M2 14c6-10 9-12 11-6s3 8 7 2 5-9 8-3 4 7 9 1 8-6 12 0 7 3 9-2" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
        </div>
      )}
    </div>
  );
}

/** A mock document. Width is 33em, height 21em: size it with the wrapper's font size. */
export function MockDoc({ doc, className }: { doc: SampleDoc; className?: string }) {
  return (
    <div className={cn("pointer-events-none w-fit select-none", className)} aria-hidden>
      {doc.kind === "id" ? <IdCard doc={doc} /> : doc.kind === "insurance" ? <InsuranceCard doc={doc} /> : <LabReport doc={doc} />}
    </div>
  );
}
