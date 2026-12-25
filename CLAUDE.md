# MemorizeThis — notes for Claude

A **memory gym**: minigames that train memory palace / art of memory techniques (method of loci, chunking, the Major System). The memory palace lives only in the player's head. The app supplies material to memorize and checks recall precisely and fairly. The owner built it for themselves, but anyone can clone it and play. The owner is **learning Vue**, so write clear, idiomatic Vue 3 rather than clever code.

- Approved design: `docs/agents/specs/2026-11-10-vue-rewrite-design.md`
- Future modules: `docs/agents/backlog.md`. Plans: `docs/agents/plans/`. Questions and answers: `docs/agents/questions/`.
- Context: `docs/agents/context/architecture.md` (how pieces connect, saved data keys), `docs/agents/context/memory-theory.md` (the theory each game trains). Decisions: `docs/agents/decisions/log.md`.
- Adding a game: `npm run new:game -- <id> "<Name>"` scaffolds a working, already-registered game; then follow the `add-minigame` skill (`.claude/skills/add-minigame/SKILL.md`). Worked example: `src/games/long-number/`.
- Adding a name country (Names & Faces): follow the `add-name-country` skill (`.claude/skills/add-name-country/SKILL.md`); worked example `src/games/names-faces/names/ro.ts`.
- Adding a phone number country: follow the `add-phone-country` skill (`.claude/skills/add-phone-country/SKILL.md`); worked example `src/games/phone-numbers/formats/ro.ts`.
- Adding a license plate country: follow the `add-plate-country` skill (`.claude/skills/add-plate-country/SKILL.md`); worked example `src/games/plates/formats/ro.ts`.

## Commands

```bash
npm install
npm run dev              # dev server
npx vitest run           # all tests once (npm run test:unit = watch mode)
npm run type-check       # vue-tsc, strict
npm run lint             # oxlint + eslint (auto-fix)
npm run build            # type-check + production build to dist/
npm run new:game -- <id> "<Name>"   # scaffold a new game (scripts/new-game.mjs)
```

Building and running everything (web, Android debug/release, signing, troubleshooting): `docs/BUILD.md`.

A task is done only when `npx vitest run && npm run type-check && npm run lint && npm run build` is all green.

## Layout

```
src/
  core/        pure TS, no Vue (except composables: timing/useCountdown, timing/useActiveTime, keyboard/useGameKeys)
    random/      createRng(seed?) — ALL randomness goes through it
    scoring/     alignStrings(expected, actual) — fair per-character diff
    difficulty/  staircase: initStaircase / stepStaircase / clampStaircase
    timing/      createCountdown (pure), useCountdown (frame-accurate, pauses on hidden tab)
    storage/     StorageAdapter, appStorage, loadJson/saveJson, runMigrations, backup
    session/     createTracker, isExpired, SessionRecord
    format.ts    formatDuration
  games/
    types.ts     GameModule contract, RoundResult, SettingField
    registry.ts  finds every <id>/index.ts automatically (import.meta.glob), sorted by `order`; never edit it to add a game
    settings.ts  sanitizeSettings
    <id>/        one folder per game: logic.ts (+ logic.test.ts), <Name>Game.vue, index.ts (`export default defineGame({...})`)
  features/
    major/     Major System flashcards (not a GameModule): parse, export, deck ops, selection, scheduler, stats, panels
  stores/      Pinia: session, settings, stats, decks
  components/  GameShell, TimerBar, RecallInput, ResultDiff, SettingsForm, SessionClock
  views/       HomeView, GameView (hosts any game), SettingsView
  styles/      tokens.css (design tokens), base.css
```

## Rules

- **TypeScript strict. English UI. UTF-8 everywhere.** Compare user strings after `normalize('NFC')`, and split them by code point (`Array.from`), never by UTF-16 index.
- **Games never touch storage.** They emit `round-complete`. GameView records the round through the stats store. Persistence goes only through `src/core/storage`, because on Android (Capacitor, later) the adapter gets swapped.
- **All randomness through `createRng`.** Game components accept an optional `rng` prop so tests can pass a seed.
- **Timing:** use `useCountdown`, never `setInterval`/`setTimeout`, for game phases. It pauses while the tab is hidden and cancels on unmount.
- **Game logic is pure and tested first** (TDD: write the test, watch it fail, then implement).
- **Settings:** games copy `settings` when a round starts, and changes apply from the next round. Every setting is described by a `SettingField`, and values are always passed through `sanitizeSettings` (never NaN).
- **Keyboard:** games handle keys with `useGameKeys(handler)` (`src/core/keyboard/useGameKeys.ts`). It listens on `document`, so it runs before `GameShell`'s `window` listener, and it ignores keys typed in inputs and selects (the settings drawer, `RecallInput`). A game that uses **Esc** in a phase calls `e.preventDefault()`, and the shell then doesn't quit. Never add raw `window` keydown listeners in games.
- **Saved data:** keys start with `mt:`. To change a saved shape, add a migration in `core/storage/persist.ts` and bump `SCHEMA_VERSION`. Never delete user data.
- **Theme:** dark only, "Dark focus". Use the CSS variables from `styles/tokens.css` and never hard-coded colors. Mobile-first: check layouts at 400 px width. Everything is playable by keyboard and by touch.
- Vite `base: './'` and hash routing keep the build portable (Capacitor later).

## Git workflow

- Never commit to `main`. Use one branch per milestone (`feat/<thing>`). Push to `origin` when the milestone is green. The owner merges.
- Commit messages end with the `Co-Authored-By` trailer given by the harness.

## Working with the owner

- Questions during a build go to the **manager agent** first and are logged as files in `docs/agents/questions/` (format in its README). Only escalated questions go to the owner.
- Do **not** write `docs/<module>/` explanations. The owner has a separate agent do that after each module ships.
- License: GPL-3.0.
