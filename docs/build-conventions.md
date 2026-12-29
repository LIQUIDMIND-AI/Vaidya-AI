# Build conventions (read before writing any screen)

Vaidya is a front-end-only Next.js 15 (App Router) prototype. TypeScript strict, Tailwind v4, shadcn/ui (Radix),
lucide-react, Recharts, Framer Motion, Zustand (persist), dnd-kit. **No other libraries.** No network calls.
The spec is `docs/spec.md`. Each screen implements FR ids from it.

## Hard rules

1. Put the FR id(s) in a comment at the top of each feature component / page (`// DOC-03: Ambient scribe`).
2. All pages under `app/(app)/…` are client components (`"use client"`). The shell (sidebar, top bar, banner,
   toasts, patient drawer, Ask Vaidya, citation viewer) already wraps them: render only page content.
3. Screens do not import from `/data` for domain data. Put seed data in `data/<workspace>.ts` (typed), expose it
   through a small async adapter in `lib/adapters/<workspace>.ts` (e.g. `export const icuApi = { beds: async () => … }`),
   and read it with `useQuery("icu:beds", () => icuApi.beds())` from `@/lib/adapters/hooks` (returns `undefined`
   on first render, so handle that). Patients: `usePatients()`, `usePatient(id)` from the same file.
   Constants such as personas, game rules and labels may be imported directly.
4. Fictional names only: Sunrise Multispeciality Hospital (Bengaluru, 200 beds), Orbit Health Insurance,
   Meridian General Insurance, ClearPath TPA, PM-JAY (generic). Indian names for people. Never a real hospital,
   insurer, TPA or drug brand. Use the 40 shared patients in `data/patients.ts` (ids P001–P040) wherever a
   patient appears, so the "one source" story holds; add extra people only where the 40 are not enough.
5. Indian formats via `@/lib/format`: `inr(125000)` → ₹1,25,000; `fmtDate` → 29-Dec-2026; `fmtTime`; `timeAgo`.
   Seed times with `minsAgo()/hoursAgo()/daysAgo()/todayAt(h,m)` so the demo is always "today".
6. Every number that looks like a result is labelled with `<Illustrative />`. No claims of clinical accuracy.
7. Every button does something. Out-of-scope actions call `comingSoon("Printing labels")`. No dead links.
8. Status is never colour alone: use `<StatusPill tone=…>` (icon + word).
9. Game safety: never award XP for speed, volume or patients seen; nothing on clinical decisions themselves.
10. Kannada / Hindi text: wrap in an element with `lang="kn"` / `lang="hi"` (fonts are wired to that attribute)
    and always give an English version next to it or behind a toggle.
11. Do not edit shared files: `lib/types.ts`, `lib/store/*`, `lib/game/*`, `components/kit/*`, `components/ai/*`,
    `components/game/*`, `components/shell/*`, `components/patient/*`, `components/ui/*`, `data/game-rules.ts`,
    `data/personas.ts`, `data/patients.ts`, `lib/nav.ts`, `app/globals.css`. If something is missing there,
    work around it locally and say so in your final report.
12. Do not run `next build`, `npm install` or git. A dev server is already running on http://localhost:3210
    (hot reload). Check types with `npx tsc --noEmit` (fix every error in your files).

## Look and feel (NFR-03): calm, clinical, premium

- Use only semantic colour tokens, which work in light and dark themes: `bg-background bg-card bg-surface bg-muted
  text-foreground text-muted-foreground border-border`, brand `bg-brand bg-brand-soft text-brand text-brand-strong`,
  status `success | warning | danger | info` each with `-soft` background (`bg-danger-soft text-danger`), game
  accent `xp` (`bg-xp-soft text-xp`). Never raw Tailwind palette colours (`bg-red-500`, `text-emerald-600`) or hex.
- Type scale: page title 1.6rem semibold (PageHeader does it), panel titles `text-sm font-semibold`, body
  `text-sm` / `text-[13px]`, meta `text-xs` / `text-[11px] text-muted-foreground`. Numbers get `tabular`.
- Radius `rounded-xl` for cards, `rounded-lg` for controls. Borders, not heavy shadows. Generous white space.
  No emoji, no cartoons, no sounds. Subtle motion only (Framer Motion, 150–350 ms).
- Layout: laptop 1280+ and tablet 768–1024 must both work (grids collapse with `md:` / `lg:` / `xl:`).
- Buttons: `<Button size="lg">` for primary actions in cards (h-9), default size inside dense rows.

## Shared building blocks (import, do not rebuild)

