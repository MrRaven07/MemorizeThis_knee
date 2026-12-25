import type { StaircaseConfig } from '@/core/difficulty/staircase'
import type { Rng } from '@/core/random/rng'
import { alignSequences, type SeqOp, type SeqResult } from '@/core/scoring/align'
import type { GameSettings, GameSummary, RoundRecord, SettingField } from '@/games/types'
import { wordSets, type WordSet } from './words'

/**
 * Word List: study a numbered list of words, then write it back in order.
 * The classic memory-palace exercise, one image per place. Rules in question 031.
 */
export const WORD_LIST_ID = 'word-list'

export interface WordListSettings extends GameSettings {
  language: string
  secondsPerWord: number
  upAfter: number
}

export const WORD_LIST_DEFAULTS: WordListSettings = {
  language: 'en',
  secondsPerWord: 5,
  upAfter: 3,
}

export const WORD_LIST_FIELDS: SettingField[] = [
  {
    key: 'language',
    label: 'Words in',
    type: 'select',
    options: wordSets.map((s) => ({ value: s.id, label: s.name })),
  },
  {
    key: 'secondsPerWord',
    label: 'Study time per word',
    type: 'number',
    min: 1,
    max: 15,
    unit: 's',
  },
  { key: 'upAfter', label: 'Passed rounds in a row to level up', type: 'number', min: 3, max: 5 },
]

/** Words per round. Index 0 = level 1. */
export const WL_LEVELS: readonly number[] = [5, 6, 7, 8, 10, 12, 15, 18, 21, 25, 30, 35, 40, 45, 50]
export const PASS_ACCURACY = 0.9
export const DROP_ACCURACY = 0.5

export function wlStaircase(s: WordListSettings): StaircaseConfig {
  return {
    start: 1,
    min: 1,
    max: WL_LEVELS.length,
    upAfter: s.upAfter,
    upStep: 1,
    downAfter: 1,
    downStep: 1,
  }
}

export function wlLevelWords(level: number): number {
  const i = Math.min(WL_LEVELS.length, Math.max(1, Math.round(level))) - 1
  return WL_LEVELS[i]!
}

/** `count` distinct words in random order. */
export function drawWords(rng: Rng, set: WordSet, count: number): string[] {
  return rng.shuffle(set.words).slice(0, count)
}

/** Comparison key: ignores case, diacritics and outer spaces, but not typos. */
export function foldWord(s: string): string {
  return s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
}

const sameWord = (x: string, y: string) => foldWord(x) === foldWord(y)

/** Field by field: answer 3 is compared with word 3. */
function scoreByField(words: readonly string[], answers: readonly string[]): SeqResult<string> {
  const ops = words.map((expected, i): SeqOp<string> => {
    const actual = (answers[i] ?? '').trim()
    if (actual === '') return { kind: 'missing', expected }
    if (sameWord(expected, actual)) return { kind: 'match', item: expected }
    return { kind: 'substitute', expected, actual }
  })
  const correct = ops.filter((o) => o.kind === 'match').length
  return {
    ops,
    correct,
    expectedLength: words.length,
    accuracy: words.length === 0 ? 1 : correct / words.length,
    exact: correct === words.length,
  }
}

/**
 * Compares the recalled list with the real one, in order. A skipped word costs
 * one word whether or not the player left its field empty: the answers are also
 * aligned without the empty fields, and the better score counts. On a tie the
 * field-by-field result wins, so mistakes show on the line they were written.
 */
export function scoreWords(
  words: readonly string[],
  answers: readonly string[],
): SeqResult<string> {
  const given = answers.map((a) => a.trim()).filter((a) => a !== '')
  const byField = scoreByField(words, answers)
  const aligned = alignSequences(words, given, sameWord)
  return aligned.accuracy > byField.accuracy ? aligned : byField
}

export function wlOutcome(accuracy: number): 'pass' | 'stay' | 'drop' {
  if (accuracy >= PASS_ACCURACY) return 'pass'
  if (accuracy < DROP_ACCURACY) return 'drop'
  return 'stay'
}

export function summarizeWordList(rounds: RoundRecord[]): GameSummary {
  if (rounds.length === 0) return { headline: 'not played', stats: [] }
  const longest = (rs: RoundRecord[]) =>
    rs.length > 0 ? Math.max(...rs.map((r) => r.metrics.words ?? 0)) : null
  const show = (n: number | null) => (n === null ? '—' : `${n} words`)
  const best = longest(rounds.filter((r) => r.success))
  const perfect = longest(rounds.filter((r) => r.accuracy === 1))
  const last10 = rounds.slice(-10)
  const acc = last10.reduce((a, r) => a + (r.accuracy ?? 0), 0) / last10.length
  const last20 = rounds.slice(-20)
  const pct = Math.round((last20.filter((r) => r.success).length / last20.length) * 100)
  return {
    headline: best === null ? 'no list passed yet' : `best ${best} words`,
    stats: [
      { label: 'Rounds', value: String(rounds.length) },
      { label: 'Longest passed list', value: show(best) },
      { label: 'Longest perfect list', value: show(perfect) },
      { label: 'Accuracy (last 10)', value: `${Math.round(acc * 100)}%` },
      { label: 'Success (last 20)', value: `${pct}%` },
    ],
  }
}
