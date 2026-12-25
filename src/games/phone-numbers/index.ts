import { defineGame } from '@/games/types'
import {
  PHONE_NUMBERS_DEFAULTS,
  PHONE_NUMBERS_FIELDS,
  PHONE_NUMBERS_ID,
  summarizePhoneNumbers,
} from './logic'

/**
 * Registers the game. Nothing else to edit: src/games/registry.ts finds this
 * file by itself. `order` is the position in the home menu (lowest first).
 */
export default defineGame({
  id: PHONE_NUMBERS_ID,
  order: 25,
  category: 'numbers',
  icon: 'M7 3h10v18H7zM11 18h2',
  name: 'Phone Numbers',
  tagline: 'Phone numbers appear for a few seconds, then type them back.',
  trains: 'Chunking digits into images, for numbers you meet every day',
  defaultSettings: PHONE_NUMBERS_DEFAULTS,
  settingsFields: PHONE_NUMBERS_FIELDS,
  component: () => import('./PhoneNumbersGame.vue'),
  summarize: summarizePhoneNumbers,
})
