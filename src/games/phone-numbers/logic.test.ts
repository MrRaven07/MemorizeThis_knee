import { describe, expect, it } from 'vitest'
import { createRng } from '@/core/random/rng'
import { sanitizeSettings } from '@/games/settings'
import type { RoundRecord } from '@/games/types'
import { ro } from './formats/ro'
import {
  PHONE_LEVELS,
  PHONE_NUMBERS_DEFAULTS,
  PHONE_NUMBERS_FIELDS,
  formatPhone,
  generatePhones,
  nationalDigits,
  phoneLevelInfo,
  phoneMs,
  scorePhones,
  summarizePhoneNumbers,
} from './logic'

const record = (over: Partial<RoundRecord>): RoundRecord => ({
  id: 'x',
  gameId: 'phone-numbers',
  at: 0,
  sessionId: null,
  success: true,
  level: 1,
  accuracy: 1,
  durationMs: 1000,
  metrics: { phones: 1, correct: 1, viewMs: 1000 },
  ...over,
})

describe('phone-numbers logic', () => {
  it('defaults survive sanitizing and use the international form', () => {
    expect(
      sanitizeSettings(PHONE_NUMBERS_DEFAULTS, PHONE_NUMBERS_DEFAULTS, PHONE_NUMBERS_FIELDS),
    ).toEqual(PHONE_NUMBERS_DEFAULTS)
    expect(PHONE_NUMBERS_DEFAULTS.notation).toBe('international')
  })

  it('every level has at least as many phones, or the same number with less time each', () => {
    const easier = PHONE_LEVELS.filter((l, i) => {
      const prev = PHONE_LEVELS[i - 1]
      if (!prev) return false
      return !(l.phones > prev.phones || (l.phones === prev.phones && l.seconds < prev.seconds))
    })
    expect(easier).toEqual([])
    expect(phoneLevelInfo(0)).toEqual({ phones: 1, seconds: 12 })
    expect(phoneLevelInfo(99)).toEqual({ phones: 10, seconds: 6 })
  })

  it('time per phone follows the level and the multiplier, never under 1 s', () => {
    expect(phoneMs(1, 1)).toBe(12000)
    expect(phoneMs(1, 0.5)).toBe(6000)
    expect(phoneMs(3, 0.1)).toBe(1000)
  })

  it('writes both forms', () => {
    expect(formatPhone(ro, '721234567', 'international')).toBe('+40 721 234 567')
    expect(formatPhone(ro, '721234567', 'national')).toBe('0721 234 567')
    expect(formatPhone(ro, '212345678', 'international')).toBe('+40 21 234 5678')
    expect(formatPhone(ro, '212345678', 'national')).toBe('021 234 5678')
  })

  it('generates distinct phones; mobile only unless mixed', () => {
    const mobile = generatePhones(createRng(1), ro, 10, 'mobile')
    expect(new Set(mobile).size).toBe(10)
    expect(mobile.every((n) => n.startsWith('7'))).toBe(true)
    const mixed = generatePhones(createRng(1), ro, 200, 'mixed')
    expect(mixed.some((n) => n.startsWith('7'))).toBe(true)
    expect(mixed.some((n) => !n.startsWith('7'))).toBe(true)
  })

  it('accepts every usual way to type the number', () => {
    for (const typed of [
      '721234567',
      '0721234567',
      '0721 234 567',
      '0721-234-567',
      '+40 721 234 567',
      '+40 0721 234 567',
      '0040721234567',
      '40721234567',
    ])
      expect(nationalDigits(ro, typed)).toBe('721234567')
    expect(nationalDigits(ro, '')).toBe('')
    // a wrong answer that happens to start with 40 keeps its digits
    expect(nationalDigits(ro, '402123456')).toBe('402123456')
  })

  it('scores per digit; success needs every phone exact', () => {
    const phones = ['721234567', '745000111']
    expect(scorePhones(ro, phones, ['0721234567', '+40745000111'])).toMatchObject({
      accuracy: 1,
      success: true,
    })
    const s = scorePhones(ro, phones, ['721234567', '74500011']) // one digit skipped
    expect(s.success).toBe(false)
    expect(s.perPhone[1]!.correct).toBe(8)
    expect(s.accuracy).toBeCloseTo((1 + 8 / 9) / 2)
  })

  it('summarizes', () => {
    expect(summarizePhoneNumbers([])).toEqual({ headline: 'not played', stats: [] })
    expect(summarizePhoneNumbers([record({ success: false })]).headline).toBe(
      'no perfect round yet',
    )
    const s = summarizePhoneNumbers([
      record({}),
      record({ level: 6, metrics: { phones: 3, correct: 3, viewMs: 1 } }),
      record({ level: 8, success: false, metrics: { phones: 4, correct: 1, viewMs: 1 } }),
    ])
    expect(s.headline).toBe('best 3 phones')
    expect(s.stats).toContainEqual({ label: 'Best level', value: '6' })
    expect(summarizePhoneNumbers([record({})]).headline).toBe('best 1 phone')
  })
})
