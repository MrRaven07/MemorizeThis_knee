# 032 — Phone Numbers module

- **Status:** answered (builder, pending manager review)
- **Asked by:** builder · **Date:** 2026-12-25
- **Plan / task:** plan 18

## Question
The owner asked for "another module that is specialised on memorising phone numbers (start with romanian phone numbers), prioritise romanian standard (with +40)". The numbers "should appear on the screen for a period of time (based on levels, a number of phones and a time for each)". What exactly do the levels, formats and recall look like?

## Why it matters
The level table is the difficulty curve, and the format decides what a player practises writing.

## Answer
(builder, pending manager review)

1. **Written form:** international by default, `+40 721 234 567`. A setting switches to the national form, `0721 234 567`.
2. **Kinds:** mobile by default, or mobile and landline mixed. Mobile: 7 then 2–8. Landline: Bucharest `21`/`31` + 7 digits, other counties `2pp`/`3pp` + 6 digits. Sources are in `formats/ro.ts`.
3. **Levels:** each has a number of phones and a time for each.

   | Level | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 |
   |---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
   | Phones | 1 | 1 | 1 | 2 | 2 | 3 | 3 | 4 | 4 | 5 | 5 | 6 | 6 | 8 | 10 |
   | Seconds each | 12 | 9 | 6 | 10 | 7 | 10 | 7 | 10 | 7 | 9 | 7 | 9 | 6 | 7 | 6 |

4. **Display:** all together for phones × time (default), or one by one, each for its own time. "A time for each" can mean either, so it's a setting. A viewing time multiplier (0.5–2×) scales both.
5. **Recall:** one field per phone, in order. The country code is printed next to the field and isn't scored, because it's always the same. The player may still type `+40…`, `0040…` or `0…`, with any spaces or dashes.
6. **Scoring:** per-digit alignment on the 9 national digits. A round passes only when every phone is exact, as in License Plates (007): one wrong digit calls someone else. +1 level after `upAfter` passes in a row, −1 per miss.
7. **Metrics:** `{ phones, correct, viewMs }`.
8. **Real people:** the numbers are random and look real, so some may be in use. They're never links and never leave the device. I found no Romanian range set aside for fiction.
