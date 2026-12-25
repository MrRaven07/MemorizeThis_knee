import { describe, expect, it } from 'vitest'
import { createRng } from '@/core/random/rng'
import { sanitizeSettings } from '@/games/settings'
import type { RoundRecord } from '@/games/types'
import {
  WL_LEVELS,
  WORD_LIST_DEFAULTS,
  WORD_LIST_FIELDS,
  drawWords,
  foldWord,
  scoreWords,
  summarizeWordList,
  wlLevelWords,
  wlOutcome,
} from './logic'
import { getWordSet, wordSets } from './words'

const record = (over: Partial<RoundRecord>): RoundRecord => ({
  id: 'x',
  gameId: 'word-list',
  at: 0,
  sessionId: null,
  success: true,
  level: 1,
  accuracy: 1,
  durationMs: 1000,
  metrics: { words: 5, correct: 5, viewMs: 1000 },
  ...over,
})

describe('word sets', () => {
  it.each(wordSets.map((s) => [s.id, s] as const))(
    '%s: enough single words, none equal after folding',
    (_id, set) => {
      expect(set.words.length).toBeGreaterThanOrEqual(150)
      const folded = set.words.map(foldWord)
      expect(folded.filter((w, i) => folded.indexOf(w) !== i)).toEqual([])
      for (const w of set.words) {
        expect(w).toMatch(/^\p{Ll}+$/u)
        expect(w).toBe(w.normalize('NFC'))
        expect(w).not.toMatch(/[şţ]/) // Romanian uses comma-below ș ț
      }
    },
  )

  it('falls back to the first set for an unknown id', () => {
    expect(getWordSet('nope')).toBe(wordSets[0])
    expect(getWordSet('ro').id).toBe('ro')
  })
})

describe('word-list logic', () => {
  it('defaults survive sanitizing', () => {
    expect(sanitizeSettings(WORD_LIST_DEFAULTS, WORD_LIST_DEFAULTS, WORD_LIST_FIELDS)).toEqual(
      WORD_LIST_DEFAULTS,
    )
  })

  it('levels grow from 5 to 50 words and clamp', () => {
    expect(wlLevelWords(1)).toBe(5)
    expect(wlLevelWords(WL_LEVELS.length)).toBe(50)
    expect(wlLevelWords(0)).toBe(5)
    expect(wlLevelWords(99)).toBe(50)
    expect([...WL_LEVELS].sort((a, b) => a - b)).toEqual(WL_LEVELS)
  })

  it('draws distinct words, the same ones for the same seed', () => {
    const set = getWordSet('en')
    const words = drawWords(createRng(1), set, 50)
    expect(new Set(words).size).toBe(50)
    expect(words.every((w) => set.words.includes(w))).toBe(true)
    expect(drawWords(createRng(1), set, 50)).toEqual(words)
    expect(drawWords(createRng(2), set, 50)).not.toEqual(words)
  })

  it('foldWord ignores case, outer spaces and diacritics, not typos', () => {
    expect(foldWord('  Căruță ')).toBe('caruta')
    expect(foldWord('CĂRUŢĂ')).toBe('caruta') // cedilla form
    expect(foldWord('carut')).not.toBe(foldWord('căruță'))
  })

  it('scores a perfect list', () => {
    expect(scoreWords(['key', 'boat'], ['Key', ' boat '])).toMatchObject({
      correct: 2,
      accuracy: 1,
      exact: true,
    })
  })

  it('a skipped word costs one word, with or without an empty field', () => {
    const words = ['key', 'boat', 'lamp', 'tree']
    for (const answers of [
      ['key', '', 'lamp', 'tree'],
      ['key', 'lamp', 'tree', ''],
    ]) {
      const s = scoreWords(words, answers)
      expect(s).toMatchObject({ correct: 3, accuracy: 0.75, exact: false })
      expect(s.ops[1]).toEqual({ kind: 'missing', expected: 'boat' })
    }
  })

  it('a wrong word is reported on the line where it was written', () => {
    const s = scoreWords(['key', 'boat', 'lamp', 'tree'], ['key', 'zzz', '', 'tree'])
    expect(s.ops).toEqual([
      { kind: 'match', item: 'key' },
      { kind: 'substitute', expected: 'boat', actual: 'zzz' },
      { kind: 'missing', expected: 'lamp' },
      { kind: 'match', item: 'tree' },
    ])
    expect(s).toMatchObject({ correct: 2, accuracy: 0.5, exact: false })
  })

  it('wrong words are substitutions and an empty recall scores 0', () => {
    expect(scoreWords(['key', 'boat'], ['key', 'ship']).ops[1]).toEqual({
      kind: 'substitute',
      expected: 'boat',
      actual: 'ship',
    })
    expect(scoreWords(['key', 'boat'], ['', '  '])).toMatchObject({ correct: 0, accuracy: 0 })
  })

  it('has three outcome zones', () => {
    expect(wlOutcome(0.9)).toBe('pass')
    expect(wlOutcome(0.89)).toBe('stay')
    expect(wlOutcome(0.5)).toBe('stay')
    expect(wlOutcome(0.49)).toBe('drop')
  })

  it('summarizes', () => {
    expect(summarizeWordList([])).toEqual({ headline: 'not played', stats: [] })
    expect(summarizeWordList([record({ success: false, accuracy: 0.2 })]).headline).toBe(
      'no list passed yet',
    )
    const s = summarizeWordList([
      record({}),
      record({ accuracy: 0.9, metrics: { words: 10, correct: 9, viewMs: 1 } }),
      record({ success: false, accuracy: 0.5, metrics: { words: 12, correct: 6, viewMs: 1 } }),
    ])
    expect(s.headline).toBe('best 10 words')
    expect(s.stats).toContainEqual({ label: 'Longest perfect list', value: '5 words' })
    expect(s.stats).toContainEqual({ label: 'Accuracy (last 10)', value: '80%' })
  })
})
