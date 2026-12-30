# Vaidya prototype: what we built and how to walk through it

This is the guide to read before you open the site or show it to a hospital. It covers what
Vaidya is, how to get around, the game layer, the demo script, and what is real versus simulated.

## 1. Vaidya in one paragraph

Vaidya is one AI co-pilot for every team in a hospital, built on one source of truth. In the
prototype you **step into a person's day** (a doctor, a nurse, a pharmacist, the insurance desk)
and work through it with the AI beside you. Three rules hold everywhere: **a person signs off
every AI output, every answer shows its source, and the game layer rewards checking, never speed
or volume.**

The prototype is a clickable, high-fidelity mockup. There is no backend. All patients, claims,
documents and figures are synthetic, and the hospital, insurers and TPA are fictional (Sunrise
Multispeciality Hospital, Orbit Health Insurance, Meridian General Insurance, ClearPath TPA).

## 2. Getting around

There is one app with one look. The older per-role workspace screens (prescription queue, claims
board, ward view and so on) are no longer linked from anywhere; see the appendix.

1. **Landing page (`/`)**: the pitch, the personas, One source, the Game layer and the roadmap.
   "Enter demo" opens the persona picker.
2. **Who are you today? (`/sim`)**: seven illustrated personas, each with their level, XP and
   streak. Doctors: Dr Ananya Rao (General Medicine), Dr Arjun Menon (Cardiology), Dr Vikram
   Shetty (Orthopaedics), Dr Meenal Kulkarni (Emergency). Hospital teams: Sister Mary Thomas
   (Nursing), Farhan Ali (Pharmacy), Suresh Kumar (Insurance desk).
3. **Every screen has the same frame:**
   - **Top bar**: who you are playing (click to go to their day), **Switch**, your level, XP and
     streak (click for My progress), the light/dark theme and **Reset demo**.
   - **Navigation row**: My day, then **One source** (Ask Vaidya, Knowledge hub, Connected
     sources), then **Game layer** (Training arena, Department league, My progress). The row is
     hidden while a chapter is open, so the learner sees one thing at a time.
   - **A banner** says the product is a prototype on synthetic data.
4. **Reset demo** puts every persona, chapter and XP total back to the starting state. Use it
   before every demo.

Progress is saved in the browser, per persona. Switch persona and each one keeps their own XP,
missions and badges.

## 3. A persona's day (`/sim/<persona>`)

- **The stage**: portrait, a spoken intro with captions ("Play intro"), and a few facts.
- **Missions**: three for today and two for the week, the same shape for every team:
  finish 2 chapters, use 2 cited answers from Ask Vaidya, catch a planted error, make the best
  decision in 5 chapters, and (team mission) finish every operation.
- **Operations**: three per persona. Two are runs of two chapters with a place and a time, for
  example "Morning OPD" or "Heart attack pathway"; the third is a training round. Take operations
  in any order; chapters inside one unlock in order.
- **Chapters** are of three kinds: *operational tasks* (an AI draft to check and sign), *AI
  queries and PDFs* (ask, open the source, judge the answer) and *training arena* (find the
  planted error). Each has four steps: Situation (facts revealed one card at a time), then
  Reflection / Ask Vaidya / Spot the error, then Decision (three options, each with its own
  outcome), then Debrief (XP earned, the takeaway, the source).
- **Right-hand column**: Ask Vaidya, your level, badges, your team's place in the league, and a
  link to the training arena.

## 4. One source

- **Ask Vaidya** (in every portal and at `/ask`) is grounded in two places and labels every
  answer with which one it used:
  - **Hospital documents**: cited answers; a source chip opens the document at the cited page
    with the passage highlighted.
  - **Hospital database**: the answer plus the table and rows it read, with the time of reading.
  - Anything else: "not found in any source", never a guess. You can type your own question.
  - **Report a wrong answer** under any answer: pick a reason, earn +20 XP.
- **Knowledge hub (`/knowledge`)**: 12 documents (SOPs, NABH chapters, insurer policies, the
  formulary, scheme packages, a circular). Upload a PDF to see staged ingestion. Each document
  opens in a viewer that can jump to a cited page.
- **Connected sources (`/sources`)**: the hospital database (via MCP in the pilot), the PDF
  library, and web crawler jobs with "Run now".

## 5. The game layer

The game exists to build one habit: **check the AI's work.** There is one XP total per persona,
and everything pays into it.

| Action | XP |
|---|---|
| Make the best decision in a chapter (a workable one earns +15, a poor one +5) | +30 |
| Find the planted error in an AI draft (after a miss: +10) | +20 |
| Open the source before deciding, on an Ask Vaidya chapter | +10 |
| Write a reflection | +5 |
| Solve a team challenge in the arena (later attempts: +10) | +30 |
| Correct practice round | +10 |
| Report a wrong Ask Vaidya answer | +20 |
| Complete a daily / weekly mission | +50 / +150 |
| Daily streak | +5 per streak day, capped at +50 |

- **Levels** (Newcomer, Explorer, Practitioner, Champion, Mentor at 0 / 200 / 600 / 1,500 / 3,000
  XP) mirror the five-level AI maturity model, so the staff game and the hospital's adoption story
  match. A level-up or a new badge opens a short celebration.
- **Missions** are shown at the top of each persona's day and on My progress.
- **Badges**: ten can be earned, for example Sharp Judgement (best decision in 10 chapters),
  Source Checker (open the source on 5 answers), Eagle Eye (catch AI errors) and Full Shift
  (finish every operation of a persona).
