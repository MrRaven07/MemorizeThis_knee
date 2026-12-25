import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createRng } from '@/core/random/rng'
import { appStorage } from '@/core/storage/persist'
import type { RoundResult } from '@/games/types'
import { useStatsStore } from '@/stores/stats'
import PhoneNumbersGame from './PhoneNumbersGame.vue'
import { ro } from './formats/ro'
import {
  PHONE_NUMBERS_DEFAULTS,
  formatPhone,
  generatePhones,
  type PhoneNumbersSettings,
} from './logic'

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

describe('PhoneNumbersGame', () => {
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

  function setup(over: Partial<PhoneNumbersSettings> = {}, level = 1) {
    useStatsStore().saveStaircase('phone-numbers', { level, streakRight: 0, streakWrong: 0 })
    const w = mount(PhoneNumbersGame, {
      props: {
        settings: { ...PHONE_NUMBERS_DEFAULTS, ...over } as PhoneNumbersSettings,
        rng: createRng(1),
      },
      attachTo: document.body,
    })
    mounted.push(w)
    return w
  }
  const phones = (n: number) => generatePhones(createRng(1), ro, n, 'mobile')
  const shown = (w: ReturnType<typeof setup>) => w.findAll('.phone').map((e) => e.text())
  async function pass(ms: number) {
    vi.advanceTimersByTime(ms)
    await flushPromises()
  }

  it('shows a +40 number for its time, hides it, and accepts it typed with a leading 0', async () => {
    const w = setup()
    expect(w.text()).toContain('1 phone')
    await w.find('button.start').trigger('click')
    const [p] = phones(1)
    expect(shown(w)).toEqual([formatPhone(ro, p!, 'international')])
    expect(shown(w)[0]).toMatch(/^\+40 7\d\d \d{3} \d{3}$/)
    await pass(11900)
    expect(shown(w)).toHaveLength(1)
    await pass(200)
    expect(shown(w)).toHaveLength(0)
    expect(w.find('.answers').text()).toContain('+40')
    await w.find('input').setValue(`0${p}`)
    await w.find('input').trigger('keydown', { key: 'Enter' })
    const [r] = w.emitted('round-complete')![0] as [RoundResult]
    expect(r).toMatchObject({
      success: true,
      level: 1,
      accuracy: 1,
      metrics: { phones: 1, correct: 1, viewMs: 12000 },
    })
    expect(w.text()).toContain('Level 1 (streak 1/3)')
  })

  it('together: every phone is visible for phones × time', async () => {
    const w = setup({}, 4)
    await w.find('button.start').trigger('click')
    expect(shown(w)).toEqual(phones(2).map((p) => formatPhone(ro, p, 'international')))
    await pass(19900)
    expect(shown(w)).toHaveLength(2)
    await pass(200)
    const inputs = w.findAll('input')
    expect(inputs).toHaveLength(2)
    await inputs[0]!.trigger('keydown', { key: 'Enter' })
    expect(document.activeElement).toBe(inputs[1]!.element)
  })

  it('one by one: each phone gets its own time; Esc moves on to the next', async () => {
    const w = setup({ display: 'single' }, 4)
    const [a, b] = phones(2).map((p) => formatPhone(ro, p, 'international'))
    await w.find('button.start').trigger('click')
    expect(shown(w)).toEqual([a])
    await pass(4000)
    expect(key('Escape').defaultPrevented).toBe(true)
    await flushPromises()
    expect(shown(w)).toEqual([b])
    await pass(10100)
    expect(w.findAll('input')).toHaveLength(2)
    await w.find('button.check').trigger('click')
    const [r] = w.emitted('round-complete')![0] as [RoundResult]
    expect(r.metrics.viewMs).toBeGreaterThan(13900)
    expect(r.metrics.viewMs).toBeLessThan(14100)
  })

  it('a wrong digit fails the round, lowers the level, and shows the right number', async () => {
    const w = setup({}, 2)
    await w.find('button.start').trigger('click')
    await pass(9100)
    const [p] = phones(1)
    const wrong = p!.slice(0, 8) + ((Number(p![8]) + 1) % 10)
    await w.find('input').setValue(wrong)
    await w.find('button.check').trigger('click')
    const [r] = w.emitted('round-complete')![0] as [RoundResult]
    expect(r).toMatchObject({ success: false, metrics: { correct: 0 } })
    expect(w.find('.results').text()).toContain(formatPhone(ro, p!, 'international'))
    expect(w.find('.results').text()).toContain('✗')
    expect(w.text()).toContain('Level 2 → 1')
  })

  it('national form shows 07… and prints no country code', async () => {
    const w = setup({ notation: 'national' })
    await w.find('button.start').trigger('click')
    expect(shown(w)[0]).toMatch(/^07\d\d \d{3} \d{3}$/)
    await pass(12100)
    expect(w.find('.answers').text()).not.toContain('+40')
  })

  it('settings changed mid-round apply from the next round, which Enter starts', async () => {
    const w = setup()
    await w.find('button.start').trigger('click')
    await w.setProps({ settings: { ...PHONE_NUMBERS_DEFAULTS, notation: 'national' } })
    expect(shown(w)[0]).toMatch(/^\+40/)
    await pass(12100)
    await w.find('button.check').trigger('click')
    expect(w.find('.results').text()).toContain('+40')
    key('Enter') // too soon after the result
    await flushPromises()
    expect(shown(w)).toHaveLength(0)
    await pass(400)
    key('Enter')
    await flushPromises()
    expect(shown(w)[0]).toMatch(/^07/)
  })
})
