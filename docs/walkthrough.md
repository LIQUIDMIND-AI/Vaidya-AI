# Vaidya prototype: what we built and how to walk through it

This is the guide to read before you open the site or show it to a hospital. It covers what
Vaidya is, how the prototype is put together, a tour of every workspace, the demo script, and
what is real versus simulated.

## 1. Vaidya in one paragraph

Vaidya is one AI co-pilot for every team in a hospital, built on one source of truth. Each team
(doctors, nurses, the insurance desk, pharmacy and so on) gets its own workspace with AI features
for its daily work. Three rules hold everywhere: **a person signs off every AI output, every
answer shows its source, and the game layer rewards checking, never speed or volume.**

The prototype is a clickable, high-fidelity mockup. There is no backend. All patients, claims,
documents and figures are synthetic, and the hospital, insurers and TPA are fictional (Sunrise
Multispeciality Hospital, Orbit Health Insurance, Meridian General Insurance, ClearPath TPA).

## 2. Getting around

1. **Landing page (`/`)**: the pitch, the three rules, and a "Try the demo" button.
2. **Role picker (`/demo`)**: 8 core roles as cards, then specialty doctors and the extended
   workspaces. Pick a role to enter its workspace.
3. **Inside the app**, every role sees the same frame:
   - **Left sidebar**: the role's own screens, then One source (Ask Vaidya, Knowledge hub,
     Connected sources), then the Game layer (Training arena, Department league, My progress).
   - **Top bar**: patient search (Ctrl K), the Ask Vaidya button, level and XP bar, streak,
     notifications, and the **role switcher**. The role switcher also holds **Reset demo** and the
     light/dark theme switch.
   - **A banner** across the top says the product is a prototype on synthetic data.
4. **Reset demo** puts every role, claim, task and XP total back to the starting state. Use it
   before every demo.

Anything you do is saved in the browser, so you can switch roles and see the effect of one team's
work on another. That is the "one source" story.

## 3. The building blocks you will see everywhere

| Building block | What it does | Where to see it |
|---|---|---|
| **AI draft card** | Shows an AI draft with its sources and flags. You can edit (a diff shows what changed), approve, reject, or flag an AI error with a reason. A timer shows review time. | Doctor notes, discharge summaries, handovers, insurer replies, appeals |
| **Ask Vaidya** | Answers questions from the hospital's own documents, with citations. Click a citation to open the exact page and paragraph. If the answer is not in the documents, it says so. | Top bar button, or `/ask` |
| **Patient drawer** | Click any patient name. One record with a timeline that every team writes to. | Everywhere a patient is named |
| **History** | Every suggestion, edit, approval and rejection for one record: who, when, model label, sources. | "History" button on drafts; full log at `/leadership/audit` |
| **Scribe** | Simulated ambient listening: a transcript appears, then a structured note draft. | Doctor consult, surgeon operation note, nurse voice charting |
| **Engine labels** | "TradeGuard", "Patram", "TariffIQ" and "Dwarpal" engine tags mark where LiquidMind's existing products sit behind a feature. | Insurance desk, pharmacy, procurement, front desk, case workers |
| **Illustrative tag** | Marks figures invented for the demo. | Dashboards and charts |

## 4. The game layer

The game exists to build one habit: **check the AI's work.**

| Action | XP |
|---|---|
| Approve an AI draft after reviewing it for 10 seconds or more | +10 |
| Approve in under 10 seconds | 0, with a gentle hint |
| Edit a draft, then approve | +15 |
| Flag an AI error (with a reason) | +25 |
| Report a wrong Ask Vaidya answer | +20 |
| Solve a training challenge | +30 first try, +10 later |
| Complete a daily / weekly mission | +50 / +150 |
| Daily streak | +5 per streak day, capped at +50 |

- **Levels** (Newcomer, Explorer, Practitioner, Champion, Mentor) mirror the five-level AI maturity
  model, so the staff game and the hospital's adoption story match.
- **Missions** are per cohort, shown on each home screen.
- **Badges** are earned for outcomes such as Clean Claim (5 first-pass pre-auths).
- **Department league** (`/league`) ranks teams by average XP per active staff member. Individuals
  are never ranked.
