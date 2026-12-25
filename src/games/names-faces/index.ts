import { defineGame } from '@/games/types'
import {
  NAMES_FACES_DEFAULTS,
  NAMES_FACES_FIELDS,
  NAMES_FACES_ID,
  summarizeNamesFaces,
} from './logic'

export default defineGame({
  id: NAMES_FACES_ID,
  order: 120,
  category: 'words',
  icon: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4 21c0-4 3.5-6 8-6s8 2 8 6',
  name: 'Names & Faces',
  tagline: 'Meet a group of people, then name every face.',
  trains: 'Linking names to faces — a memorable feature + an image for the name',
  defaultSettings: NAMES_FACES_DEFAULTS,
  settingsFields: NAMES_FACES_FIELDS,
  component: () => import('./NamesFacesGame.vue'),
  summarize: summarizeNamesFaces,
})
