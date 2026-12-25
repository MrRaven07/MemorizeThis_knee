import { en } from './en'
import { ro } from './ro'
import type { WordSet } from './types'

/** Every implemented language. Add new ones here. */
export const wordSets: WordSet[] = [en, ro]

export function getWordSet(id: string): WordSet {
  return wordSets.find((s) => s.id === id) ?? en
}

export type { WordSet } from './types'
