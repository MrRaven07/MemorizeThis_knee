/**
 * A language's words for the Word List game: concrete, picturable, single-word
 * nouns in lowercase. No two may be equal once case and diacritics are ignored
 * (logic.test.ts checks every registered set).
 */
export interface WordSet {
  id: string
  name: string
  words: readonly string[]
}

/** Splits a block of words separated by spaces or line breaks. */
export const wordsOf = (block: string): readonly string[] => block.trim().split(/\s+/)
