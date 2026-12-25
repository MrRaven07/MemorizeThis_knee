import { defineGame } from '@/games/types'
import { PLATES_DEFAULTS, PLATES_FIELDS, PLATES_ID, summarizePlates } from './logic'

export default defineGame({
  id: PLATES_ID,
  order: 30,
  category: 'numbers',
  icon: 'M3 7h18v10H3zM7 7v10M11 12h7',
  name: 'License Plates',
  tagline: 'Memorize the plates, then type them back.',
  trains: 'Encoding mixed letter/digit chunks at a glance',
  defaultSettings: PLATES_DEFAULTS,
  settingsFields: PLATES_FIELDS,
  component: () => import('./PlatesGame.vue'),
  summarize: summarizePlates,
})
