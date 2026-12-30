# Decisions made while building the prototype

Short notes on choices that are not obvious from the spec, and why.

| # | Decision | Why |
|---|----------|-----|
| 1 | **Webpack for `dev` and `build`, not Turbopack.** | Turbopack could not resolve `next/font/google` in the build environment (every page returned 500). Webpack works with the same code. |
| 2 | **No backend.** All data is in `/data`; screens read it only through adapters in `lib/adapters`. | The spec asks for a high-fidelity mockup. The adapter interfaces are the seam where the pilot's Knowledge, Data, Crawl and AI services plug in. |
| 3 | **One shared store for demo writes** (`lib/store/demo.ts`, saved in `localStorage`). | Cross-team hand-offs must work in the demo: a signed discharge summary shows on the case worker board and the insurance claim; a cleaned bed shows in Flow Master. "Reset demo" in the role menu clears it. |
| 4 | **Simulated latency only on AI calls** (drafts, checks, extraction). Lists load at once. | Keeps the demo fast while the AI still feels like a model call. |
| 5 | **14 cohorts, not 8.** The 8 core cohorts plus ICU/CCU, Diagnostics, Dietician, Support, Operations and Stores. | The FRD lists these as extended workspaces (BR-17). Each has its own persona in the role picker. |
| 6 | **Specialties are views of the Doctors workspace** (`/doctor?specialty=…`), each with its own persona. | Matches SPEC-01 to SPEC-08: same workspace, different lists, widgets and suggested questions. |
| 7 | **Game rules live in one file** (`data/game-rules.ts`); the engine is pure functions (`lib/game/engine.ts`) with unit tests. | The 10-second rule, edit > approve and flag > approve are the heart of the design, so they are tested (`npm test`). |
| 8 | **Node's built-in test runner** for unit tests; Playwright for the demo-script smoke test. | No library added beyond the listed stack. |
| 9 | **Seeded personas are "already active today".** | Stops a surprise streak bonus from firing in the middle of a demo. |
| 10 | **Demo-critical seeds.** Dr Ananya is one approval short of a daily mission and Level 3; Suresh is one clean pre-auth short of the Clean Claim badge. | The 10-minute demo script needs a level-up and a badge to land on cue. |
| 11 | **Audit events carry a short chained hash.** | Shows the tamper-evidence idea for FR-07 without real cryptography. It is a demo, not a security control. |
| 12 | **Charts use a colour-blind-safe palette**, and every chart has direct labels or a table view. | Accessibility (NFR): identity is never colour alone. |
| 13 | **Only fictional names**: Sunrise Multispeciality Hospital, Orbit Health Insurance, Meridian General Insurance, ClearPath TPA. All patients are synthetic. | Spec rule: no real hospital, insurer, TPA or patient data. |
| 14 | **Figures on dashboards are marked "Illustrative".** | They are invented for the demo and must not be read as results. |
| 15 | **Sending a pre-auth at readiness 100 simulates a first-pass approval.** | Lets the Clean Claim badge be shown without waiting for an insurer. |
| 16 | **Leadership earns no XP.** | The game is for teams using AI in daily work; leadership sees adoption, value and the league. |
| 17 | **Apostrophe-escaping lint rule is off.** | UI copy reads better as written; the rule adds no safety. |
| 18 | **Fonts come from Google Fonts at build time** (`next/font`). | If a build fails with a `next/font` error, it is a network hiccup: run the build again. |
| 19 | **One app: the persona experience is the product; the workspace screens are retired.** `/sim` is the entry point, One source and the Game layer share its frame (`app/(hub)`), and `/demo` and `/arena` redirect. The old workspace pages stay in `app/(app)` but nothing links to them. | Feedback on the first version: the persona view and its clean look were the strongest part, together with the game layer and One source. The operational screens added weight without adding to the story. |
| 20 | **One game.** Chapters, practice rounds and team challenges all pay into the per-persona XP in `lib/store/game.ts` through `lib/store/sim-game.ts`. Each chapter pays once. | The simulation had its own separate XP total, so missions, badges and the league could not react to it. |
| 21 | **The five playable teams share one set of missions** (chapters, cited answers, planted error, best decisions, every operation). | They are all earned the same way now, and a learner who switches persona does not have to relearn the rules. |
| 22 | **Dr Ananya starts 40 XP short of Level 3, with one cited answer already counted.** | The first minutes of the demo then land a mission and a level-up on cue (replaces decision 10). |
| 23 | **Ten badges are shown, not nineteen.** The others belong to the retired workspace screens and cannot be earned. | A badge cabinet full of badges nobody can earn reads as broken. |
