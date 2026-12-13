import { describe, expect, it } from 'vitest'
import { createRng } from '@/core/random/rng'
import { sanitizeSettings } from '@/games/settings'
import type { RoundRecord } from '@/games/types'
import {
  __CONST___DEFAULTS,
  __CONST___FIELDS,
  generate__PASCAL__,
  score__PASCAL__,
  summarize__PASCAL__,
} from './logic'

// Write the test first, watch it fail, then implement (CLAUDE.md: TDD).
describe('__ID__ logic', () => {
  it('defaults are valid against their own fields', () => {
    expect(sanitizeSettings(__CONST___DEFAULTS, __CONST___DEFAULTS, __CONST___FIELDS)).toEqual(
      __CONST___DEFAULTS,
    )
  })

  it('generates the configured number of digits, reproducibly from a seed', () => {
    const s = { ...__CONST___DEFAULTS, digits: 8 }
    const a = generate__PASCAL__(createRng(1), s)
    expect(a).toMatch(/^\d{8}$/)
    expect(generate__PASCAL__(createRng(1), s)).toBe(a)
  })

  it('scores an answer, ignoring spaces', () => {
    expect(score__PASCAL__('1234', ' 12 34 ').exact).toBe(true)
    expect(score__PASCAL__('1234', '1204').correct).toBe(3)
  })

  it('summary says "not played" with no rounds', () => {
    expect(summarize__PASCAL__([]).headline).toBe('not played')
  })

  it('summary counts perfect rounds', () => {
    const r = (success: boolean) => ({ success }) as RoundRecord
    expect(summarize__PASCAL__([r(true), r(false)]).headline).toBe('1 perfect of 2')
  })
})
