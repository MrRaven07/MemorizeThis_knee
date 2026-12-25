import { ro } from './ro'
import type { PhoneFormat } from './types'

/** Every implemented country. Add new ones here (see .claude/skills/add-phone-country). */
export const phoneFormats: PhoneFormat[] = [ro]

export function getPhoneFormat(id: string): PhoneFormat {
  return phoneFormats.find((f) => f.id === id) ?? ro
}

export type { PhoneFormat, PhoneKind } from './types'
