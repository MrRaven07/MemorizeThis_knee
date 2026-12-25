<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import LineIcon from '@/components/LineIcon.vue'
import SessionClock from '@/components/SessionClock.vue'
import { cardsRetained, lastPlayedId, recentAccuracy, weekActivity } from '@/features/home/overview'
import { deckStats } from '@/features/major/stats'
import { dayStreak } from '@/features/stats/aggregate'
import { GAME_CATEGORIES } from '@/games/categories'
import { games } from '@/games/registry'
import { useDecksStore } from '@/stores/decks'
import { useSessionStore } from '@/stores/session'
import { useStatsStore } from '@/stores/stats'

const stats = useStatsStore()
const decks = useDecksStore()
const session = useSessionStore()
const router = useRouter()

const DECK_ICON = 'M4 7h12v13H4zM8 7V4h12v13h-4'
const PLUS_ICON = 'M12 5v14M5 12h14'

function endSession() {
  const rec = session.endSession()
  if (rec) router.push({ name: 'session', params: { id: rec.id } })
}

const cards = computed(() =>
  games.map((game) => {
    const rounds = stats.roundsFor(game.id)
    return {
      game,
      played: rounds.length > 0,
      won: rounds.some((r) => r.success),
      headline: game.summarize(rounds).headline,
    }
  }),
)
const sections = computed(() =>
  GAME_CATEGORIES.map((c) => ({
    ...c,
    cards: cards.value.filter((x) => x.game.category === c.id),
  })).filter((s) => s.cards.length > 0),
)

// ---------- today ----------
const week = computed(() => weekActivity(stats.rounds, Date.now()))
const streak = computed(() => {
  const all = session.current ? [...session.sessions, session.current] : session.sessions
  return dayStreak(
    all.map((s) => s.startedAt),
    Date.now(),
  )
})
const roundsToday = computed(() => week.value.at(-1)?.rounds ?? 0)
const lastGame = computed(() => {
  const id = lastPlayedId(
    stats.rounds,
    games.map((g) => g.id),
  )
  return games.find((g) => g.id === id) ?? null
})
const plural = (n: number, one: string) => `${n} ${n === 1 ? one : `${one}s`}`

// ---------- your modules ----------
const deckCards = computed(() =>
  decks.decks.map((d) => {
    const { total, knownWell } = deckStats(d, 'forward')
    return {
      id: d.id,
      name: d.name,
      total,
      pct: total === 0 ? 0 : Math.round((knownWell / total) * 100),
    }
  }),
)
const majorHeadline = computed(() => {
  if (decks.decks.length === 0) return 'no decks yet'
  const n = decks.decks.reduce((a, d) => a + d.cards.length, 0)
  return `${plural(decks.decks.length, 'deck')} · ${plural(n, 'card')}`
})

// ---------- what you've retained ----------
const retained = computed(() => cardsRetained(decks.decks))
const accuracy = computed(() => recentAccuracy(stats.rounds, Date.now()))
const records = computed(() => cards.value.filter((c) => c.won))
const hasRetained = computed(
  () => records.value.length > 0 || accuracy.value !== null || retained.value.total > 0,
)
</script>

