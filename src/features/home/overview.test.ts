import { describe, expect, it } from 'vitest'
import type { Deck } from '@/features/major/types'
import type { RoundRecord } from '@/games/types'
import { cardsRetained, lastPlayedId, recentAccuracy, weekActivity } from './overview'

const NOW = new Date(2026, 11, 25, 15).getTime()
const DAY = 86_400_000
const round = (gameId: string, at: number, accuracy: number | null = 1): RoundRecord => ({
  id: `${gameId}${at}`,
  gameId,
  at,
  sessionId: null,
  success: true,
  level: 1,
  accuracy,
  durationMs: 1,
  metrics: {},
})

describe('home overview', () => {
  it('weekActivity: seven local days ending today, with rounds per day', () => {
    const week = weekActivity([round('a', NOW), round('a', NOW), round('a', NOW - 2 * DAY)], NOW)
    expect(week.map((d) => d.rounds)).toEqual([0, 0, 0, 0, 1, 0, 2])
    expect(week.at(-1)).toMatchObject({ day: '2026-12-25', today: true })
    expect(week.filter((d) => d.today)).toHaveLength(1)
  })

  it('lastPlayedId: the latest round of a game that still exists', () => {
    const rounds = [round('maze', 1), round('plates', 3), round('gone', 9)]
    expect(lastPlayedId(rounds, ['maze', 'plates'])).toBe('plates')
    expect(lastPlayedId([], ['maze'])).toBeNull()
  })

  it('recentAccuracy: the average over the last 7 days, or null', () => {
    const rounds = [round('a', NOW, 0.5), round('a', NOW, 1), round('a', NOW - 9 * DAY, 0)]
    expect(recentAccuracy([...rounds, round('a', NOW, null)], NOW)).toBe(0.75)
    expect(recentAccuracy([round('a', NOW, null)], NOW)).toBeNull()
  })

  it('cardsRetained: known cards across decks, and the shakiest ones', () => {
    const deck = (id: string, box: 1 | 5, knew: number, missed: number): Deck => ({
      id,
      name: id,
      createdAt: 0,
      cards: [{ id: 'c', input: '00', output: id }],
      progress: { forward: { c: { box, knew, missed, lastAnsweredAt: 1 } }, reverse: {} },
    })
    const r = cardsRetained([deck('good', 5, 9, 0), deck('bad', 1, 1, 3)])
    expect(r).toMatchObject({ known: 1, total: 2 })
    // a card that is never missed is not shaky
    expect(r.shaky.map((s) => s.output)).toEqual(['bad'])
    expect(r.shaky[0]).toMatchObject({ deckId: 'bad', input: '00' })
  })
})
