# MemorizeThis_knee
A memory gym: minigames to train memory palace / art of memory techniques. Built with Vue 3 + TypeScript.



## Run it

You need [Node.js](https://nodejs.org/) 22.18+ or 24.12+.

```bash
git clone https://github.com/MrRaven07/MemorizeThis_knee.git
cd MemorizeThis_knee
npm install
npm run dev        # open the printed URL in your browser
```

**Full guide:** [docs/BUILD.md](docs/BUILD.md) covers tests and checks, the production web build and hosting, the Android debug build (install, on-device debugging), the signed Android release (APK + Play Store bundle), the app icon and troubleshooting.

| I want to… | Command |
|------------|---------|
| play in the browser | `npm run dev` |
| run the tests | `npx vitest run` |
| build the website | `npm run build` → `dist/` |
| build the Android debug APK | `npm run android:build` (needs JDK 21 + Android SDK, see the guide) |
| build a signed Android release | `npm run android:release` (needs a signing key, see the guide) |
| add a new game | `npm run new:game -- <id> "<Name>"` |

## Games

| Game | What you do | What it trains |
|------|-------------|----------------|
| **Long Number** | Memorize one long number, then type it back | Chunking, memory-palace placement |
| **Number Flash** | A short number flashes; it grows as you improve | Digit span |
| **Phone Numbers** | Phone numbers appear for a few seconds, then type them back (Romania, +40; more countries pluggable) | Chunking everyday numbers |
| **License Plates** | Memorize realistic plates (Romania; more countries pluggable) | Mixed letter/digit chunks |
| **Maze** | See a maze with spikes, then type the route (WASD / 1234) | Spatial memory, routes |
| **Card Match** | Find the pairs in the fewest moves | Spatial location memory |
| **Deck Memory** | Memorize shuffled playing cards, then rebuild the order | Card sequences (PAO + palace) |
| **N-Back** | Press when the item matches the one N steps back | Working memory |
| **Memory Grid** | A pattern lights up on a grid; tap it back | Visual-spatial patterns |
| **Sequence** | Colours and tones in a sequence that grows by one each step | Sequence span |
| **Kim's Game** | A tray of objects appears, then hides; name them all or spot the missing one | Rapid visual encoding |
| **Quick Math** | Timed sprint of + − × ÷ mod problems | Working memory under load |
| **Names & Faces** | Study faces with their names, then name every face | Linking names to faces |
| **Word List** | Study a list of words (English or Romanian), then write it back in order | Images along a palace route |

Plus **Major System flashcards** (your own number → word decks, CSV/JSON import), a **Stats** page with session summaries, day streaks and trend lines, and an **Android app** (Capacitor).

Not done yet: a visual polish pass.

## Add a game

Games plug themselves in. There's no list to edit:

```bash
npm run new:game -- my-game "My Game"   # creates src/games/my-game/, already on the home menu
```

You get a small working game (logic, tests, screen) to replace with your own. Details: [docs/BUILD.md § Adding a game](docs/BUILD.md#7-adding-a-game) and `.claude/skills/add-minigame/SKILL.md`.

## Flashcard file format

Decks can be imported (and exported) as CSV, JSON or pasted text, in any language (UTF-8).

**Paste**: one pair per line, separated by ` - `, a tab, `;` or `,` (the first one found):

```
00 - sos
01 - sat
02 - sanie
```

**CSV**: two columns, an optional `input,output` header, `,` or `;` as separator, quotes for values with commas:

```csv
input,output
00,sos
01,"sat, mare"
```

**JSON**: a list of objects; both values must be text (in quotes, so `00` stays `00`):

```json
[
  { "input": "00", "output": "sos" },
  { "input": "01", "output": "sat" }
]
```

Every import shows a preview first; any error (with its line number) blocks the import, so nothing half-imported is ever saved. Study in either direction (number → word or word → number).

### Logs

- 01/10/2026 22:53PM I **_vibe coded_** the entire app just to make it work as i needed it quick. I will not leave it like this, at least from a frontend point of view.


### AI usage

I've used AI here, just to make sure that the small project can be realised very quickly to use it as fast as possible. The reason for the work "knee" is because the purpose of the project is not to be impressive from a Computer-Science point of view for the moment.






### License

Copyright (C) 2026 Corbu Mircea-Florin

This program is free software: you can redistribute it and/or modify it under the terms of the GNU General Public License as published by the Free Software Foundation, either version 3 of the License, or (at your option) any later version. See [LICENSE](LICENSE) for the full text.