<template>
  <div class="home">
    <header class="top">
      <h1 class="brand mono">memorize<span class="accent">_</span>this</h1>
      <nav class="links" aria-label="Pages">
        <RouterLink :to="{ name: 'stats' }">Stats</RouterLink>
        <RouterLink :to="{ name: 'settings' }">Settings</RouterLink>
      </nav>
    </header>

    <section class="today" aria-label="Today">
      <div class="today-main">
        <template v-if="lastGame">
          <p class="lead">
            {{ roundsToday > 0 ? `${plural(roundsToday, 'round')} today.` : 'Ready for today?' }}
          </p>
          <RouterLink class="continue" :to="{ name: 'play', params: { gameId: lastGame.id } }">
            <LineIcon :path="lastGame.icon" />
            Continue {{ lastGame.name }}
          </RouterLink>
        </template>
        <template v-else>
          <p class="lead">Remember more, on purpose.</p>
          <p class="muted">
            Short games that train memory techniques. Pick any game below; each one starts easy and
            grows with you.
          </p>
        </template>
        <div v-if="session.current" class="session">
          <SessionClock />
          <button type="button" class="end-session" @click="endSession">End session</button>
        </div>
      </div>
      <div class="week">
        <ol class="days">
          <li
            v-for="d in week"
            :key="d.day"
            :class="{ active: d.rounds > 0, current: d.today }"
            :aria-label="`${d.day}: ${plural(d.rounds, 'round')}`"
          >
            <span class="dot" aria-hidden="true" />
            <span class="letter mono" aria-hidden="true">{{ d.letter }}</span>
          </li>
        </ol>
        <p class="streak muted">
          <strong class="mono">{{ streak }}</strong> day streak
        </p>
      </div>
    </section>

    <section class="games" aria-labelledby="games-title">
      <h2 id="games-title">Games</h2>
      <p v-if="games.length === 0" class="muted">No games yet.</p>
      <div v-for="s in sections" :key="s.id" class="group" :data-section="s.id">
        <h3>{{ s.label }}</h3>
        <ul class="grid">
          <li v-for="c in s.cards" :key="c.game.id">
            <RouterLink class="tile" :to="{ name: 'play', params: { gameId: c.game.id } }">
              <span class="icon"><LineIcon :path="c.game.icon" /></span>
              <span class="body">
                <span class="name">{{ c.game.name }}</span>
                <span class="tagline muted">{{ c.game.tagline }}</span>
                <span class="headline mono" :class="{ muted: !c.played }">{{ c.headline }}</span>
              </span>
            </RouterLink>
          </li>
        </ul>
      </div>
    </section>

    <section class="modules" aria-labelledby="modules-title" data-section="modules">
      <h2 id="modules-title">Your modules</h2>
      <p class="muted note">Material you bring yourself, as flashcard decks.</p>
      <ul class="grid">
        <li>
          <RouterLink class="tile major-tile" :to="{ name: 'major' }">
            <span class="icon"><LineIcon :path="DECK_ICON" /></span>
            <span class="body">
              <span class="name">Major System</span>
              <span class="tagline muted">Your own number → word flashcards.</span>
              <span class="headline mono" :class="{ muted: decks.decks.length === 0 }">{{
                majorHeadline
              }}</span>
            </span>
          </RouterLink>
        </li>
        <li v-for="d in deckCards" :key="d.id">
          <RouterLink class="tile" :to="{ name: 'deck', params: { deckId: d.id } }">
            <span class="body">
              <span class="name">{{ d.name }}</span>
              <span class="tagline muted">{{ plural(d.total, 'card') }} · {{ d.pct }}% known</span>
              <span class="meter" aria-hidden="true"><span :style="{ width: `${d.pct}%` }" /></span>
            </span>
          </RouterLink>
        </li>
        <li>
          <RouterLink class="tile new" :to="{ name: 'major' }">
            <LineIcon :path="PLUS_ICON" />
            <span class="name">New deck</span>
          </RouterLink>
        </li>
      </ul>
    </section>

    <section class="retained" aria-labelledby="retained-title">
      <h2 id="retained-title">What you’ve retained</h2>
      <p v-if="!hasRetained" class="muted note">
        Play a few rounds or study a deck, and your records and known cards show up here.
      </p>
      <div v-else class="panels">
        <div v-if="records.length > 0" class="panel">
          <h3>Records</h3>
          <dl class="records">
            <div v-for="r in records" :key="r.game.id">
              <dt>{{ r.game.name }}</dt>
              <dd class="mono">{{ r.headline }}</dd>
            </div>
          </dl>
        </div>
        <div v-if="accuracy !== null" class="panel">
          <h3>Recall this week</h3>
          <p class="big mono">{{ Math.round(accuracy * 100) }}%</p>
          <p class="muted small">average accuracy, last 7 days</p>
        </div>
        <div v-if="retained.total > 0" class="panel">
          <h3>Cards known well</h3>
          <p class="big mono">
            {{ retained.known }}<span class="muted of"> / {{ retained.total }}</span>
          </p>
          <template v-if="retained.shaky.length > 0">
            <p class="muted small">Worth another look:</p>
            <ul class="shaky">
              <li v-for="(c, i) in retained.shaky" :key="i">
                <RouterLink :to="{ name: 'deck', params: { deckId: c.deckId } }"
                  >{{ c.input }} → {{ c.output }}</RouterLink
                >
              </li>
            </ul>
          </template>
        </div>
      </div>
      <RouterLink v-if="hasRetained" class="more" :to="{ name: 'stats' }">All stats →</RouterLink>
    </section>
  </div>
</template>

<style scoped>
.home {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
  padding-block: var(--space-3) var(--space-6);
}
.home p,
.home ul,
.home ol,
.home dl,
.home dd {
  margin: 0;
  padding: 0;
}
.home ul,
.home ol {
  list-style: none;
}
.accent {
  color: var(--accent);
}
.small,
.note {
  font-size: var(--text-sm);
}

