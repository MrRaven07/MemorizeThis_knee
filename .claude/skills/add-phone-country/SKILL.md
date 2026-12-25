---
name: add-phone-country
description: Use when adding a new country's phone numbers to the MemorizeThis Phone Numbers game
---

# Add a phone number country

One file implements `PhoneFormat` (`src/games/phone-numbers/formats/types.ts`). **Worked example: `ro.ts` and `ro.test.ts`** in the same folder.

1. **Research the rules and cite them** in the file's top comment: country code, trunk prefix, number length, mobile prefixes, landline area codes, usual digit grouping. Say which rules are your own choice. If the country sets aside numbers for fiction, use those.
2. **Branch** `feat/phones-<id>` and **write `<id>.test.ts` first**: 2000 mobile and 2000 landline numbers from a seeded `createRng` obey the rules, `isValid` rejects one example per broken rule, and `group` splits as people write it. Watch it fail.
3. **Implement `<id>.ts`.** Numbers are national digits only, without the country code or trunk prefix. All randomness comes from the `Rng` argument.
4. **Register** it in `formats/index.ts`. The Country setting picks it up.
5. **Verify:** `npx vitest run && npm run type-check && npm run lint && npm run build`, and check the longest number fits on one line at 400 px. Commit and push. Never push to `main`.
