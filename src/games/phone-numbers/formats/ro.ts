import { randomDigits, type Rng } from '@/core/random/rng'
import type { PhoneFormat, PhoneKind } from './types'

/**
 * Romanian phone numbers.
 *
 * Sources: https://en.wikipedia.org/wiki/Telephone_numbers_in_Romania and
 * https://www.ancom.ro/en/reglementare-ro-en/numbering/national-numbering-plan/
 * - 10 digits starting with the trunk prefix 0; from abroad +40 replaces the 0.
 * - Mobile: 07x. 072–078 went to mobile operators. 070 is kept for virtual
 *   operators, and no current holder was found for 071 and 079, so those three
 *   are left out.
 * - Landline: 021 / 031 for Bucharest and Ilfov (7 more digits), 02pp / 03pp
 *   for the other counties (6 more digits), where pp is the county code.
 *
 * Our own choice, not from the sources: the subscriber part of a landline
 * number never starts with 0 or 1.
 */
export const RO_COUNTY_CODES: readonly number[] = Array.from({ length: 40 }, (_, i) => 30 + i)

/** Share of Bucharest / Ilfov among generated landlines. */
const BUCHAREST_SHARE = 0.25

function generate(rng: Rng, kind: PhoneKind): string {
  if (kind === 'mobile') return `7${rng.int(2, 8)}${randomDigits(rng, 7)}`
  const network = rng.int(2, 3)
  const bucharest = rng.next() < BUCHAREST_SHARE
  const area = bucharest ? `${network}1` : `${network}${rng.pick(RO_COUNTY_CODES)}`
  return `${area}${rng.int(2, 9)}${randomDigits(rng, bucharest ? 6 : 5)}`
}

function isValid(digits: string): boolean {
  return /^(7[2-8]\d{7}|[23]1[2-9]\d{6}|[23][3-6]\d[2-9]\d{5})$/.test(digits)
}

/** 721 234 567 · 264 234 567 · 21 234 5678 */
function group(digits: string): string[] {
  const cuts = /^[23]1/.test(digits) ? [2, 5] : [3, 6]
  return [digits.slice(0, cuts[0]), digits.slice(cuts[0], cuts[1]), digits.slice(cuts[1])]
}

export const ro: PhoneFormat = {
  id: 'ro',
  name: 'Romania',
  dialCode: '+40',
  trunkPrefix: '0',
  generate,
  isValid,
  group,
}
