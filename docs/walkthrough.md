# Vaidya prototype: what we built and how to walk through it

This is the guide to read before you open the site or show it to a hospital. It covers what
Vaidya is, how to get around, the game layer, the demo script, and what is real versus simulated.

## 1. Vaidya in one paragraph

Vaidya is one AI co-pilot for every team in a hospital, built on one source of truth. In the
prototype you **step into a person's day** (a doctor, a pathologist, a radiologist, a nurse, a pharmacist, the insurance desk)
and work through it with the AI beside you. Three rules hold everywhere: **a person signs off
every AI output, every answer shows its source, and the game layer rewards checking, never speed
or volume.**

The prototype is a clickable, high-fidelity mockup. There is no backend. All patients, claims,
documents and figures are synthetic, and the hospital, insurers and TPA are fictional (Sunrise
Multispeciality Hospital, Orbit Health Insurance, Meridian General Insurance, ClearPath TPA).

## 2. Getting around

There is one app with one look. The first version's per-role workspace screens have been removed
from the code.

1. **Landing page (`/`)**: the pitch, the personas, One source, the Game layer and the roadmap.
   "Enter demo" opens the persona picker.
2. **Who are you today? (`/sim`)**: ten illustrated personas, each with their level, XP and
   streak. Doctors: Dr Ananya Rao (General Medicine), Dr Arjun Menon (Cardiology), Dr Vikram
   Shetty (Orthopaedics), Dr Meenal Kulkarni (Emergency), Dr Sameer Qureshi (ICU). Pathology and
   radiology: Dr Kavita Deshpande (Pathologist), Dr Rohit Bhandari (Radiologist). Hospital teams:
   Sister Mary Thomas (Nursing), Farhan Ali (Pharmacy), Suresh Kumar (Insurance desk).
3. **Every screen has the same sidebar on the left:**
   - **Who you are playing** (click to go to their day) with a switch button beside it.
   - **Workspace**: My day, Patient files.
   - **One source**: Ask Vaidya, Knowledge hub, Connected sources.
   - **Game layer**: Training arena, Department league, My progress.
   - **At the bottom**: your level, XP and streak (click for My progress), the light/dark theme
     and **Reset**.
   - On a phone the sidebar opens from the menu button in the top bar.
   - A banner says the product is a prototype on synthetic data.
4. **Reset** puts every persona, chapter and XP total back to the starting state. Use it before
   every demo.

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

## Patient files (`/files`)

A persona adds a patient's papers and asks Vaidya about them. It is a mockup: the four patients,
their documents and the answers are scripted, and nothing is really read.

- **Four patients** across the top (diabetes review, a cough with a chest X-ray report, chest pain
  with an ECG, anaemia before surgery). The file that opens first suits the persona: the
  pathologist gets the anaemia file, the radiologist the X-ray, the cardiologist the ECG.
- **Documents** on the left: lab reports, earlier consultations, scan reports, prescriptions.
  Click one to read it. **Add a document** adds a prepared sample (shown being read and indexed),
  which unlocks a new question. "Choose a file" stores your own file but does not read it.
- **The chat** answers with text and, where it helps, a picture: a trend chart drawn from values
  in two documents, a chest schematic marking the zone a report names, ECG strips for the leads a
  machine flagged, or a blood-smear illustration next to a normal field. Pictures are labelled as
  charts or illustrations and say they are not the patient's film, tracing or slide.
- **Grounded in**: every answer lists its sources by kind. There are five: this patient's
  documents, medical knowledge (the hospital's SOPs and references), crawled web sources,
  clinician feedback (earlier corrections by staff) and similar past cases at the hospital, with
  identities removed. A patient-document source has an **Open** button that shows the page with
  the cited line highlighted.
- **Feedback**: "Looks right" or "Something is wrong" (with a reason, +20 XP). Both are saved as
  clinician feedback.
- A question the file cannot answer gets "I could not find this", with no sources.
- Similar-case answers always end by saying they describe what was done, not what should be done.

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
2. **Who are you today? (0:30).** Ten people, each with their own level and streak. Enter as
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
| Personas, operations, chapters, database answers | `data/sim.ts`, `data/sim-more.ts` (ICU, pathology, radiology) |
| Patient files: patients, documents, scripted answers and their sources | `data/casefiles.ts`, `components/files` |
| XP rules, levels, missions, badges, league teams | `data/game-rules.ts` |
| Chapter progress (browser key `vaidya:sim`) | `lib/store/sim.ts` |
| XP, missions, badges per persona (`vaidya:game`) | `lib/store/game.ts`, pure rules in `lib/game/engine.ts` |
| The link between the two: a finished chapter pays XP and moves missions | `lib/store/sim-game.ts` |
| The shared frame (sidebar, phone menu) | `components/sim/frame.tsx`, `components/sim/chrome.tsx` |
| Persona screens | `app/sim`, `components/sim` |
| One source and Game layer pages | `app/(hub)` |

## 10. What was checked

- `npm test`: 13 unit tests of the game rules pass (streaks, levels, badges, missions, league
  score).
- `npm run typecheck` and `npm run build`: both pass. The build has 13 routes; the old workspace
  routes are gone.
- `npm run test:e2e`: 14 Playwright tests pass against the production build. They play every
  operation of Dr Ananya, Sister Mary, Farhan, Suresh, Dr Sameer, Dr Kavita and Dr Rohit; check
  that XP, all five missions, the level-up and the Full Shift badge follow; Ask Vaidya (document
  citation, database rows, "not found", reporting a wrong answer); Patient files (an illustrated
  answer, opening the cited line, feedback, adding a document, a refused question, a chart
  answer); the knowledge hub and connected sources; a team challenge; the league and My progress;
  every persona's portal; and the redirects from `/demo` and `/arena`.
- The persona picker, a persona's day, a chapter, Patient files, Ask Vaidya and My progress were
  looked at in a 1440-pixel-wide browser in the light theme; Patient files also in the dark theme
  and at phone width, with the phone menu open.

Not yet checked: the chapters of Dr Arjun, Dr Vikram and Dr Meenal played end to end in a browser
(their portals open, and they use the same player as the others); the other screens in the dark
theme and at phone width; Safari; and a full timed run of the demo script.
