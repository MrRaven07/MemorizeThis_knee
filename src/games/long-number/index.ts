import { defineGame } from '@/games/types'
import { LONG_NUMBER_DEFAULTS, LONG_NUMBER_FIELDS, summarizeLongNumber } from './logic'

export default defineGame({
  id: 'long-number',
  order: 10,
  category: 'numbers',
  icon: 'M5 9h15M4 15h15M10 4 8 20M16 4l-2 16',
  name: 'Long Number',
  tagline: 'Memorize one long number, then type it back.',
  trains: 'Chunking and memory-palace placement of long digit strings',
  defaultSettings: LONG_NUMBER_DEFAULTS,
  settingsFields: LONG_NUMBER_FIELDS,
  component: () => import('./LongNumberGame.vue'),
  summarize: summarizeLongNumber,
})
