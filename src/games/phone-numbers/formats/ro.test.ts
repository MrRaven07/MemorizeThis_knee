import { describe, expect, it } from 'vitest'
import { createRng } from '@/core/random/rng'
import { getPhoneFormat, phoneFormats } from './index'
import { RO_COUNTY_CODES, ro } from './ro'

describe('Romanian phone numbers', () => {
  it('is registered, and is the fallback', () => {
    expect(phoneFormats).toContain(ro)
    expect(getPhoneFormat('ro')).toBe(ro)
    expect(getPhoneFormat('nope')).toBe(ro)
    expect(ro.dialCode).toBe('+40')
  })

  it('has 40 distinct county codes (Bucharest and Ilfov use 21/31)', () => {
    expect(new Set(RO_COUNTY_CODES).size).toBe(40)
    expect(RO_COUNTY_CODES.every((c) => c >= 30 && c <= 69)).toBe(true)
  })

  it('2000 mobile numbers obey the rules', () => {
    const rng = createRng(1)
    const bad = Array.from({ length: 2000 }, () => ro.generate(rng, 'mobile')).filter(
      (n) => !/^7[2-8]\d{7}$/.test(n) || !ro.isValid(n),
    )
    expect(bad).toEqual([])
  })

  it('2000 landline numbers obey the rules and include Bucharest and the counties', () => {
    const rng = createRng(2)
    const all = Array.from({ length: 2000 }, () => ro.generate(rng, 'landline'))
    expect(all.filter((n) => !/^[23]\d{8}$/.test(n) || !ro.isValid(n))).toEqual([])
    expect(all.some((n) => /^[23]1/.test(n))).toBe(true)
    expect(all.some((n) => /^[23]64/.test(n))).toBe(true)
  })

  it('isValid rejects one example per broken rule', () => {
    for (const n of ['721234567', '212345678', '264234567']) expect(ro.isValid(n)).toBe(true)
    // too short, too long, unused mobile prefix, unknown county, premium rate, letters
    for (const n of ['72123456', '7212345678', '711234567', '270234567', '903123456', '72123456a'])
      expect(ro.isValid(n)).toBe(false)
  })

  it('groups digits the way they are written', () => {
    expect(ro.group('721234567')).toEqual(['721', '234', '567'])
    expect(ro.group('264234567')).toEqual(['264', '234', '567'])
    expect(ro.group('212345678')).toEqual(['21', '234', '5678'])
  })
})
