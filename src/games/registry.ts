import type { GameModule } from './types'

/**
 * Every minigame, in menu order (by `order`).
 *
 * Games register themselves: any `src/games/<id>/index.ts` with a default
 * export from `defineGame(...)` is picked up here at build time by Vite's
 * `import.meta.glob`. Adding a game never requires editing this file
 * (see .claude/skills/add-minigame, or run `npm run new:game`).
 *
 * The pattern matches one folder level only, so helper folders inside a game
 * (e.g. plates/formats/index.ts) are not mistaken for games.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- each module has its own settings type
type AnyGame = GameModule<any>

const found = import.meta.glob<AnyGame>('./*/index.ts', { eager: true, import: 'default' })

export const games: AnyGame[] = Object.values(found)
  .filter(Boolean) // an index.ts without a default export is skipped (registry.test.ts flags it)
  .sort((a, b) => a.order - b.order)

export function getGame(id: string): GameModule | undefined {
  return games.find((g) => g.id === id)
}