/* ---------- top bar ---------- */
.top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2) var(--space-4);
}
.brand {
  font-size: var(--text-lg);
}
.links {
  display: flex;
  gap: var(--space-1);
}
.links a {
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-sm);
  color: var(--text-muted);
  text-decoration: none;
}
.links a:hover {
  color: var(--text);
  background: var(--surface);
}

/* ---------- today ---------- */
.today {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-5);
  padding: var(--space-5);
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: calc(var(--radius) * 1.5);
}
.today-main {
  flex: 1 1 18rem;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-3);
}
.lead {
  font-size: clamp(1.5rem, 5vw, 2.25rem);
  font-weight: 700;
  line-height: 1.15;
  letter-spacing: -0.02em;
  text-wrap: balance;
}
.today-main .muted {
  max-width: 34rem;
}
.continue {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-5);
  border-radius: var(--radius);
  background: var(--accent);
  color: var(--bg);
  font-weight: 700;
  text-decoration: none;
  transition: filter var(--transition);
}
.continue:hover {
  filter: brightness(1.1);
}
.session {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}
.end-session {
  padding: var(--space-1) var(--space-3);
  font-size: var(--text-sm);
}
.week {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}
.days {
  display: flex;
  gap: var(--space-2);
}
.days li {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
}
.dot {
  width: 1.75rem;
  height: 1.75rem;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--bg);
}
.active .dot {
  background: var(--accent);
  border-color: var(--accent);
}
.current .dot {
  outline: 1px solid var(--text-muted);
  outline-offset: 2px;
}
.letter {
  font-size: 0.75rem;
  color: var(--text-muted);
}
.streak {
  font-size: var(--text-sm);
}
.streak strong {
  color: var(--text);
}

/* ---------- sections ---------- */
.games,
.modules,
.retained {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}
h2 {
  font-size: var(--text-xl);
  letter-spacing: -0.01em;
}
h3 {
  font-size: var(--text-md);
  color: var(--text-muted);
  font-weight: 600;
}
.modules .note,
.retained > .note {
  margin-top: calc(var(--space-3) * -1);
}
.group {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}
.group + .group {
  margin-top: var(--space-3);
}
[data-section='numbers'] {
  --tint: var(--section-numbers);
}
[data-section='words'] {
  --tint: var(--section-words);
}
[data-section='places'] {
  --tint: var(--section-places);
}
[data-section='sequences'] {
  --tint: var(--section-sequences);
}
[data-section='modules'] {
  --tint: var(--section-modules);
}

/* ---------- tiles: rows on a phone, a grid on bigger screens ---------- */
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 15.5rem), 1fr));
  gap: var(--space-3);
}
.tile {
  height: 100%;
  display: flex;
  gap: var(--space-3);
  padding: var(--space-4);
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  color: var(--text);
  text-decoration: none;
  transition:
    border-color var(--transition),
    background var(--transition);
}
.tile:hover {
  border-color: var(--tint);
  background: var(--surface-raised);
}
.icon {
  color: var(--tint);
}
.body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}
.name {
  font-weight: 600;
  overflow-wrap: anywhere;
}
.tagline {
  flex: 1;
  font-size: var(--text-sm);
  line-height: 1.4;
}
.headline {
  margin-top: var(--space-1);
  font-size: var(--text-sm);
  color: var(--accent);
}
.headline.muted {
  color: var(--text-muted);
}
/* on a phone, "not played" on every row is only noise */
@media (max-width: 40rem) {
  .headline.muted {
    display: none;
  }
}
.tile.new {
  align-items: center;
  justify-content: center;
  background: none;
  border-style: dashed;
  color: var(--text-muted);
}
.tile.new:hover {
  color: var(--text);
}
.meter {
  height: 4px;
  margin-top: var(--space-2);
  border-radius: 2px;
  background: var(--border);
  overflow: hidden;
}
.meter span {
  display: block;
  height: 100%;
  background: var(--tint);
}

/* ---------- retained ---------- */
.panels {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 15.5rem), 1fr));
  gap: var(--space-3);
  align-items: start;
}
.panel {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--space-4);
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
}
.records > div {
  display: flex;
  justify-content: space-between;
  gap: var(--space-3);
  padding-block: var(--space-2);
}
.records > div + div {
  border-top: 1px solid var(--border);
}
.records dd {
  font-size: var(--text-sm);
  color: var(--accent);
  text-align: right;
}
.big {
  font-size: 2.25rem;
  font-weight: 700;
  line-height: 1.1;
}
.of {
  font-size: var(--text-lg);
  font-weight: 400;
}
.shaky {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  font-size: var(--text-sm);
}
.shaky a {
  color: var(--text);
}
.more {
  align-self: flex-start;
}
</style>
