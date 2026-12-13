#!/usr/bin/env node
// Scaffolds a new minigame in src/games/<id>/ from scripts/templates/game/.
//
//   npm run new:game -- <id> "<Display Name>"
//   npm run new:game -- word-list "Word List"
//
// The new game is registered automatically (src/games/registry.ts finds it)
// and shows up last in the home menu. Then follow .claude/skills/add-minigame.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const templates = join(root, 'scripts/templates/game')
const gamesDir = join(root, 'src/games')

function fail(msg) {
  console.error(`new:game: ${msg}`)
  console.error('usage: npm run new:game -- <id> "<Display Name>"   e.g. word-list "Word List"')
  process.exit(1)
}

const [id, name] = process.argv.slice(2)
if (!id || !name) fail('give an id and a display name')
if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(id)) fail(`"${id}" is not kebab-case (e.g. word-list)`)
const target = join(gamesDir, id)
if (existsSync(target)) fail(`src/games/${id}/ already exists`)

const words = id.split('-')
const pascal = words.map((w) => w[0].toUpperCase() + w.slice(1)).join('')
const constant = words.join('_').toUpperCase()

// next free menu position: highest existing `order:` + 10
let maxOrder = 0
for (const d of readdirSync(gamesDir, { withFileTypes: true })) {
  const index = join(gamesDir, d.name, 'index.ts')
  if (!d.isDirectory() || !existsSync(index)) continue
  const m = readFileSync(index, 'utf8').match(/^\s*order:\s*(\d+)/m)
  if (m) maxOrder = Math.max(maxOrder, Number(m[1]))
}
const order = maxOrder + 10

const fill = (text) =>
  text
    .replaceAll('__ID__', id)
    .replaceAll('__NAME__', name.replaceAll("'", "\\'"))
    .replaceAll('__PASCAL__', pascal)
    .replaceAll('__CONST__', constant)
    .replaceAll('__ORDER__', String(order))

const files = {
  'index.ts.tpl': 'index.ts',
  'logic.ts.tpl': 'logic.ts',
  'logic.test.ts.tpl': 'logic.test.ts',
  'Game.vue.tpl': `${pascal}Game.vue`,
}
mkdirSync(target)
for (const [from, to] of Object.entries(files)) {
  writeFileSync(join(target, to), fill(readFileSync(join(templates, from), 'utf8')))
}

// line lengths depend on the id, so let Prettier tidy the result
try {
  execFileSync(join(root, 'node_modules/.bin/prettier'), ['--write', target], { stdio: 'ignore' })
} catch {
  console.warn('(prettier not found; run `npm run format` later)')
}

console.log(`Created src/games/${id}/ (menu order ${order}):`)
for (const to of Object.values(files)) console.log(`  ${to}`)
console.log(`
Next:
  1. npx vitest run src/games/${id}   — the starter tests pass; the smoke test covers it too
  2. npm run dev                       — it is already on the home menu
  3. Replace the starter game with yours, test first (.claude/skills/add-minigame)`)
