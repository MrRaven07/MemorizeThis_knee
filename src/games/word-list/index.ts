import { defineGame } from '@/games/types'
import { WORD_LIST_DEFAULTS, WORD_LIST_FIELDS, WORD_LIST_ID, summarizeWordList } from './logic'

/**
 * Registers the game. Nothing else to edit: src/games/registry.ts finds this
 * file by itself. `order` is the position in the home menu (lowest first).
 */
export default defineGame({
  id: WORD_LIST_ID,
  order: 130,
  category: 'words',
  icon: 'M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1',
  name: 'Word List',
  tagline: 'Study a list of words, then write it back in order.',
  trains: 'Turning words into images and placing them along a palace route',
  defaultSettings: WORD_LIST_DEFAULTS,
  settingsFields: WORD_LIST_FIELDS,
  component: () => import('./WordListGame.vue'),
  summarize: summarizeWordList,
})
