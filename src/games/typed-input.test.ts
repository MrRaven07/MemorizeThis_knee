import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { defineComponent, h, ref } from 'vue'
import RecallInput from '@/components/RecallInput.vue'
import { createRng, randomDigits } from '@/core/random/rng'
import { appStorage } from '@/core/storage/persist'
import { useStatsStore } from '@/stores/stats'
import DeckMemoryGame from './deck-memory/DeckMemoryGame.vue'
import { DECK_MEMORY_DEFAULTS } from './deck-memory/logic'
import LongNumberGame from './long-number/LongNumberGame.vue'
import { LONG_NUMBER_DEFAULTS } from './long-number/logic'
import MazeGame from './maze/MazeGame.vue'
import RouteInput from './maze/RouteInput.vue'
import { MAZE_DEFAULTS, bfsPath, generateMaze, mazeProgress, simulateRoute } from './maze/logic'
import NumberFlashGame from './number-flash/NumberFlashGame.vue'
import { NUMBER_FLASH_DEFAULTS, numberFlashStaircase } from './number-flash/logic'
import PhoneNumbersGame from './phone-numbers/PhoneNumbersGame.vue'
import { PHONE_NUMBERS_DEFAULTS } from './phone-numbers/logic'
import PlatesGame from './plates/PlatesGame.vue'
import { PLATES_DEFAULTS, normalizePlateInput } from './plates/logic'
import WordListGame from './word-list/WordListGame.vue'
import { WORD_LIST_DEFAULTS } from './word-list/logic'

/** Random or accidental typing must never decide a round (question 033). */
vi.mock('@/core/storage/persist', async (importOriginal) => {
  const orig = await importOriginal<typeof import('@/core/storage/persist')>()
  const { createMemoryAdapter } = await import('@/core/storage/adapter')
  return { ...orig, appStorage: createMemoryAdapter() }
})

const mounted: { unmount(): void }[] = []
beforeEach(() => {
  for (const k of appStorage.keys()) appStorage.remove(k)
  setActivePinia(createPinia())
  vi.useFakeTimers({
    toFake: [
      'setTimeout',
      'clearTimeout',
      'requestAnimationFrame',
      'cancelAnimationFrame',
      'performance',
      'Date',
    ],
  })
})
afterEach(() => {
  for (const w of mounted.splice(0)) w.unmount()
  vi.useRealTimers()
  document.body.replaceChildren()
})

/** Mounts an input component with a real v-model parent. */
function bind(component: unknown, props: Record<string, unknown>) {
  const value = ref('')
  const submits = ref(0)
  const Parent = defineComponent(
    () => () =>
      h(component as never, {
        ...props,
        modelValue: value.value,
        'onUpdate:modelValue': (v: string) => (value.value = v),
        onSubmit: () => submits.value++,
      }),
  )
  const w = mount(Parent, { attachTo: document.body })
  mounted.push(w)
  const input = w.find('input')
  const el = input.element as HTMLInputElement
  /** types into the field at the caret, like a browser does */
  const insert = async (text: string, at = el.value.length) => {
    el.value = el.value.slice(0, at) + text + el.value.slice(at)
    el.setSelectionRange(at + text.length, at + text.length)
    await input.trigger('input')
  }
  return { w, input, el, value, submits, insert }
}

describe('RecallInput', () => {
  it('a digits field drops everything else and says so', async () => {
    const { el, value, insert, w } = bind(RecallInput, { label: 'Answer' })
    await insert('12a-3 4x')
    expect(value.value).toBe('123 4')
    expect(el.value).toBe('123 4')
    expect(w.text()).toContain('digits only')
  })

  it('dropping a character keeps the caret where the player was typing', async () => {
    const { el, insert } = bind(RecallInput, { label: 'Answer' })
    await insert('123456')
    await insert('x9', 2)
    expect(el.value).toBe('1293456')
    expect(el.selectionStart).toBe(3)
  })

  it('text and phone fields keep what they need', async () => {
    const text = bind(RecallInput, { label: 'Plate', inputmode: 'text' })
    await text.insert('B 12-abc')
    expect(text.value.value).toBe('B 12-abc')
    const phone = bind(RecallInput, { label: 'Phone', accept: 'phone' })
    await phone.insert('+40 721-abc234')
    expect(phone.value.value).toBe('+40 721-234')
  })

  it('a held Enter does not submit; the length is capped', async () => {
    const { input, submits, value, insert } = bind(RecallInput, { label: 'A', maxChars: 10 })
    await input.trigger('keydown', { key: 'Enter', repeat: true })
    expect(submits.value).toBe(0)
    await insert('1'.repeat(5000))
    expect(value.value).toHaveLength(10)
  })
})

