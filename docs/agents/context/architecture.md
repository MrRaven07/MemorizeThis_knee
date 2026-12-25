# Architecture

How the pieces of MemorizeThis connect. The source of truth is the code, so update this file when the shape changes.

```mermaid
flowchart TD
  subgraph core["src/core (pure TS)"]
    rng[random/rng.ts]
    align[scoring/align.ts]
    stair[difficulty/staircase.ts]
    timing[timing/countdown.ts + useCountdown.ts]
    storage[storage/adapter.ts · persist.ts · backup.ts]
    tracker[session/tracker.ts]
  end

  subgraph stores["src/stores (Pinia)"]
    session[session.ts]
    settings[settings.ts]
    stats[stats.ts]
  end

  subgraph games["src/games"]
    registry[registry.ts]
    types[types.ts · settings.ts]
    ln[long-number/]
  end

  subgraph views["src/views"]
    home[HomeView]
    gv[GameView]
    sv[SettingsView]
  end

  storage --> session & settings & stats
  tracker --> session
  stair --> stats
  session --> stats
  registry --> home & gv
  ln --> registry
  rng & align & timing --> ln
  gv -- "settings prop" --> ln
  ln -- "round-complete" --> gv
  gv -- recordRound --> stats
  gv --> shell[components/GameShell]
  shell -- "beginActivity / endActivity" --> session
  sv --> storage
```

## Flow of one round

1. `registry.ts` collects every `src/games/<id>/index.ts` (its default `defineGame({...})` export) with `import.meta.glob` and sorts the list by `order`. No game is listed by hand. `HomeView` groups `games` from the registry into sections by their `category` (`src/games/categories.ts`), and gets its week strip, records and card counts from the pure helpers in `src/features/home/overview.ts`. Each tile's headline is `module.summarize(stats.roundsFor(id))`.
2. `/play/:gameId` opens `GameView`. The router guard redirects unknown ids home.
3. `GameView` puts the game's async component inside `GameShell`. The shell calls `session.beginActivity(gameId)` on mount and `endActivity()` on unmount.
4. The game snapshots `settings`, runs its phases with `useCountdown`, scores with core helpers, and emits `round-complete`.
5. `GameView` calls `stats.recordRound(gameId, result)`, which also runs `session.noteRound()`.

## Saved data (all keys start with `mt:`)

| Key | Owner | Shape |
|-----|-------|-------|
| `mt:version` | `core/storage/persist.ts` | schema version (string number) |
| `mt:settings` | `stores/settings.ts` | `{ mazeKeys, games: { [gameId]: GameSettings } }` |
| `mt:rounds` | `stores/stats.ts` | `RoundRecord[]` |
| `mt:progress` | `stores/stats.ts` | `{ [gameId]: StaircaseState }` |
| `mt:session-current` | `stores/session.ts` | the open `SessionRecord` (saved continuously) |
| `mt:sessions` | `stores/session.ts` | finished `SessionRecord[]` |
| `mt:decks` | `stores/decks.ts` | flashcard `Deck[]` (cards + per-direction progress keyed by card id) |
| `<key>.corrupt` | `loadJson` | raw text of a value that failed to parse (kept, never deleted) |

**Schema history:** v1 first schema · v2 adds `cards` (flashcard answers) to every `SessionRecord` (questions/011).

**Migration rule:** to change a shape, add `migrations[n]` in `core/storage/persist.ts` and bump `SCHEMA_VERSION`. Transform user data and never delete it. `main.ts` runs migrations before any store loads. If the saved version is newer than the app, the app shows a notice and touches nothing.

**Backup/restore** (`core/storage/backup.ts`): export is a JSON envelope `{ app, exportedAt, version, data }`. Restore is validated first, needs an in-page confirmation, then replaces all `mt:` keys and reloads.

## Shared composables

- `core/timing/useCountdown`: frame-accurate phase timer that pauses on a hidden tab (exposure times).
- `core/timing/useActiveTime`: measures visible time only (round durations, memorization time).
- `core/keyboard/useGameKeys`: game shortcuts on `document` (runs before GameShell's `window` Esc). Ignores inputs, handled events, and Enter/Space on focused buttons.
- `core/audio/tones`: Web Audio pad tones (Sequence). The `AudioContext` is created lazily in `unlock()` from a user gesture; silent when audio is unavailable. Tests mock it.

## Games

Long Number, Number Flash, License Plates (pluggable countries), Maze, Card Match and Deck Memory (playing cards, added at the owner's request) are GameModules in `src/games/`. Every adaptive game has a "Correct in a row to level up" setting (3–5) feeding its staircase (questions/007).

## Major System flashcards

Not a GameModule (no timed rounds). Routes `/major` → `/major/:deckId` → `/major/:deckId/study?mode=smart|shuffle&dir=forward|reverse`. Pure logic in `src/features/major/` (parsers with line-numbered errors, import planning, range selection, overdue-score scheduler, stats); the `decks` store persists every change. `StudyView` counts session time under the id `major`; answers do not count as rounds (`decks.answeredThisSession`).

## Stats and sessions

`/stats` (`StatsView`) aggregates with pure helpers in `src/features/stats/aggregate.ts` (local-day streak, time per game, daily trend: highest level per day for adaptive games, average accuracy per day otherwise). **End session** lives only on Home and opens `/session/:id` (`SessionSummaryView`). Flashcard answers count as `cards`, never as rounds.

## Android later

Vite `base: './'`, hash routing, and persistence only through `StorageAdapter` keep the build portable for Capacitor. The backup download uses a Blob link, which needs a Capacitor fallback (e.g. the Filesystem/Share plugins) when Android work starts.