- **My progress** (`/profile`) shows levels, the badge cabinet, the full XP rule table, a "never
  rewarded" list, and the **impact wallet**: time returned to patient care.
- **Training arena** (`/arena`) has short "spot the error" challenges per cohort. Each shows an AI
  draft with one planted mistake and links the right answer to its source.

Never rewarded: patients seen, speed, fewer tests or supplies, clinical decisions.

## 4a. The guided simulation (`/sim`)

A simpler, more immersive way into Vaidya, separate from the full workspaces. It has its own
frame (no sidebar) and is reached from the landing page, the role picker, or `/sim`.

1. **Choose a persona (`/sim`)**: "Who are you today?" with seven illustrated personas. Doctors:
   Dr Ananya Rao (General Medicine), Dr Arjun Menon (Cardiology), Dr Vikram Shetty (Orthopaedics)
   and Dr Meenal Kulkarni (Emergency). Hospital teams: Sister Mary Thomas (Nursing), Farhan Ali
   (Pharmacy) and Suresh Kumar (Insurance desk).
2. **The persona's portal (`/sim/<persona>`)**: who you are (portrait, spoken intro with captions),
   the day's **operations**, and **Ask Vaidya**.
3. **Operations**: each persona has three. Two are longer runs of two chapters (eight steps) with
   a place and time, for example "Morning OPD" or "Heart attack pathway"; the third is a training
   round. Operations can be taken in any order; chapters inside one unlock in order.
4. **Chapters** are of three kinds: *operational tasks* (an AI draft to check and sign), *AI
   queries and PDFs* (ask, open the source, judge the answer) and *training arena* (find the
   planted error). Each has four steps: Situation (facts revealed one card at a time), then
   Reflection / Ask Vaidya / Spot the error, then Decision (three options, each with its own
   outcome), then Debrief (XP earned, the takeaway, the source).
5. **Ask Vaidya in the portal** is grounded in two places and labels every answer with which one:
   - **Hospital documents**: the same cited answers as the main app, with source chips that open
     the document at the cited page with the passage highlighted.
   - **Hospital database**: the answer plus the table and rows it read, with the time of reading.
   - Anything else: "not found in any source", never a guess. You can type your own question.
6. **Training arena (`/sim/arena`)**: quick "does the source support it?" rounds, the training
   rounds, the level ladder and the XP rules.

Content lives in `data/sim.ts` (personas, operations, chapters, database answers), progress in
`lib/store/sim.ts` (localStorage key `vaidya:sim`, cleared by Reset demo), screens in
`components/sim` and `app/sim`. Portraits are drawn in SVG in `components/sim/portrait.tsx`; the
intro uses the browser's own speech voice. Smoke test: `e2e/sim.spec.ts`.

## 5. Tour of the workspaces

### Core workspaces

**Doctors (`/doctor`), persona Dr Ananya Rao**
- Today's OPD list and inpatients, with notes waiting for sign-off.
- Open an OPD patient for the **pre-visit brief**, then **Start consult**: confirm consent, watch
  the scribe transcript, and review the note draft. The AI flags conflicts such as an allergy.
- **Discharge summaries** (`/doctor/discharge`): a draft with the source of each section, plus a
  patient-friendly version in English, Kannada and Hindi. Signing it notifies the case worker and
  the insurance desk.
- **Specialty switcher**: Cardiology, Pulmonology, Nephrology, Gastroenterology, ENT, Neurology and
  Orthopaedics each bring their own lists, suggested questions and widget (for example the STEMI
  door-to-balloon clock, the dialysis chair schedule, the stroke code clock).

**Surgeons (`/surgeon`), persona Dr Vikram Shetty**
- OT board for the day. Open a case for the WHO safety checklist, operation note dictation and the
  **implant log** (scan a serial; it then shows as used in the Stores implant vault).
- **Post-op recovery** (`/surgeon/recovery`): pathway tracker and home follow-up.

**Nurses (`/nurse`), persona Sister Mary Thomas**
- Ward view of 12 beds with what is due.
- **Voice charting** on a patient: hold to talk, check each entry, confirm.
- **Medication round** with scan-to-verify and a mismatch warning.
- **SBAR handover**: drafted per bed, edited and acknowledged by the next shift.

