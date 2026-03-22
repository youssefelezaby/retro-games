# AGENTS.md

## Purpose
This file guides coding agents working in this repo. Keep changes focused, gameplay-safe, and easy to review.

## Project Snapshot
- App type: browser-based retro arcade built with React + TypeScript + Vite.
- Main flow: `/` (home) -> `/hub` -> `/game/:id/menu` -> `/game/:id/play`.
- Current games: `snake`, `pong`, `breakout`, `space-invaders`, `tetris`.

## Quick Start
- Install: `npm install`
- Dev server: `npm run dev`
- Lint: `npm run lint`
- Production build: `npm run build`
- Preview build: `npm run preview`

## Repo Map
- `src/App.tsx`: route wiring, transition shell, top-level providers.
- `src/pages/*`: page-level UI (`HomePage`, `HubPage`, `GameMenuPage`, `GamePlayPage`).
- `src/games/*`: game implementations and gameplay loops.
- `src/games/types.ts`: shared runtime contract for game components.
- `src/data/games.ts`: game metadata and theme tokens.
- `src/state/ArcadeStore.tsx`: app state, transitions, settings, leaderboards.
- `src/lib/storage.ts`: localStorage read/write helpers (settings + scores).
- `src/lib/audio.ts`: lightweight synth SFX and per-game background melody.
- `src/styles/app.css`: global styles and component class styling.
- `dist/`: generated build output (do not edit manually).

## Core Contracts
- Every game component should implement `ArcadeGameProps`:
  - `onTelemetry(state)` for live HUD updates.
  - `onFinish({ mode, score })` exactly once when run ends (`gameover` or `clear`).
  - `audioEnabled` gate for sound behavior.
- Use `GameId` from `src/types/arcade.ts` for all game-id-typed logic.
- Persist settings/scores through `ArcadeStore` actions; keep direct localStorage access inside `src/lib/storage.ts`.

## Editing Rules
- Keep TypeScript strictness intact (`strict`, `noUnusedLocals`, `noUnusedParameters` are enabled).
- Prefer small, localized changes; avoid broad refactors unless requested.
- Do not edit generated or dependency files:
  - `dist/**`
  - `node_modules/**`
- Preserve existing design language (arcade visual theme, typography, motion style).
- When adding side effects (timers, listeners, intervals), always add cleanup in `useEffect` returns.
- For canvas gameplay updates, avoid unnecessary React re-renders; use refs where state does not need to trigger UI updates.

## Adding A New Game
1. Add new id to `GAME_IDS` in `src/types/arcade.ts`.
2. Add metadata/theme entry in `src/data/games.ts`.
3. Create component in `src/games/<NewGame>.tsx` implementing `ArcadeGameProps`.
4. Register component mapping in `src/pages/GamePlayPage.tsx`.
5. Ensure keyboard and touch controls are both covered (see `TouchControls` pattern).
6. Emit telemetry (mode/score/lives/level) and call `onFinish` exactly once.
7. Validate audio behavior respects `audioEnabled`.

## Verification Checklist
Before handing off:
- Run `npm run lint`.
- Run `npm run build`.
- Smoke test in `npm run dev`:
  - Route flow from home -> hub -> menu -> play.
  - Restart, pause/resume, and back navigation in gameplay page.
  - Score submission and leaderboard persistence after refresh.
  - Audio toggle behavior.

## Non-Goals
- Do not introduce backend/server assumptions.
- Do not add heavy framework dependencies without explicit request.
- Do not rewrite all game logic when only one game/page is in scope.
