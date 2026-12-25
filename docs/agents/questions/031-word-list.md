# 031 — Word List module

- **Status:** answered (builder, pending manager review)
- **Asked by:** builder · **Date:** 2026-12-25
- **Plan / task:** plan 17

## Question
The roadmap asks for "word lists" without rules. What is shown, how is it recalled, how is it scored, and how does it grow?

## Why it matters
It decides which skill is trained (ordered recall along a palace route, or free recall), and whether one skipped word ruins the rest of the list.

## Answer
(builder, pending manager review)

1. **Material:** concrete, picturable, single-word nouns from a pluggable word set (`words/`). English (default) and Romanian ship first. No word repeats in a round.
2. **Study:** the whole numbered list is visible for `words × seconds per word` (default 5 s, 1–15). Done, Enter or Esc ends it early.
3. **Recall:** in order, one numbered field per word. Enter or ↓ goes to the next field, ↑ goes back, and Enter on the last field checks. Empty fields are allowed.
4. **Matching:** case and diacritics are ignored (`foldWord`). No typo tolerance, as in Names & Faces (016).
5. **Scoring:** the answers are compared field by field and also with `alignSequences` after dropping empty fields; the better score counts (field by field on a tie). A skipped word costs one word whether or not the player left its field empty. Accuracy = correct / (words + extra words).
6. **Levels:** 5, 6, 7, 8, 10, 12, 15, 18, 21, 25, 30, 35, 40, 45, 50 words. Three zones as in 016: ≥ 90% passes, < 50% drops a level, anything else keeps the level and resets the streak. One level is shared by all languages, because the skill is the same.
7. **Metrics:** `{ words, correct, viewMs }`, where `viewMs` is the study time actually used.
