import { defineGame } from '@/games/types'
import { KIMS_GAME_DEFAULTS, KIMS_GAME_FIELDS, KIMS_GAME_ID, summarizeKimsGame } from './logic'

export default defineGame({
  id: KIMS_GAME_ID,
  order: 100,
  category: 'places',
  icon: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
  name: "Kim's Game",
  tagline: 'A tray of objects appears, then hides — name them all, or spot what went missing.',
  trains: 'Rapid visual encoding of many objects and their places',
  defaultSettings: KIMS_GAME_DEFAULTS,
  settingsFields: KIMS_GAME_FIELDS,
  component: () => import('./KimsGame.vue'),
  summarize: summarizeKimsGame,
})
