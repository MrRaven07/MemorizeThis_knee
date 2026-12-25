import type { StaircaseConfig } from '@/core/difficulty/staircase'
import type { Rng } from '@/core/random/rng'
import { alignStrings, type AlignResult } from '@/core/scoring/align'
import type { GameSettings, GameSummary, RoundRecord, SettingField } from '@/games/types'
import { phoneFormats, type PhoneFormat } from './formats'

/**
 * Phone Numbers: realistic phone numbers are shown for a while, then typed back
 * in order. The level sets how many and how long for each. Added at the owner's
 * request; rules in question 032.
 */
export const PHONE_NUMBERS_ID = 'phone-numbers'

export type PhoneNotation = 'international' | 'national'

export interface PhoneNumbersSettings extends GameSettings {
  country: string
  notation: PhoneNotation
  kinds: 'mobile' | 'mixed'
  display: 'together' | 'single'
  timeMultiplier: number
  upAfter: number
}

export const PHONE_NUMBERS_DEFAULTS: PhoneNumbersSettings = {
  country: 'ro',
  notation: 'international',
  kinds: 'mobile',
  display: 'together',
  timeMultiplier: 1,
  upAfter: 3,
}

export const PHONE_NUMBERS_FIELDS: SettingField[] = [
  {
    key: 'country',
    label: 'Country',
    type: 'select',
    options: phoneFormats.map((f) => ({ value: f.id, label: f.name })),
  },
  {
    key: 'notation',
    label: 'Written as',
    type: 'select',
    options: [
      { value: 'international', label: 'International (+40 721 …)' },
      { value: 'national', label: 'National (0721 …)' },
    ],
  },
  {
    key: 'kinds',
    label: 'Numbers',
    type: 'select',
    options: [
      { value: 'mobile', label: 'Mobile only' },
      { value: 'mixed', label: 'Mobile and landline' },
    ],
  },
  {
    key: 'display',
    label: 'Show phones',
    type: 'select',
    options: [
      { value: 'together', label: 'All together' },
      { value: 'single', label: 'One by one' },
    ],
  },
  {
    key: 'timeMultiplier',
    label: 'Viewing time',
    type: 'number',
    min: 0.5,
    max: 2,
    step: 0.25,
    unit: '×',
    help: 'below 1 is harder, above 1 is easier',
  },
  { key: 'upAfter', label: 'Correct in a row to level up', type: 'number', min: 3, max: 5 },
]

export interface PhoneLevel {
  phones: number
  /** viewing time for each phone */
  seconds: number
}

/** Difficulty curve (question 032). Index 0 = level 1. */
export const PHONE_LEVELS: readonly PhoneLevel[] = [
  { phones: 1, seconds: 12 },
  { phones: 1, seconds: 9 },
  { phones: 1, seconds: 6 },
  { phones: 2, seconds: 10 },
  { phones: 2, seconds: 7 },
  { phones: 3, seconds: 10 },
  { phones: 3, seconds: 7 },
  { phones: 4, seconds: 10 },
  { phones: 4, seconds: 7 },
  { phones: 5, seconds: 9 },
  { phones: 5, seconds: 7 },
  { phones: 6, seconds: 9 },
  { phones: 6, seconds: 6 },
  { phones: 8, seconds: 7 },
  { phones: 10, seconds: 6 },
]

export function phoneStaircase(s: PhoneNumbersSettings): StaircaseConfig {
  return {
    start: 1,
    min: 1,
    max: PHONE_LEVELS.length,
    upAfter: s.upAfter,
    upStep: 1,
    downAfter: 1,
    downStep: 1,
  }
}

export function phoneLevelInfo(level: number): PhoneLevel {
  const i = Math.min(PHONE_LEVELS.length, Math.max(1, Math.round(level))) - 1
  return PHONE_LEVELS[i]!
}

/** Viewing time for each phone; never under 1 s. */
export function phoneMs(level: number, multiplier: number): number {
  return Math.max(1000, Math.round(phoneLevelInfo(level).seconds * 1000 * multiplier))
}

/** '+40 721 234 567' or '0721 234 567' */
export function formatPhone(format: PhoneFormat, digits: string, notation: PhoneNotation): string {
  const groups = format.group(digits).join(' ')
  return notation === 'international'
    ? `${format.dialCode} ${groups}`
    : `${format.trunkPrefix}${groups}`
}

/** `count` distinct phones, as national digits. */
export function generatePhones(
  rng: Rng,
  format: PhoneFormat,
  count: number,
  kinds: 'mobile' | 'mixed',
): string[] {
  const phones = new Set<string>()
  while (phones.size < count) {
    const kind = kinds === 'mixed' && rng.next() < 0.5 ? 'landline' : 'mobile'
    phones.add(format.generate(rng, kind))
  }
  return [...phones]
}

/** National digits of a typed answer: accepts +40…, 0040…, 40…, 0… and any separators. */
export function nationalDigits(format: PhoneFormat, typed: string): string {
  const code = format.dialCode.replace('+', '')
  let digits = typed.replace(/\D/g, '')
  if (digits.startsWith(`00${code}`)) digits = digits.slice(2 + code.length)
  else if (
    digits.startsWith(code) &&
    (typed.trim().startsWith('+') || format.isValid(digits.slice(code.length)))
  )
    digits = digits.slice(code.length)
  const trunk = format.trunkPrefix
  return trunk && digits.startsWith(trunk) ? digits.slice(trunk.length) : digits
}

export interface PhonesScore {
  perPhone: AlignResult[]
  /** average of the per-phone accuracies */
  accuracy: number
  success: boolean
}

export function scorePhones(
  format: PhoneFormat,
  phones: readonly string[],
  answers: readonly string[],
): PhonesScore {
  const perPhone = phones.map((p, i) => alignStrings(p, nationalDigits(format, answers[i] ?? '')))
  const accuracy =
    perPhone.length === 0 ? 1 : perPhone.reduce((a, r) => a + r.accuracy, 0) / perPhone.length
  return { perPhone, accuracy, success: perPhone.every((r) => r.exact) }
}

export function summarizePhoneNumbers(rounds: RoundRecord[]): GameSummary {
  if (rounds.length === 0) return { headline: 'not played', stats: [] }
  const wins = rounds.filter((r) => r.success)
  const level = wins.length > 0 ? Math.max(...wins.map((r) => r.level ?? 0)) : null
  const most = wins.length > 0 ? Math.max(...wins.map((r) => r.metrics.phones ?? 0)) : null
  const last10 = rounds.slice(-10)
  const acc = last10.reduce((a, r) => a + (r.accuracy ?? 0), 0) / last10.length
  const last20 = rounds.slice(-20)
  const pct = Math.round((last20.filter((r) => r.success).length / last20.length) * 100)
  return {
    headline:
      most === null ? 'no perfect round yet' : `best ${most} ${most === 1 ? 'phone' : 'phones'}`,
    stats: [
      { label: 'Rounds', value: String(rounds.length) },
      { label: 'Best level', value: level === null ? '—' : String(level) },
      { label: 'Most phones in a perfect round', value: most === null ? '—' : String(most) },
      { label: 'Digit accuracy (last 10)', value: `${Math.round(acc * 100)}%` },
      { label: 'Success (last 20)', value: `${pct}%` },
    ],
  }
}
