import { defineGame } from '@/games/types'
import {
  __CONST___DEFAULTS,
  __CONST___FIELDS,
  __CONST___ID,
  summarize__PASCAL__,
} from './logic'

/**
 * Registers the game. Nothing else to edit: src/games/registry.ts finds this
 * file by itself. `order` is the position in the home menu (lowest first).
 */
export default defineGame({
  id: __CONST___ID,
  order: __ORDER__,
  name: '__NAME__',
  tagline: 'TODO: one short line for the home tile.',
  trains: 'TODO: which memory skill this trains',
  defaultSettings: __CONST___DEFAULTS,
  settingsFields: __CONST___FIELDS,
  component: () => import('./__PASCAL__Game.vue'),
  summarize: summarize__PASCAL__,
})