- **Training arena (`/sim/arena`)**: quick "does the source support it?" rounds; team challenges
  ("spot the error" against your team's own SOPs and policies); and the arena chapter of each
  persona.
- **Department league (`/league`)** ranks teams by average XP per active staff member plus team
  mission bonuses. Your team is highlighted. Individuals are never ranked.
- **My progress (`/profile`)**: level ladder, streak, the **impact wallet** (time returned to
  patient care), missions, the badge cabinet, the XP rules, the "never rewarded" list and every
  XP event.

Never rewarded: patients seen, speed, approving without checking, fewer tests or supplies,
clinical decisions.

## 6. The 10-minute demo script

Start with **Reset demo**.

1. **Landing (0:30).** "One AI co-pilot for every team in your hospital, on one source of truth."
   Click Enter demo.
2. **Who are you today? (0:30).** Seven people, each with their own level and streak. Enter as
   Dr Ananya (Explorer, 560 XP: 40 short of the next level).
3. **Her day (1:00).** Play the intro. Point at the missions, the three operations, and Ask
   Vaidya on the right.
4. **Ask Vaidya (1:30).** Click a document question and open the citation: the page opens with
   the passage highlighted. Click a database question: it shows the rows it read. The first
   answer completes the "cited answers" mission (+50 XP) and she reaches **Level 3**. Type
   "What is the weather tomorrow?": it says it cannot find it.
5. **Morning OPD (2:30).** Play both chapters. In the first, reveal the facts, write a
   reflection, choose the best option. In the second, ask the policy question and open the source
   before deciding. Two more missions complete on the way.
6. **Training round (1:00).** Find the planted mistake in the OPD note. The "catch a planted
   error" mission completes.
7. **My progress (1:00).** Click the XP chip. Show the level ladder, impact wallet, badge cabinet
   and the "never rewarded" list.
8. **Department league (0:30).** General Medicine is highlighted and its score has gone up with
   her XP. "Teams, never individuals."
9. **Another desk (1:00).** Switch to Suresh at the insurance desk. Different operations, his own
   XP, and Ask Vaidya now reads the claims board.
10. **One source (0:30).** Knowledge hub and Connected sources. "In the pilot, these connect to
    your systems." Close: "Every draft is checked by a person, every answer has a source, and the
    game rewards checking, not speed."

Tip: finishing all three of a persona's operations completes the team mission (+150 XP) and
unlocks the Full Shift badge, which is a good closing moment if you have two more minutes.

## 7. What is real and what is simulated

| Real in the prototype | Simulated |
|---|---|
| Every screen, flow and interaction | AI output: prepared content, streamed with a short delay |
| The game engine and its rules (unit-tested) | Speech: the scribe and voice charting play prepared transcripts |
| Cross-team links and the audit trail, within one browser | Document scanning, barcode scans and PDF ingestion |
| Citations that open the exact page and quote | Insurer responses (a pre-auth sent at 100 is "approved first time") |
| Light and dark themes, laptop and tablet layouts | All dashboard figures (marked Illustrative) |

Nothing is sent anywhere: there are no network calls, API keys or models in the prototype.

## 8. From prototype to pilot

Screens read data only through four adapters in `lib/adapters`: **knowledge** (documents and
answers), **data** (the hospital database), **crawl** (watched websites) and **ai** (drafts and
checks). In a pilot each mock adapter is replaced by a real service (the plan in the spec is
Claude on AWS Bedrock, with the hospital database read through an MCP server) and the screens stay
as they are. See `docs/spec.md` for the target architecture and `docs/decisions.md` for choices
made during the build.

## 9. Where things live in the code

| What | Where |
|---|---|
| Personas, operations, chapters, database answers | `data/sim.ts` |
| XP rules, levels, missions, badges, league teams | `data/game-rules.ts` |
| Chapter progress (browser key `vaidya:sim`) | `lib/store/sim.ts` |
| XP, missions, badges per persona (`vaidya:game`) | `lib/store/game.ts`, pure rules in `lib/game/engine.ts` |
| The link between the two: a finished chapter pays XP and moves missions | `lib/store/sim-game.ts` |
| The shared frame (top bar, navigation row) | `components/sim/frame.tsx`, `components/sim/chrome.tsx` |
| Persona screens | `app/sim`, `components/sim` |
| One source and Game layer pages | `app/(hub)` |

## 10. What was checked

- `npm test`: 13 unit tests of the game rules pass (streaks, levels, badges, missions, league
  score).
- `npm run typecheck` and `npm run build`: both pass. The build still includes the retired
  workspace pages.
- `npm run test:e2e`: 10 Playwright tests pass against the production build. They play every
  operation of Dr Ananya, Sister Mary, Farhan and Suresh; check that XP, all five missions, the
  level-up and the Full Shift badge follow; Ask Vaidya (document citation, database rows, "not
  found", reporting a wrong answer); the knowledge hub and connected sources; a team challenge;
  the league and My progress; every persona's portal; and the redirects from `/demo` and `/arena`.
- Every main screen was looked at in a 1440-pixel-wide browser in the light theme; a persona's
  day was also looked at in the dark theme and at phone width.

Not yet checked: the chapters of Dr Arjun, Dr Vikram and Dr Meenal played end to end in a browser
(their portals open, and they use the same player as the others); the other screens in the dark theme and at
phone width; Safari; and a full timed run of the demo script.

## Appendix: retired workspace screens

The first version of the prototype had a separate workspace per role, with a sidebar of working
screens. These were removed from the navigation when the app was merged into the persona
experience, but the code is still in `app/(app)` and the pages still open if you type the address
(for example `/pharmacy` or `/insurance`). `/demo` (the old role picker) now redirects to `/sim`
and `/arena` to `/sim/arena`. They are not part of the demo and are not covered by the tests any
more.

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