`@/components/kit` — `PageHeader`, `Panel` (the standard card: title/description/action/flush), `StatTile`,
`StatusPill`, `Avatar` (photo-free initials), `EngineLabel` (TradeGuard | TariffIQ | Patram | Dwarpal),
`Illustrative`, `RuleTag` ("Rule-based, not AI"), `DeviceOutputTag`, `EmptyState`, `Field`, `WaitChip`, `Meter`,
`Sparkline`, `Ring` (readiness rings), `scoreTone`, `comingSoon`, type `Tone`.
`@/components/kit/icon` — `<Icon name="…">` for lucide icons by name.
`@/components/game/home` — `WorkspaceHeader` (greeting + waiting count + XP/level/streak + mission cards: put it
at the top of every cohort home screen), `MissionRow`, `TaskInbox` (tasks other teams sent to this cohort).
`@/components/ai/ai-draft-card` — `AIDraftCard` (FR-06). Use it for EVERY AI-written draft. Props: `draft`
(an `AIDraft` object) or `request={{ kind, draftId }}` (streams from `data/drafts/<workspace>.ts` through the AI
adapter), `title`, `subtitle`, `engine`, `recordSources`, `sectionSources`, `sectionLang`, `timelineText`,
`trackEvents`, `approveLabel`, `onApproved`, `children`. `draft.content` is an ordered `Record<label, text>`:
keys are the section headings shown. It handles Approve / Edit / Reject / Flag AI error, the 10-second review
rule, XP, audit events and the History drawer by itself. Also exports `FlagDialog`.
`@/components/ai/citations` — `SourceChips citations={Citation[]}` (opens the PDF-style viewer at the cited
page), `RecordSources`. Build citations with `cite(docId, headingPrefix)` from `@/lib/adapters/knowledge`
(doc ids and headings: see `data/docs/*.ts`, e.g. `cite("pol-orbit", "4.2")`, `cite("nabh-hic", "HIC 6")`).
`@/components/ai/scribe` — `Scribe` (scripted listening → transcript lines → `onEnd`), `Waveform`.
`@/components/patient/patient-drawer` — `PatientLink id name` (opens the shared patient drawer), `payerLabel`.
`@/components/shell/app-shell` — `usePersona()`; `@/components/shell/toasts` — `toast({ kind, title, body })`.
`@/lib/store/ui` — `useUI.getState().openPatient(id) / openAsk(question) / openHistory(targetId, title)`.

## State, game and cross-workspace links

- `useShared(key, initial)` from `@/lib/store/demo`: persisted state that every workspace sees (also use it for
  your own page state that should survive a refresh; prefix keys with your workspace, e.g. `icu:flags`).
  "Reset demo" clears it. Shared key names that link workspaces are in `lib/store/keys.ts` (`K.…`).
- `useDemo.getState().addTask({ toCohort, text, patientId })` — "Send to" / "Nudge": lands in that cohort's
  `TaskInbox`. `addTimeline(patientId, text)` — adds to the patient's timeline (visible in every workspace).
  `addAudit({ action, targetId, target, sources, note })` — audit trail (actions: suggested, edited, approved,
  rejected, flagged, acknowledged, overridden, sent). Call it for every human decision on an AI output that is
  not already inside an `AIDraftCard`.
- Game (`@/lib/store/game`): `useGame.getState().track("event.name")` moves missions and badge counters: the
  event names for your cohort are in `data/game-rules.ts` (MISSIONS[].event, EVENT_COUNTERS).
  `useGame.getState().award("careAction", "Reconciled an implant", { refId, once: true })` gives a small fixed XP
  for a verified check (once per record). Draft approvals are awarded by `AIDraftCard` itself: do not double-award.
  Toasts and celebrations appear automatically.

## Checking your work

Screenshot any page as a persona (and read the PNG to review it):
`node /tmp/claude-1000/s/583596227153/scratchpad/shot.mjs <personaId> <path> <out.png> [width] [height] [full]`
e.g. `node …/shot.mjs ananya /doctor /tmp/claude-1000/s/583596227153/scratchpad/doc.png 1440 900 full`.
It prints console errors: there must be none. Also check 900 px width (tablet). Persona ids: ananya, vikram,
mary, priya, rahul, suresh, farhan, meera (leadership: can open every route), anita, kiran, shruti, manjunath,
arvind, ramesh, and specialty doctors arjun, kavya, sanjay, fatima, rohan, lakshmi, vikram-opd.
Look hard at your screenshots: alignment, spacing, truncation, empty areas, contrast. Fix what looks off.
