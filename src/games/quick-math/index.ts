import { defineGame } from '@/games/types'
import { QUICK_MATH_DEFAULTS, QUICK_MATH_FIELDS, QUICK_MATH_ID, summarizeQuickMath } from './logic'

export default defineGame({
  id: QUICK_MATH_ID,
  order: 110,
  category: 'sequences',
  icon: 'M8 4v8M4 8h8M14 8h6M5 15l6 6M11 15l-6 6M14 16h6M14 20h6',
  name: 'Quick Math',
  tagline: 'Solve as many quick problems as you can before time runs out.',
  trains: 'Working memory under load — fast mental arithmetic (a drill, not a memory technique)',
  defaultSettings: QUICK_MATH_DEFAULTS,
  settingsFields: QUICK_MATH_FIELDS,
  component: () => import('./QuickMathGame.vue'),
  summarize: summarizeQuickMath,
})
