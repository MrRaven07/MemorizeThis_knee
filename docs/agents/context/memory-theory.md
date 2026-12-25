# Memory theory behind the games

MemorizeThis trains the classical **art of memory**. Players already carry their technique in their heads; the app supplies material, controls exposure time precisely, and scores recall fairly. Keep new games true to these ideas.

## Core ideas

- **Method of loci (memory palace).** You place vivid images at known locations along a mental route, then walk the route to recall them in order. The app never models the palace. It controls *how much* material appears and *for how long*, so the player has to place it fast.
- **Chunking.** Working memory holds only a few items, but the items can be big. Grouping digits (2–4 at a time) turns 24 digits into 6–12 chunks. That's why Long Number can separate groups visually.
- **The Major System.** A phonetic code that turns digits into consonant sounds, then into words (e.g. RO: 00 → *sos*, 01 → *sat*, 02 → *sanie*). Each word is an image you can put in the palace. Fluency, meaning instant digit-to-word lookup, is the bottleneck, so it gets its own flashcard trainer.
- **Encoding vs. retrieval.** The memorize phase trains encoding (speed of making images). The delay and recall phases train holding and retrieving. Configurable delays push material from short-term toward medium-term memory.
- **Spaced repetition and active recall.** Retrieving something strengthens it more than re-reading it. Cards you miss should come back soon, and cards you know should come back later (the Leitner box system).
- **Desirable difficulty.** Training is most effective at the edge of ability. The adaptive staircase raises difficulty after a streak of successes and lowers it after misses, which keeps players around a ~70–80% success rate.

## The modules

| Module | Trains | How difficulty scales |
|--------|--------|-----------------------|
| **Long Number** | Chunking and placing digit groups along a palace route; long encoding sessions | Player-chosen length and time (not adaptive) |
| **Number Flash** | Fast encoding of short sequences; digit span | Staircase on length: +1–2 digits after 3–5 right in a row, −1 per miss; display time grows a little per digit |
| **Phone Numbers** | Chunking a 9-digit number into images, and keeping several numbers apart | 1 → 10 phones over 15 levels, with a set time for each phone (12 s → 6 s) |
| **License Plates** | Encoding mixed letter/digit chunks seen in the wild, at different sizes | More plates at once, varied sizes, less time; tilt later |
| **Maze** | Spatial memory and route encoding (the route *is* a palace walk) | Grid size and spike count grow; viewing time can shrink |
| **Card Match** | Spatial location memory; separating memory failure from luck | Grid size grows; preview time can be 0 |
| **Deck Memory** | Memorizing a shuffled deck: card → image (often PAO), images placed along a palace route | Staircase on deck size 4 → 52; memorization time is recorded |
| **N-Back** | Working memory: holding and constantly updating the last N items | N rises after passed rounds (≥80%), drops under 50%; separate levels for position, digit and dual |
| **Memory Grid** | Visual-spatial memory: holding a whole pattern at a glance (chunking cells into shapes) | Grid size and lit cells grow (3×3/3 → 7×7/16); viewing time scales with lit cells |
| **Kim's Game** | Rapid visual encoding of many objects and their places; the missing variant trains noticing change | 10 → 20 objects over 11 levels; in the missing mode 1 → 3 objects are taken away; viewing time scales with the object count |
| **Quick Math** | *Not a memory technique:* a working-memory drill (holding operands and carries) under time pressure | Number ranges grow over 10 levels while the required answers per minute fall (20 → 6) |
| **Names & Faces** | Linking a name to a face: pick a striking feature, turn the name into an image, join them | Faces per round 3 → 20; first names, or first + last |
| **Word List** | The method of loci in its plainest form: one word → one image → one place, recalled in order | 5 → 50 words over 15 levels; study time per word is a setting |
| **Sequence** | Sequence span: chunking and storing a serial sequence that grows by one item per step, cumulatively, for hundreds of steps | Grows inside the run (+1 item per step until the first mistake); playback speeds up 15 ms per step down to 250 ms; optional start length / start from best − 3 |
| **Major System Flashcards** | Instant digit↔word recall of the player's own code | Box system (priority queue): misses come back sooner |

## PAO and Speed Cards

**Speed Cards** is a classic memory-sport discipline: memorize the order of a shuffled 52-card deck as fast as possible, then rebuild it. Competitors usually give every card a fixed image, often in a **PAO** system (Person-Action-Object). Each card is a person, an action and an object, so three cards merge into one scene ("Einstein juggling a pineapple"). The scenes are placed one per location along a memory palace route. Deck Memory trains exactly this: exposure, then strict sequence recall, with the memorization time recorded as the sport's key metric.

## N-back

The **n-back task** (Kirchner, 1958) is a standard working-memory exercise: items arrive one by one, and the player signals when the current item matches the one N steps earlier. Every new item must be held and the oldest dropped, so it trains *updating* working memory, the "scratchpad" that memory-palace encoding happens in. The dual version (position + digit at once, Jaeggi et al., 2008) loads two channels together. Accuracy counts hits against misses and false alarms, so pressing randomly or never pressing can't score well.

## Names and faces

A memory-sport discipline and an everyday skill. The classic method has three steps: (1) notice a **distinctive feature** of the face (big ears, red hair, glasses); (2) turn the **name into a concrete image** ("Ștefan" → a stuffed *ștrudel*, "Popescu" → a *pope*); (3) **link** the two with a vivid scene placed on that feature. The app draws original faces that differ in at least three salient features, so step 1 is always possible.

## Kim's Game

**Kim's Game** comes from Rudyard Kipling's novel *Kim* (1901), where the boy hero is trained as a spy by memorizing a tray of jewels and trinkets after a short look. Scouts and sniper courses still use it to train fast, accurate observation. The trick is not to stare but to encode: link each object to its place on the tray (the tray becomes a mini memory palace with 20 loci) or chain the objects into a quick story. The **list** mode checks that every object was encoded; the picker shows the real objects among as many distractors, so guessing or tapping everything scores low. The **what's missing** mode brings the tray back in the same places with a few objects gone, which trains noticing change: the player has to compare the tray in front of them with the one in their head, place by place.

## Sequence span (Sequence)

A Simon-style task is a **serial, cumulative span test**: the same sequence comes back each step with one more item, and it must be repeated in order. It's like digit span, but the material builds up, so the player must keep the whole sequence across many repetitions instead of a fresh list each round. Raw working memory gives out after about 7 ± 2 items. Runs beyond that only work with technique: **chunking** pads into groups of 3–4 (a group of pad colours or tones becomes one "word"), or **mapping pads to digits** (each pad has a number) and encoding the digits with the Major System as images along a palace route, adding one image per new chunk. That's why the game supports runs of hundreds of steps, a start length and "start from best − 3": a strong player trains the long end, not the easy first steps. Playback speeds up with length, which trains fast encoding, and the tones-only mode removes the visual channel.

## Word lists

Remembering a list of unrelated words in order is the exercise the **method of loci** was first described with, and it's still a memory-sport discipline ("Random Words"). Every word is a concrete noun, so it already is an image: put each one at the next place on the route, let it do something striking there, then walk the route to read the list back. The order comes free with the route. That's why recall is ordered, and why a forgotten place costs only its own word.

## Design guidance for new games

- Prefer material the player can encode with their own technique (digits, letters, positions, words). Avoid trivia.
- Exposure time must be exact (`useCountdown`). Hidden-tab time never counts.
- Score recall so that one slip costs one item, not everything after it (`alignStrings`).
- Make difficulty adaptive when the game has a natural size knob.
- Report numbers that show progress over weeks: longest perfect length, accuracy trend, time to answer.
