import { defineGame } from '@/games/types'
import { SEQUENCE_DEFAULTS, SEQUENCE_FIELDS, SEQUENCE_ID, summarizeSequence } from './logic'

export default defineGame({
  id: SEQUENCE_ID,
  order: 90,
  name: 'Sequence',
  tagline: 'Colours and tones in a sequence that grows by one each step.',
  trains: 'Sequence span — chunking and storing a growing sequence',
  defaultSettings: SEQUENCE_DEFAULTS,
  settingsFields: SEQUENCE_FIELDS,
  component: () => import('./SequenceGame.vue'),
  summarize: summarizeSequence,
})
