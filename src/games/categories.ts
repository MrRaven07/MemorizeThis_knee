/**
 * The sections of the home page's Games area, in order. Every game names its
 * section with `category` in its index.ts; an empty section is not shown.
 */
export const GAME_CATEGORIES = [
  { id: 'numbers', label: 'Numbers and codes' },
  { id: 'words', label: 'Words and people' },
  { id: 'places', label: 'Places and patterns' },
  { id: 'sequences', label: 'Sequences and focus' },
] as const

export type GameCategory = (typeof GAME_CATEGORIES)[number]['id']
