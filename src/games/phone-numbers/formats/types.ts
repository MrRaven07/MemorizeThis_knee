import type { Rng } from '@/core/random/rng'

export type PhoneKind = 'mobile' | 'landline'

/**
 * A country's phone numbers. Add a country = add one file implementing this
 * (see .claude/skills/add-phone-country). Numbers are handled as their national
 * digits, without the country code or the trunk prefix: '721234567'.
 */
export interface PhoneFormat {
  id: string
  name: string
  /** with the plus sign, e.g. '+40' */
  dialCode: string
  /** what replaces the country code inside the country, e.g. '0' ('' if nothing) */
  trunkPrefix: string
  generate(rng: Rng, kind: PhoneKind): string
  isValid(digits: string): boolean
  /** splits the digits the way they are usually written */
  group(digits: string): string[]
}
