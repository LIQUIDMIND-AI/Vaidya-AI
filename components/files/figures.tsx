// FILES-01: the pictures Vaidya can answer with. Each one is drawn here in SVG from the words and
// numbers in the patient's documents. None is a real scan, tracing or slide, and each says so.

import { ImageIcon } from "lucide-react";
import type { CaseFigure } from "@/data/casefiles";
import { cn } from "@/lib/utils";

function Trend({ f }: { f: Extract<CaseFigure, { kind: "trend" }> }) {
  const W = 520;
  const H = 210;
  const pad = { l: 44, r: 28, t: 30, b: 34 };
  const vals = [...f.points.map((p) => p.value), ...(f.target ? [f.target.value] : [])];
  const lo = Math.min(...vals);
  const hi = Math.max(...vals);
  const span = hi - lo || 1;
  const min = lo - span * 0.25;
  const max = hi + span * 0.25;
  const x = (i: number) => pad.l + (i * (W - pad.l - pad.r)) / (f.points.length - 1);
  const y = (v: number) => pad.t + ((max - v) * (H - pad.t - pad.b)) / (max - min);
  const path = f.points.map((p, i) => `${i ? "L" : "M"}${x(i)} ${y(p.value)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${f.title}: ${f.points.map((p) => `${p.label} ${p.value} ${f.unit}`).join(", ")}`} className="w-full">
      <line x1={pad.l} x2={W - pad.r} y1={H - pad.b} y2={H - pad.b} className="stroke-border" />
      {f.target && (
        <g>
          <line x1={pad.l} x2={W - pad.r} y1={y(f.target.value)} y2={y(f.target.value)} strokeDasharray="5 5" className="stroke-muted-foreground/60" />
          <text x={W - pad.r} y={y(f.target.value) - 6} textAnchor="end" className="fill-muted-foreground text-[11px]">
            {f.target.label}
          </text>
        </g>
      )}
      <path d={path} fill="none" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="stroke-brand" />
      {f.points.map((p, i) => (
        <g key={p.label}>
          <circle cx={x(i)} cy={y(p.value)} r={5.5} strokeWidth={2} className="fill-brand stroke-card">
            <title>{`${p.label}: ${p.value} ${f.unit}`}</title>
          </circle>
          <text x={x(i)} y={y(p.value) - 12} textAnchor="middle" className="fill-foreground text-[13px] font-semibold tabular">
            {p.value} {f.unit}
          </text>
          <text x={x(i)} y={H - 12} textAnchor="middle" className="fill-muted-foreground text-[11px]">
            {p.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

// Film colours are fixed (an X-ray is dark in both themes), so they are plain values.
function Xray({ f }: { f: Extract<CaseFigure, { kind: "xray" }> }) {
  // The patient's right is on the viewer's left, as on a real film.
  const mark = f.zone === "right-lower" ? { cx: 118, cy: 196 } : { cx: 226, cy: 104 };
  return (
    <div className="grid items-center gap-4 sm:grid-cols-[minmax(0,300px)_1fr]">
      <svg viewBox="0 0 340 290" role="img" aria-label={`Schematic chest outline with a marker at the ${f.zone.replace("-", " ")} zone`} className="w-full rounded-xl">
        <rect width="340" height="290" rx="14" fill="#0e151c" />
        {/* shoulders and clavicles */}
        <path d="M40 70c40-22 82-30 130-30s90 8 130 30" fill="none" stroke="#5c6b7a" strokeWidth="5" strokeLinecap="round" opacity=".7" />
        {/* lungs */}
        <path d="M150 58c-34 2-62 30-72 78-8 40-10 78-6 104 26 10 58 8 78-6Z" fill="#27323d" stroke="#6f8091" strokeWidth="1.5" />
        <path d="M190 58c34 2 62 30 72 78 8 40 10 78 6 104-26 10-58 8-78-6Z" fill="#27323d" stroke="#6f8091" strokeWidth="1.5" />
        {/* ribs */}
        {[92, 122, 152, 182, 212].map((yy, i) => (
          <g key={yy} fill="none" stroke="#8494a4" strokeWidth="1.2" opacity=".35">
            <path d={`M150 ${yy - 8}c-24 2-48 12-${66 + i * 2} 30`} />
            <path d={`M190 ${yy - 8}c24 2 48 12 ${66 + i * 2} 30`} />
          </g>
        ))}
        {/* spine and heart */}
        <rect x="163" y="40" width="14" height="216" rx="7" fill="#8494a4" opacity=".4" />
        <path d="M170 132c22 0 44 26 46 64 1 20-8 34-26 40-12 2-22-2-26-10Z" fill="#9aa9b8" opacity=".5" />
        {/* the reported finding */}
        <ellipse cx={mark.cx} cy={mark.cy} rx="30" ry="24" fill="#f2c36b" opacity=".22" />
        <ellipse cx={mark.cx} cy={mark.cy} rx="34" ry="28" fill="none" stroke="#f2c36b" strokeWidth="2" strokeDasharray="5 4" />
        <text x="24" y="38" fill="#d5dde5" fontSize="15" fontWeight="600">R</text>
        <text x="306" y="38" fill="#d5dde5" fontSize="15" fontWeight="600">L</text>
        <text x="170" y="278" textAnchor="middle" fill="#93a1af" fontSize="10.5">Schematic, not the patient&apos;s film</text>
      </svg>
      <ul className="space-y-2 text-[13px] leading-snug">
        <li className="flex items-start gap-2">
          <span className="mt-1 size-3 shrink-0 rounded-full border-2 border-dashed border-[#c89a3d]" aria-hidden />
          <span className="font-medium">{f.label}</span>
        </li>
        <li className="text-muted-foreground">R and L are the patient&apos;s right and left. The patient&apos;s right is on the left of the picture.</li>
        <li className="text-muted-foreground">The report describes the other lung as clear.</li>
      </ul>
    </div>
  );
}

function beat(x0: number, base: number, raised: boolean) {
  const st = raised ? base - 9 : base;
  // P wave, QRS, ST segment, T wave. 96 units per beat.
  return [
    `L${x0 + 10} ${base}`,
    `Q${x0 + 16} ${base - 7} ${x0 + 22} ${base}`,
    `L${x0 + 30} ${base}`,
    `L${x0 + 33} ${base + 4}`,
    `L${x0 + 37} ${base - 26}`,
    `L${x0 + 41} ${base + 7}`,
    `L${x0 + 44} ${st}`,
    `L${x0 + 56} ${st}`,
    `Q${x0 + 66} ${st - (raised ? 9 : 12)} ${x0 + 76} ${base}`,
    `L${x0 + 96} ${base}`,
  ].join(" ");
}

function Ecg({ f }: { f: Extract<CaseFigure, { kind: "ecg" }> }) {
  const W = 420;
  const H = 62;
  const base = 42;
  return (
    <ul className="space-y-2">
      {f.leads.map((lead) => (
        <li key={lead.name} className="flex items-center gap-3">
          <span className="w-9 shrink-0 text-[13px] font-semibold tabular">{lead.name}</span>
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Lead ${lead.name}: ${lead.raised ? "ST segment raised" : "no ST change"}`} className="min-w-0 flex-1 rounded-lg border border-border bg-background">
            {Array.from({ length: 21 }, (_, i) => (
              <line key={`v${i}`} x1={i * 21} x2={i * 21} y1={0} y2={H} className="stroke-danger/10" />
            ))}
            {[15.5, 31, 46.5].map((yy) => (
              <line key={yy} x1={0} x2={W} y1={yy} y2={yy} className="stroke-danger/10" />
            ))}
            <path d={`M0 ${base} ${[0, 1, 2, 3].map((i) => beat(18 + i * 96, base, lead.raised)).join(" ")}`} fill="none" strokeWidth={1.6} strokeLinejoin="round" strokeLinecap="round" className="stroke-foreground" />
            {lead.raised && [0, 1, 2, 3].map((i) => <rect key={i} x={18 + i * 96 + 42} y={base - 14} width={16} height={18} rx={3} className="fill-danger/15 stroke-danger/60" strokeWidth={1} />)}
          </svg>
          <span className={cn("w-28 shrink-0 rounded-full px-2 py-0.5 text-center text-[11px] font-semibold", lead.raised ? "bg-danger-soft text-danger" : "bg-muted text-muted-foreground")}>{lead.raised ? "ST raised" : "No ST change"}</span>
        </li>
      ))}
    </ul>
  );
}

/** Small repeatable pseudo-random numbers, so the cells sit in the same place on every render. */
function scatter(n: number, seed: number) {
  let s = seed;
  const next = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  const out: { x: number; y: number }[] = [];
  let guard = 0;
  while (out.length < n && guard++ < 4000) {
    const a = next() * Math.PI * 2;
    const r = Math.sqrt(next()) * 62;
    const p = { x: 80 + Math.cos(a) * r, y: 80 + Math.sin(a) * r };
    if (out.every((o) => Math.hypot(o.x - p.x, o.y - p.y) > 21)) out.push(p);
  }
  return out;
}

// Stain colours are fixed, as on a slide, so they are plain values.
function Field({ label, described }: { label: string; described?: boolean }) {
  const cells = scatter(described ? 26 : 30, described ? 17 : 5);
  return (
    <figure className="text-center">
      <svg viewBox="0 0 160 160" role="img" aria-label={label} className="mx-auto w-full max-w-[170px]">
        <circle cx="80" cy="80" r="78" fill="#fdf1ee" stroke="#e7cfc9" strokeWidth="2" />
        {cells.map((c, i) =>
          described && i % 9 === 4 ? (
            <ellipse key={i} cx={c.x} cy={c.y} rx="12" ry="3.4" fill="#e39a9a" transform={`rotate(${(i * 47) % 180} ${c.x} ${c.y})`} />
          ) : (
            <g key={i}>
              <circle cx={c.x} cy={c.y} r={described ? 7.2 : 10} fill={described ? "#eaa9a7" : "#dc7f7f"} />
              <circle cx={c.x} cy={c.y} r={described ? 4.6 : 3.2} fill="#fbe6e3" />
            </g>
          ),
        )}
      </svg>
      <figcaption className="mt-1.5 text-xs font-medium text-muted-foreground">{label}</figcaption>
    </figure>
  );
}

function Smear({ f }: { f: Extract<CaseFigure, { kind: "smear" }> }) {
  return (
    <div className="grid items-center gap-5 sm:grid-cols-[minmax(0,360px)_1fr]">
      <div className="grid grid-cols-2 gap-4">
        <Field label="A normal field, for comparison" />
        <Field label="As the report describes" described />
      </div>
      <ul className="space-y-1.5 text-[13px]">
        {f.notes.map((n) => (
          <li key={n} className="flex items-start gap-2">
            <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand" aria-hidden />
            {n}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function FigureCard({ figure, className }: { figure: CaseFigure; className?: string }) {
  return (
    <figure className={cn("overflow-hidden rounded-xl border border-border bg-card", className)} data-testid="answer-figure" data-figure={figure.kind}>
      <figcaption className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface px-3.5 py-2">
        <span className="flex items-center gap-2 text-[13px] font-semibold">
          <ImageIcon className="size-4 text-brand" aria-hidden />
          {figure.title}
        </span>
        <span className="rounded-full bg-muted px-2 py-0.5 text-[10.5px] font-semibold tracking-wide text-muted-foreground uppercase">{figure.kind === "trend" ? "Chart" : "Illustration"}</span>
      </figcaption>
      <div className="p-4">
        {figure.kind === "trend" && <Trend f={figure} />}
        {figure.kind === "xray" && <Xray f={figure} />}
        {figure.kind === "ecg" && <Ecg f={figure} />}
        {figure.kind === "smear" && <Smear f={figure} />}
      </div>
      <p className="border-t border-border px-3.5 py-2 text-xs leading-relaxed text-muted-foreground">{figure.caption}</p>
    </figure>
  );
}
