import { defineGame } from '@/games/types'
import {
  MEMORY_GRID_DEFAULTS,
  MEMORY_GRID_FIELDS,
  MEMORY_GRID_ID,
  summarizeMemoryGrid,
} from './logic'

export default defineGame({
  id: MEMORY_GRID_ID,
  order: 80,
  name: 'Memory Grid',
  tagline: 'A pattern lights up — tap it back from memory.',
  trains: 'Visual-spatial memory of patterns',
  defaultSettings: MEMORY_GRID_DEFAULTS,
  settingsFields: MEMORY_GRID_FIELDS,
  component: () => import('./MemoryGridGame.vue'),
  summarize: summarizeMemoryGrid,
})