**Front desk (`/frontdesk`), persona Priya Nair**
- Live queue board, patient message inbox with drafted replies (local language with an English
  toggle), appointment calendar, and **registration by document scan** where staff confirm each
  field the AI read.

**Case workers (`/caseworker`), persona Rahul Menon**
- **Discharge readiness board**: each patient's blockers. A summary signed by the doctor moves the
  card forward on its own.
- Scheme eligibility checker, follow-up planner and family updates.

**Insurance desk (`/insurance`), persona Suresh Kumar** (TradeGuard engine)
- **Claims board**: a Kanban from pre-auth draft to settled or deducted. Cards can be dragged.
- **Pre-auth builder**: the form is filled from the record and scored 0 to 100 against that
  insurer's rules. Each failed rule shows why, the policy clause, and a one-click fix. The score
  climbs as you fix.
- **Insurer queries**: a point-by-point reply drafted from the record.
- **Coding assistant**: ICD-10 and package codes, each with the words in the summary it rests on.
  Weak evidence is called out. You accept or change every code.
- **Deductions and denials**: six months by reason, insurer and department, the top three fixable
  causes, and an appeal draft per deducted claim.

**Pharmacy (`/pharmacy`), persona Farhan Ali** (Patram, TariffIQ and Dwarpal engines)
- **Prescription queue** with safety flags (interaction, dose, allergy, duplicate, look-alike).
  Resolve by confirming with the doctor or overriding with a reason.
- Stock and expiry, the **procurement and imports desk** (HS codes, vendor screening, documents)
  and the **recall tracer** (enter a batch, list every patient who received it).

**Leadership (`/leadership`), persona Dr Meera Iyer**
- **Hospital AI level** on the five-level model with a six-dimension radar and what moves it up.
- **Value tiles** with 12-week trends and a "how this is calculated" tooltip.
- **Adoption by cohort**: edits and rejections are shown as a good sign.
- Department league, the **AI register** (every AI use with purpose, sources, owner, risk), latest
  flagged errors, and the **full audit log** (`/leadership/audit`) with filters.

### Extended workspaces

| Workspace | Persona | What it shows |
|---|---|---|
| ICU / CCU (`/icu`) | Sister Anita D'Souza | Bed grid with vitals trends, round summaries, deterioration flags with reasons and an acceptance-rate tile |
| Diagnostics (`/diagnostics/lab`, `/ecg`, `/imaging`) | Kiran Kumar | Sample tracker, critical-value call chain, ECG worklist with ER chest pain on top, scan safety checks and radiology report drafts. Device interpretation is labelled as device output |
| Dietician (`/dietician`) | Shruti Patil | Nutrition screening list and diet plans drafted from diagnosis, labs, allergies and food habits |
| Support (`/support`) | Manjunath | A phone-sized task app in English, Kannada and Hindi: transfers, sample runs, bed cleaning |
| Operations (`/operations`) | Arvind Prasad | Flow Master: the bed board, ER queue, OT list, 48-hour forecast and surge drills |
| Stores (`/stores`) | Ramesh Gowda | Stock Keeper: shelf map, implant vault, item master clean-up, scoring and the surge drill |

### One source

- **Ask Vaidya (`/ask`)**: suggested questions per role, streamed answers with citations.
- **Knowledge hub (`/knowledge`)**: 12 documents (SOPs, NABH chapters, insurer policies, the
  formulary, scheme packages, a circular). Upload a PDF to see staged ingestion. Each document
  opens in a viewer that can jump to a cited page.
- **Connected sources (`/sources`)**: the hospital database (via MCP in the pilot), the PDF
  library, and web crawler jobs with "Run now".

## 6. How one team's work reaches another

These links are live in the prototype. Try them by switching roles.

| Do this | Then see this |
|---|---|
| Doctor signs the discharge summary for Ramesh Babu | Case worker's discharge board moves his card forward; the insurance claim card and coding screen show "summary signed"; the patient timeline shows the event |
| Insurance desk sends a pre-auth | The claim card moves to Sent; the patient timeline shows it for every team |
| Case worker confirms a discharge | Support gets a bed-cleaning task; when its checklist is done, the bed shows ready in Flow Master |
| Surgeon scans an implant in OT | The unit shows as used in the Stores implant vault, waiting to be reconciled |
| Anyone approves, edits, rejects or flags a draft | The event appears in the Leadership audit log at once |

