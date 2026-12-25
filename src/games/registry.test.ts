import { describe, expect, it } from 'vitest'
import { GAME_CATEGORIES } from './categories'
import { games, getGame } from './registry'

// Every folder directly under src/games/ (found from the files inside it).
// Each one must be a game: an index.ts with `export default defineGame(...)`.
const gameFolders = [
  ...new Set(Object.keys(import.meta.glob('./*/*')).map((path) => path.split('/')[1]!)),
]

describe('registry', () => {
  it('every folder in src/games/ is a registered game (no list to edit)', () => {
    expect(games.map((g) => g.id).sort()).toEqual([...gameFolders].sort())
  })

  it('each game id equals its folder name', () => {
    for (const g of games) expect(gameFolders).toContain(g.id)
  })

  it('lists the games in menu order, with unique order values', () => {
    const orders = games.map((g) => g.order)
    expect(orders).toEqual([...orders].sort((a, b) => a - b))
    expect(new Set(orders).size).toBe(orders.length)
    for (const o of orders) expect(Number.isFinite(o)).toBe(true)
  })

  it('ids are unique and resolvable', () => {
    const ids = games.map((g) => g.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) expect(getGame(id)?.id).toBe(id)
  })

  it('every game belongs to a known home page section and has an icon', () => {
    const known = GAME_CATEGORIES.map((c) => c.id)
    for (const g of games) {
      expect(known).toContain(g.category)
      expect(g.icon).toMatch(/^M/)
    }
  })

  it('every module has defaults that match its fields', () => {
    for (const g of games) {
      for (const f of g.settingsFields) expect(g.defaultSettings).toHaveProperty(f.key)
    }
  })
})