describe('RouteInput', () => {
  it('explains dropped keys and keeps the caret in place', async () => {
    const { el, value, insert, w } = bind(RouteInput, { keys: 'wasd' })
    await insert('wwdd')
    await insert('xs', 2)
    expect(value.value).toBe('wwsdd')
    expect(el.selectionStart).toBe(3)
    expect(w.text()).toContain('Only W A S D count')
    await insert('d')
    expect(w.text()).not.toContain('Only W A S D count')
  })

  it('arrow keys do not move the caret into the route', async () => {
    const { input, w } = bind(RouteInput, { keys: 'wasd' })
    const e = new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true })
    input.element.dispatchEvent(e)
    await flushPromises()
    expect(e.defaultPrevented).toBe(true)
    expect(w.text()).toContain('Only W A S D count')
  })

  it('a held Enter does not submit', async () => {
    const { input, submits } = bind(RouteInput, { keys: 'wasd' })
    await input.trigger('keydown', { key: 'Enter', repeat: true })
    expect(submits.value).toBe(0)
  })
})

describe('maze scoring', () => {
  it('progress counts how close the route got, not how many steps it took', () => {
    const maze = generateMaze(createRng(1), 5, 0)
    const best = bfsPath(maze)!
    const undo = { up: 'down', down: 'up', left: 'right', right: 'left' } as const
    const pacing = Array.from({ length: 40 }, (_, i) => (i % 2 ? undo[best[0]!] : best[0]!))
    expect(mazeProgress(maze, simulateRoute(maze, pacing).path)).toBeCloseTo(1 / best.length)
    expect(mazeProgress(maze, [maze.start])).toBe(0)
    expect(mazeProgress(maze, simulateRoute(maze, best).path)).toBe(1)
  })

  it('walking off the maze marks the cell it happened on', async () => {
    const w = mount(MazeGame, { props: { settings: MAZE_DEFAULTS }, attachTo: document.body })
    mounted.push(w)
    await w.find('button.start').trigger('click')
    await w.find('button.skip').trigger('click')
    await flushPromises()
    await w.find('input').setValue('w')
    await w.find('input').trigger('keydown', { key: 'Enter' })
    for (let i = 0; i < 4; i++) {
      vi.advanceTimersByTime(150)
      await flushPromises()
    }
    expect(w.text()).toContain('Walked off the maze')
    expect(w.findAll('.cell.last')).toHaveLength(1)
  })
})

describe('plates', () => {
  it('ignores any punctuation', () => {
    expect(normalizePlateInput('b.505_lsk!')).toBe('B505LSK')
  })
})

const GAMES = [
  ['long-number', LongNumberGame, LONG_NUMBER_DEFAULTS],
  ['number-flash', NumberFlashGame, NUMBER_FLASH_DEFAULTS],
  ['plates', PlatesGame, PLATES_DEFAULTS],
  ['maze', MazeGame, MAZE_DEFAULTS],
  ['phone-numbers', PhoneNumbersGame, PHONE_NUMBERS_DEFAULTS],
  ['word-list', WordListGame, WORD_LIST_DEFAULTS],
  ['deck-memory', DeckMemoryGame, DECK_MEMORY_DEFAULTS],
] as const

describe.each(GAMES)('%s', (id, component, settings) => {
  it('Enter on an empty answer neither ends the round nor costs a level', async () => {
    const w = mount(component as never, {
      props: { settings, rng: createRng(1) } as never,
      attachTo: document.body,
    })
    mounted.push(w)
    await w.find('button.start').trigger('click')
    for (let i = 0; i < 4; i++) {
      vi.advanceTimersByTime(600_000)
      await flushPromises()
    }
    const inputs = w.findAll('input')
    expect(inputs.length).toBeGreaterThan(0)
    await inputs.at(-1)!.trigger('keydown', { key: 'Enter' })
    expect(w.emitted('round-complete')).toBeUndefined()
    expect(useStatsStore().staircases[id]).toBeUndefined()
  })
})

it('Number Flash: 1-2-3 counts as 123', async () => {
  const w = mount(NumberFlashGame, {
    props: { settings: NUMBER_FLASH_DEFAULTS, rng: createRng(1) },
    attachTo: document.body,
  })
  mounted.push(w)
  await w.find('button.start').trigger('click')
  await w.find('button.skip').trigger('click')
  await flushPromises()
  const target = randomDigits(createRng(1), numberFlashStaircase(NUMBER_FLASH_DEFAULTS).start)
  await w.find('input').setValue(Array.from(target).join('-'))
  await w.find('input').trigger('keydown', { key: 'Enter' })
  expect(w.emitted('round-complete')![0]![0]).toMatchObject({ success: true })
})
