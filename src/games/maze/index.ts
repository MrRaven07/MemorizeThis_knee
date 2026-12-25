import { defineGame } from '@/games/types'
import { MAZE_DEFAULTS, MAZE_FIELDS, MAZE_ID, summarizeMaze } from './logic'

export default defineGame({
  id: MAZE_ID,
  order: 40,
  category: 'places',
  icon: 'M20 14V4H4v16h16M8 8h8v8H8v-4h4',
  name: 'Maze',
  tagline: 'See the maze, then type the way out — mind the spikes.',
  trains: 'Spatial memory and route encoding (a walk through a memory palace)',
  defaultSettings: MAZE_DEFAULTS,
  settingsFields: MAZE_FIELDS,
  component: () => import('./MazeGame.vue'),
  summarize: summarizeMaze,
})
