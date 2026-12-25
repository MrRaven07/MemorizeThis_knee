import { defineGame } from '@/games/types'
import { CARD_MATCH_DEFAULTS, CARD_MATCH_FIELDS, CARD_MATCH_ID, summarizeCardMatch } from './logic'

export default defineGame({
  id: CARD_MATCH_ID,
  order: 50,
  category: 'places',
  icon: 'M4 4h9v12H4zM16 8h4v12h-9v-1',
  name: 'Card Match',
  tagline: 'Find every pair in as few moves as possible.',
  trains: 'Spatial location memory',
  defaultSettings: CARD_MATCH_DEFAULTS,
  settingsFields: CARD_MATCH_FIELDS,
  component: () => import('./CardMatchGame.vue'),
  summarize: summarizeCardMatch,
})
