import { defineGame } from '@/games/types'
import {
  NUMBER_FLASH_DEFAULTS,
  NUMBER_FLASH_FIELDS,
  NUMBER_FLASH_ID,
  summarizeNumberFlash,
} from './logic'

export default defineGame({
  id: NUMBER_FLASH_ID,
  order: 20,
  category: 'numbers',
  icon: 'M13 3 5 14h6l-1 7 8-11h-6z',
  name: 'Number Flash',
  tagline: 'A short number flashes. Type it back — it grows as you improve.',
  trains: 'Fast encoding of short digit sequences (digit span)',
  defaultSettings: NUMBER_FLASH_DEFAULTS,
  settingsFields: NUMBER_FLASH_FIELDS,
  component: () => import('./NumberFlashGame.vue'),
  summarize: summarizeNumberFlash,
})
