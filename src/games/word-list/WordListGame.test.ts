import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createRng } from '@/core/random/rng'
import { appStorage } from '@/core/storage/persist'
import type { RoundResult } from '@/games/types'
import { useStatsStore } from '@/stores/stats'
import WordListGame from './WordListGame.vue'
import { WORD_LIST_DEFAULTS, drawWords, type WordListSettings } from './logic'
import { getWordSet } from './words'

vi.mock('@/core/storage/persist', async (importOriginal) => {
  const orig = await importOriginal<typeof import('@/core/storage/persist')>()
  const { createMemoryAdapter } = await import('@/core/storage/adapter')
  return { ...orig, appStorage: createMemoryAdapter() }
})

const mounted: { unmount(): void }[] = []

function key(k: string) {
  const e = new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })
  document.body.dispatchEvent(e)
  return e
}

describe('WordListGame', () => {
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

  function setup(settings: WordListSettings = WORD_LIST_DEFAULTS) {
    const w = mount(WordListGame, {
      props: { settings, rng: createRng(1) },
      attachTo: document.body,
    })
    mounted.push(w)
    return w
  }
  const list = () => drawWords(createRng(1), getWordSet('en'), 5)

  async function toRecall(w: ReturnType<typeof setup>) {
    await w.find('button.start').trigger('click')
    vi.advanceTimersByTime(25100)
    await flushPromises()
  }

  it('shows the numbered list for its time, hides it, and a perfect recall passes', async () => {
    const w = setup()
    expect(w.emitted('level')![0]).toEqual([1])
    await w.find('button.start').trigger('click')
    expect(w.findAll('.study li .word').map((e) => e.text())).toEqual(list())
    vi.advanceTimersByTime(24900)
    await flushPromises()
    expect(w.find('.study').exists()).toBe(true)
    vi.advanceTimersByTime(200)
    await flushPromises()
    expect(w.find('.study').exists()).toBe(false)
    const inputs = w.findAll('input')
    expect(inputs).toHaveLength(5)
    expect(document.activeElement).toBe(inputs[0]!.element)
    for (const [i, word] of list().entries()) await inputs[i]!.setValue(word.toUpperCase())
    await w.find('button.check').trigger('click')
    const [r] = w.emitted('round-complete')![0] as [RoundResult]
    expect(r).toMatchObject({
      success: true,
      level: 1,
      accuracy: 1,
      metrics: { words: 5, correct: 5, viewMs: 25000 },
    })
    expect(w.findAll('.results li.right')).toHaveLength(5)
    expect(w.text()).toContain('Level 1 (streak 1/3)')
  })

  it('Enter and arrows move between fields; Enter on the last one checks', async () => {
    const w = setup()
    await toRecall(w)
    const inputs = w.findAll('input')
    await inputs[0]!.trigger('keydown', { key: 'Enter' })
    expect(document.activeElement).toBe(inputs[1]!.element)
    await inputs[1]!.trigger('keydown', { key: 'ArrowDown' })
    expect(document.activeElement).toBe(inputs[2]!.element)
    await inputs[2]!.trigger('keydown', { key: 'ArrowUp' })
    expect(document.activeElement).toBe(inputs[1]!.element)
    await inputs[4]!.setValue('something')
    await inputs[4]!.trigger('keydown', { key: 'Enter', repeat: true })
    expect(w.emitted('round-complete')).toBeUndefined()
    await inputs[4]!.trigger('keydown', { key: 'Enter' })
    expect(w.emitted('round-complete')).toHaveLength(1)
  })

  it('marks missing and wrong words with text, not only colour', async () => {
    const w = setup()
    await toRecall(w)
    const [a, b, , d] = list()
    const inputs = w.findAll('input')
    await inputs[0]!.setValue(a!)
    await inputs[1]!.setValue('zzz')
    await inputs[3]!.setValue(d!)
    await w.find('button.check').trigger('click')
    expect(w.find('.results li').text()).toContain('✓')
    expect(w.find('.results').text()).toContain(b!)
    expect(w.find('.results').text()).toContain('zzz')
    expect(w.findAll('.results li.wrong')).toHaveLength(3)
    const [r] = w.emitted('round-complete')![0] as [RoundResult]
    expect(r).toMatchObject({ success: false, accuracy: 0.4, metrics: { correct: 2 } })
  })

  it('Esc ends the study phase, keeps the shell from quitting, and records the real time', async () => {
    const w = setup()
    await w.find('button.start').trigger('click')
    vi.advanceTimersByTime(4000)
    const esc = key('Escape')
    await flushPromises()
    expect(esc.defaultPrevented).toBe(true)
    expect(w.find('button.check').exists()).toBe(true)
    expect(key('Escape').defaultPrevented).toBe(false) // recall: the shell may quit
    await w.find('button.check').trigger('click')
    const [r] = w.emitted('round-complete')![0] as [RoundResult]
    expect(r.metrics.viewMs).toBeGreaterThan(3900)
    expect(r.metrics.viewMs).toBeLessThan(4100)
  })

  it('a failed round lowers the level; Enter starts the next one after a short guard', async () => {
    useStatsStore().saveStaircase('word-list', { level: 3, streakRight: 1, streakWrong: 0 })
    const w = setup()
    await w.find('button.start').trigger('click')
    await w.find('button.done').trigger('click')
    await flushPromises()
    expect(w.findAll('input')).toHaveLength(7)
    await w.find('button.check').trigger('click')
    expect(w.text()).toContain('Level 3 → 2')
    expect(w.emitted('level')!.at(-1)).toEqual([2])
    key('Enter')
    await flushPromises()
    expect(w.find('.study').exists()).toBe(false)
    vi.advanceTimersByTime(400)
    key('Enter')
    await flushPromises()
    expect(w.findAll('.study li')).toHaveLength(6)
  })

  it('settings changed mid-round apply from the next round', async () => {
    const w = setup()
    await w.find('button.start').trigger('click')
    await w.setProps({ settings: { ...WORD_LIST_DEFAULTS, language: 'ro', secondsPerWord: 1 } })
    vi.advanceTimersByTime(10000)
    await flushPromises()
    expect(w.findAll('.study li .word').map((e) => e.text())).toEqual(list())
    vi.advanceTimersByTime(15100)
    await flushPromises()
    await w.find('button.check').trigger('click')
    await w.find('button.next').trigger('click')
    const ro = getWordSet('ro').words
    expect(w.findAll('.study li .word').every((e) => ro.includes(e.text()))).toBe(true)
    vi.advanceTimersByTime(5100)
    await flushPromises()
    expect(w.findAll('input')).toHaveLength(5)
  })
})
