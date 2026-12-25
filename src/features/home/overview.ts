import { deckStats } from '@/features/major/stats'
import type { Deck } from '@/features/major/types'
import { localDay } from '@/features/stats/aggregate'
import type { RoundRecord } from '@/games/types'

/** Pure helpers for the home page. */

const WEEK = 7

/** The last seven local days, oldest first. Noon avoids DST trouble when stepping days. */
function lastDays(now: number): Date[] {
  return Array.from({ length: WEEK }, (_, i) => {
    const d = new Date(now)
    d.setHours(12, 0, 0, 0)
    d.setDate(d.getDate() - (WEEK - 1 - i))
    return d
  })
}

export interface DayActivity {
  /** YYYY-MM-DD */
  day: string
  /** one letter, e.g. "M" */
  letter: string
  rounds: number
  today: boolean
}

export function weekActivity(rounds: readonly RoundRecord[], now: number): DayActivity[] {
  const count = new Map<string, number>()
  for (const r of rounds) count.set(localDay(r.at), (count.get(localDay(r.at)) ?? 0) + 1)
  return lastDays(now).map((d, i) => {
    const day = localDay(d.getTime())
    return {
      day,
      letter: d.toLocaleDateString('en', { weekday: 'narrow' }),
      rounds: count.get(day) ?? 0,
      today: i === WEEK - 1,
    }
  })
}

/** The most recently played game among `ids`, or null. */
export function lastPlayedId(
  rounds: readonly RoundRecord[],
  ids: readonly string[],
): string | null {
  let last: RoundRecord | null = null
  for (const r of rounds) if (ids.includes(r.gameId) && (!last || r.at >= last.at)) last = r
  return last?.gameId ?? null
}

/** Average accuracy (0..1) of the last seven days' rounds; null when there are none. */
export function recentAccuracy(rounds: readonly RoundRecord[], now: number): number | null {
  const days = new Set(lastDays(now).map((d) => localDay(d.getTime())))
  const values = rounds
    .filter((r) => days.has(localDay(r.at)))
    .flatMap((r) => (typeof r.accuracy === 'number' ? [r.accuracy] : []))
  return values.length === 0 ? null : values.reduce((a, b) => a + b, 0) / values.length
}

export interface ShakyCard {
  deckId: string
  input: string
  output: string
  rate: number
}

/** Cards known well over all decks, and the few missed most often (at least 3 answers). */
export function cardsRetained(decks: readonly Deck[]): {
  known: number
  total: number
  shaky: ShakyCard[]
} {
  const stats = decks.map((d) => ({ deckId: d.id, ...deckStats(d, 'forward') }))
  return {
    known: stats.reduce((a, s) => a + s.knownWell, 0),
    total: stats.reduce((a, s) => a + s.total, 0),
    shaky: stats
      .flatMap((s) =>
        s.weakest.map(({ card, rate }) => ({
          deckId: s.deckId,
          input: card.input,
          output: card.output,
          rate,
        })),
      )
      .filter((c) => c.rate < 1)
      .sort((a, b) => a.rate - b.rate)
      .slice(0, 4),
  }
}
