import type { Rng } from '@/core/random/rng'
import { randomDigits } from '@/core/random/rng'
import { alignStrings, type AlignResult } from '@/core/scoring/align'
import type { GameSettings, GameSummary, RoundRecord, SettingField } from '@/games/types'

/**
 * __NAME__: TODO — one paragraph on what the player memorizes and which memory
 * skill it trains (see docs/agents/context/memory-theory.md).
 *
 * This file is pure TypeScript: no Vue, no storage, no Math.random (use `rng`).
 * The starter below is a tiny "memorize digits, type them back" game — replace
 * it with your own. Worked example: src/games/long-number/logic.ts
 */
export const __CONST___ID = '__ID__'

export interface __PASCAL__Settings extends GameSettings {
  digits: number
  memorizeSeconds: number
}

export const __CONST___DEFAULTS: __PASCAL__Settings = {
  digits: 6,
  memorizeSeconds: 5,
}

/** One field per setting: GameView builds the settings drawer from these. */
export const __CONST___FIELDS: SettingField[] = [
  { key: 'digits', label: 'Digits', type: 'number', min: 1, max: 40 },
  {
    key: 'memorizeSeconds',
    label: 'Time to memorize',
    type: 'number',
    min: 1,
    max: 600,
    unit: 's',
  },
]

export function generate__PASCAL__(rng: Rng, s: __PASCAL__Settings): string {
  return randomDigits(rng, s.digits)
}

export function score__PASCAL__(expected: string, input: string): AlignResult {
  return alignStrings(expected, input.replace(/\s+/gu, ''))
}

/** Shown on the home tile (`headline`) and on the Stats page (`stats`). */
export function summarize__PASCAL__(rounds: RoundRecord[]): GameSummary {
  if (rounds.length === 0) return { headline: 'not played', stats: [] }
  const perfect = rounds.filter((r) => r.success).length
  return {
    headline: `${perfect} perfect of ${rounds.length}`,
    stats: [
      { label: 'Rounds', value: String(rounds.length) },
      { label: 'Perfect rounds', value: String(perfect) },
    ],
  }
}
