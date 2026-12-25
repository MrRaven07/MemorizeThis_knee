import { defineGame } from '@/games/types'
import { SEQUENCE_DEFAULTS, SEQUENCE_FIELDS, SEQUENCE_ID, summarizeSequence } from './logic'

export default defineGame({
  id: SEQUENCE_ID,
  order: 90,
  category: 'sequences',
  icon: 'M4 20v-4M9 20v-8M14 20V8M19 20V4',
  name: 'Sequence',
  tagline: 'Colours and tones in a sequence that grows by one each step.',
  trains: 'Sequence span — chunking and storing a growing sequence',
  defaultSettings: SEQUENCE_DEFAULTS,
  settingsFields: SEQUENCE_FIELDS,
  component: () => import('./SequenceGame.vue'),
  summarize: summarizeSequence,
})
