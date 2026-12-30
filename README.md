# Vaidya

A gamified, cohort-based AI co-pilot for Indian hospitals, by LiquidMind AI.

This repository is a **high-fidelity UI prototype**. It has no backend: every screen runs on
synthetic data, and every AI response is prepared content streamed like a model. It is not for
clinical use.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

Open the site, choose **Enter demo**, and pick a persona. The reset button (top right) puts
everything back to the starting state.

| Command | What it does |
|---------|--------------|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm test` | Unit tests for the game engine |
| `npm run test:e2e` | Playwright tests of the persona flows (needs a running server; set `BASE_URL` if it is not on port 3000) |
| `npm run typecheck` | TypeScript check |

## What is inside

- **Walkthrough:** [`docs/walkthrough.md`](docs/walkthrough.md): what was built, how to get around
  and the 10-minute demo script.
- **Spec:** [`docs/spec.md`](docs/spec.md): the full product spec this was built from.
- **Decisions:** [`docs/decisions.md`](docs/decisions.md): choices made along the way.

## How the code is laid out

```
app/(marketing)      Landing page
app/sim              Persona picker, each persona's day, chapters, training arena
app/(hub)            One source (ask, knowledge, sources) and Game layer (league, profile)
app/(app)/<cohort>   Retired workspace screens: kept, but not linked from the app
components/sim       The shared frame, portraits, chapter player, Ask Vaidya
components/game      Levels, missions, badges, league, team challenges
components/ai        Citations, document viewer, flag dialog
components/kit       Shared UI pieces (panels, pills, tiles, meters)
data/sim.ts          Personas, operations and chapters
data/game-rules.ts   XP rules, levels, missions, badges, league teams
lib/adapters         The only way screens read data (swap these for real services)
lib/game             Game engine (pure functions, unit-tested)
lib/store            Client state saved in localStorage
```

Screens never import from `/data` for records directly; they call an adapter. In a pilot, the four
adapters (`knowledge`, `data`, `crawl`, `ai`) are replaced by real services and the screens stay
as they are.

## Stack

Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, shadcn/ui, Recharts, Framer Motion,
Zustand, dnd-kit, Playwright.
