import { defineGame } from '@/games/types'
import {
  DECK_MEMORY_DEFAULTS,
  DECK_MEMORY_FIELDS,
  DECK_MEMORY_ID,
  summarizeDeckMemory,
} from './logic'

export default defineGame({
  id: DECK_MEMORY_ID,
  order: 60,
  category: 'sequences',
  icon: 'M12 3c3 4 7 6 7 10a3.5 3.5 0 0 1-6 2.5L14 20h-4l1-4.5A3.5 3.5 0 0 1 5 13c0-4 4-6 7-10z',
  name: 'Deck Memory',
  tagline: 'Memorize the order of shuffled playing cards, then rebuild it.',
  trains: 'Memorizing card sequences — the memory-sport classic (PAO + memory palace)',
  defaultSettings: DECK_MEMORY_DEFAULTS,
  settingsFields: DECK_MEMORY_FIELDS,
  component: () => import('./DeckMemoryGame.vue'),
  summarize: summarizeDeckMemory,
})
