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

Open the site, choose **Try the demo**, and pick a role. "Reset demo" in the role menu (top right)
puts everything back to the starting state.

| Command | What it does |
|---------|--------------|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm test` | Unit tests for the game engine |
| `npm run test:e2e` | Playwright smoke test of the demo script (needs the dev server) |
| `npm run typecheck` | TypeScript check |

## What is inside

- **Walkthrough:** [`docs/walkthrough.md`](docs/walkthrough.md): what was built, a tour of every
  workspace and the 10-minute demo script.
- **Spec:** [`docs/spec.md`](docs/spec.md): the full product spec this was built from.
- **Decisions:** [`docs/decisions.md`](docs/decisions.md): choices made along the way.

## How the code is laid out

```
app/(marketing)      Landing page
app/demo             Role picker
app/(app)/<cohort>   One folder per workspace (doctor, nurse, insurance, ...)
components/kit       Shared UI pieces (panels, pills, tiles, meters)
components/ai        AI draft card, Ask Vaidya, citations, scribe, history
components/game      Levels, missions, badges, league
components/shell     App shell: sidebar, search, role switcher, toasts
data/                All mock data, game rules and prepared AI content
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