## 7. The 10-minute demo script

Start with **Reset demo**.

1. **Landing and role picker (0:30).** "One AI co-pilot for every team in your hospital, on one
   source of truth." Show the role cards.
2. **Insurance desk (2:00).** As Suresh, open Lakshmi Devi's pre-auth (readiness 70). Show the two
   failed rules and their policy citations. Attach the HbA1c report and fix the diagnosis: the
   score climbs to 100. Wait a few seconds, then send. XP toast, the daily mission completes, and
   the **Clean Claim** badge unlocks. "This is our TradeGuard engine, already used in trade."
3. **Doctor (2:00).** As Dr Ananya, open an OPD patient and start the scribe. Show the flagged
   allergy conflict in the note. Edit and approve (+15, more than a plain approve): the mission
   completes and she reaches **Level 3**. Then open Ramesh Babu's discharge summary and show the
   Kannada patient version. Sign it.
4. **One source (0:45).** Switch to the case worker. Ramesh Babu's card has moved forward. Open
   the patient drawer and show doctor and insurance events on one timeline.
5. **Nurse (1:00).** Voice charting, then the SBAR handover.
6. **Pharmacy (1:00).** A prescription flagged for an interaction; resolve with "Confirm with
   doctor". Show the imports desk with HS code and vendor screening.
7. **Ask Vaidya (0:45).** Ask the needle-stick injury question and open the cited SOP page. Ask
   something not in the hub: it says it cannot find it.
8. **Training arena (0:30).** Spot the planted error in a pre-auth; earn XP.
9. **Leadership (1:00).** AI level, value tiles, adoption, league, AI register and audit log.
   Close: "Every draft is checked by a person, every answer has a source, and the game rewards
   checking, not speed."
10. **Connected sources (0:30).** PDFs, crawler and the database. "In the pilot, these connect to
    your systems."

**Extended demo (add 8 minutes):** specialty switch (cardiology STEMI clock, neurology stroke
clock); Stock Keeper (clear a red tile, reconcile a heart valve, merge duplicate glove items);
Flow Master (place an ER patient, run the surge drill); Diagnostics (ER ECG on top with its timer,
a critical-value call chain); ICU (a deterioration flag with its reasons).

Tip: the 10-second review rule is real. If you approve a draft faster than that you get a hint
and no XP, which is itself a good thing to show once.

## 8. What is real and what is simulated

| Real in the prototype | Simulated |
|---|---|
| Every screen, flow and interaction | AI output: prepared content, streamed with a short delay |
| The game engine and its rules (unit-tested) | Speech: the scribe and voice charting play prepared transcripts |
| Cross-team links and the audit trail, within one browser | Document scanning, barcode scans and PDF ingestion |
| Citations that open the exact page and quote | Insurer responses (a pre-auth sent at 100 is "approved first time") |
| Light and dark themes, laptop and tablet layouts | All dashboard figures (marked Illustrative) |

Nothing is sent anywhere: there are no network calls, API keys or models in the prototype.

## 9. From prototype to pilot

Screens read data only through four adapters in `lib/adapters`: **knowledge** (documents and
answers), **data** (the hospital database), **crawl** (watched websites) and **ai** (drafts and
checks). In a pilot each mock adapter is replaced by a real service (the plan in the spec is
Claude on AWS Bedrock, with the hospital database read through an MCP server) and the screens stay
as they are. See `docs/spec.md` for the target architecture and `docs/decisions.md` for choices
made during the build.

## 10. What was checked

- `npm test`: 13 unit tests of the game rules pass (10-second rule, edit > approve, flag > approve,
  streaks, levels, badges, missions).
- `npm run build`: production build passes for all 50 routes.
- `npm run test:e2e`: 7 Playwright tests pass against the production build. They cover the
  pre-auth 70 → 100 with the Clean Claim badge, the doctor's level-up, the signed summary reaching
  the insurance desk and case worker, Ask Vaidya (cited answer and "not found"), the arena, the
  leadership dashboard and audit log, and every workspace home opening without an error.

Not yet checked by a person: the Kannada and Hindi text (written by AI; a native speaker should
read it before a client sees it), Safari, and a full timed run of the demo script on an iPad.
