/**
 * Keeps only the characters `keep` accepts in a text field, and returns the
 * result. The field is written to only when something was dropped, and the caret
 * stays where the player was typing (setting `value` alone sends it to the end).
 */
export function filterField(
  el: HTMLInputElement,
  keep: (ch: string) => boolean,
  max = Infinity,
): { value: string; dropped: boolean } {
  const clean = (s: string) => Array.from(s).filter(keep).join('')
  const kept = clean(el.value)
  const value = kept.slice(0, max)
  if (value !== el.value) {
    const caret = Math.min(
      clean(el.value.slice(0, el.selectionStart ?? el.value.length)).length,
      value.length,
    )
    el.value = value
    el.setSelectionRange(caret, caret)
    return { value, dropped: true }
  }
  return { value, dropped: false }
}
