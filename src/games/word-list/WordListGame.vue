<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue'
import TimerBar from '@/components/TimerBar.vue'
import { stepThreeZone } from '@/core/difficulty/staircase'
import { useGameKeys } from '@/core/keyboard/useGameKeys'
import { createRng, type Rng } from '@/core/random/rng'
import type { SeqResult } from '@/core/scoring/align'
import { useCountdown } from '@/core/timing/useCountdown'
import { progressLabel } from '@/games/progress'
import type { RoundResult } from '@/games/types'
import { useStatsStore } from '@/stores/stats'
import {
  WORD_LIST_ID,
  drawWords,
  scoreWords,
  wlLevelWords,
  wlOutcome,
  wlStaircase,
  type WordListSettings,
} from './logic'
import { getWordSet } from './words'

const props = defineProps<{ settings: WordListSettings; rng?: Rng }>()
const emit = defineEmits<{
  'round-complete': [result: RoundResult]
  level: [level: number | null]
}>()

type Phase = 'ready' | 'study' | 'recall' | 'result'
const RESULT_ENTER_GUARD_MS = 300

const rng = props.rng ?? createRng()
const countdown = useCountdown()
const stats = useStatsStore()

const phase = ref<Phase>('ready')
const round = ref<WordListSettings>({ ...props.settings })
const level = ref(stats.getStaircase(WORD_LIST_ID, wlStaircase(props.settings)).level)
const words = ref<string[]>([])
const answers = ref<string[]>([])
const inputs = ref<(HTMLInputElement | null)[]>([])
const score = ref<SeqResult<string> | null>(null)
const change = ref<{ from: number; to: number; streak: number } | null>(null)
let viewMs = 0
let recallStartedAt = 0
let resultShownAt = 0

const blank = computed(() => answers.value.every((a) => a.trim() === ''))
const zone = computed(() => wlOutcome(score.value?.accuracy ?? 0))

/** One row per compared word; `pos` is its place in the list (extra words have none). */
const rows = computed(() => {
  let pos = 0
  return (score.value?.ops ?? []).map((op) => {
    switch (op.kind) {
      case 'match':
        return { pos: ++pos, ok: true, word: op.item, note: '' }
      case 'substitute':
        return { pos: ++pos, ok: false, word: op.expected, note: `you wrote “${op.actual}”` }
      case 'missing':
        return { pos: ++pos, ok: false, word: op.expected, note: 'missed' }
      case 'extra':
        return { pos: null, ok: false, word: op.actual, note: 'not here' }
    }
  })
})

onMounted(() => emit('level', level.value))

async function start() {
  round.value = { ...props.settings }
  level.value = stats.getStaircase(WORD_LIST_ID, wlStaircase(round.value)).level
  const n = wlLevelWords(level.value)
  words.value = drawWords(rng, getWordSet(round.value.language), n)
  answers.value = Array(n).fill('')
  inputs.value = []
  score.value = null
  change.value = null

  viewMs = n * round.value.secondsPerWord * 1000
  phase.value = 'study'
  if ((await countdown.start(viewMs)) === 'cancelled') return
  phase.value = 'recall'
  recallStartedAt = performance.now()
  await nextTick()
  inputs.value[0]?.focus()
}

function finishStudy() {
  // record the study time the player actually used
  viewMs = Math.round(viewMs - countdown.remainingMs.value)
  countdown.finishNow()
}

function onInputKey(e: KeyboardEvent, i: number) {
  if (e.isComposing) return
  if (e.key === 'Enter') {
    e.preventDefault()
    if (e.repeat) return
    if (i === words.value.length - 1) {
      if (!blank.value) check() // Enter on empty answers is most likely a slip
    } else inputs.value[i + 1]?.focus()
  } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault()
    inputs.value[i + (e.key === 'ArrowDown' ? 1 : -1)]?.focus()
  }
}

function check() {
  if (phase.value !== 'recall') return
  const s = scoreWords(words.value, answers.value)
  score.value = s
  const cfg = wlStaircase(round.value)
  const before = stats.getStaircase(WORD_LIST_ID, cfg)
  const after = stepThreeZone(before, cfg, zone.value)
  stats.saveStaircase(WORD_LIST_ID, after)
  change.value = { from: before.level, to: after.level, streak: after.streakRight }
  phase.value = 'result'
  resultShownAt = performance.now()
  emit('round-complete', {
    success: zone.value === 'pass',
    level: before.level,
    accuracy: s.accuracy,
    durationMs: Math.round(performance.now() - recallStartedAt),
    metrics: { words: words.value.length, correct: s.correct, viewMs },
  })
  level.value = after.level
  emit('level', after.level)
}

useGameKeys((e) => {
  if ((e.key === 'Escape' || e.key === 'Enter') && phase.value === 'study') {
    e.preventDefault()
    finishStudy()
  } else if (e.key === 'Enter' && phase.value === 'ready') {
    e.preventDefault()
    start()
  } else if (e.key === 'Enter' && phase.value === 'result') {
    e.preventDefault()
    if (performance.now() - resultShownAt < RESULT_ENTER_GUARD_MS) return
    start()
  }
})
</script>

<template>
  <div class="word-list">
    <template v-if="phase === 'ready'">
      <p class="intro">
        <span class="mono">Level {{ level }}</span>
        <span class="muted">
          · {{ wlLevelWords(level) }} words · {{ wlLevelWords(level) * settings.secondsPerWord }}s ·
          {{ getWordSet(settings.language).name }}</span
        >
      </p>
      <button type="button" class="primary start" @click="start">Start</button>
      <p class="hint muted">
        Place one image per word along your route. Case and diacritics don't matter when typing.
      </p>
    </template>

    <template v-else-if="phase === 'study'">
      <div class="study-bar">
        <TimerBar :progress="countdown.progress.value" />
        <button type="button" class="primary done" @click="finishStudy">Done</button>
      </div>
      <ol class="study">
        <li v-for="(word, i) in words" :key="word">
          <span class="num mono muted">{{ i + 1 }}</span>
          <span class="word">{{ word }}</span>
        </li>
      </ol>
    </template>

    <template v-else-if="phase === 'recall'">
      <ol class="answers">
        <li v-for="(_, i) in words" :key="i">
          <span class="num mono muted" aria-hidden="true">{{ i + 1 }}</span>
          <input
            :ref="(el) => (inputs[i] = el as HTMLInputElement | null)"
            v-model="answers[i]"
            type="text"
            :aria-label="`Word ${i + 1}`"
            autocomplete="off"
            autocapitalize="off"
            autocorrect="off"
            spellcheck="false"
            :enterkeyhint="i < words.length - 1 ? 'next' : 'done'"
            @keydown="onInputKey($event, i)"
          />
        </li>
      </ol>
      <button type="button" class="primary check" @click="check">
        {{ blank ? 'Give up' : 'Check' }}
      </button>
      <p class="hint muted">Enter = next · leave empty what you can't recall</p>
    </template>

    <template v-else-if="score && change">
      <p class="verdict" :class="zone === 'pass' ? 'ok' : 'bad'">
        {{ score.correct }} of {{ words.length }} words
      </p>
      <ol class="results">
        <li v-for="(r, i) in rows" :key="i" :class="r.ok ? 'right' : 'wrong'">
          <span class="num mono muted">{{ r.pos ?? '+' }}</span>
          <span class="word">{{ r.word }}</span>
          <span class="note">{{ r.ok ? '✓' : `✗ ${r.note}` }}</span>
        </li>
      </ol>
      <p class="change mono">
        {{
          progressLabel(
            { ...change, upAfter: round.upAfter, max: wlStaircase(round).max },
            zone === 'pass',
            { reset: zone === 'stay' },
          )
        }}
      </p>
      <button type="button" class="primary next" @click="start">Next list</button>
      <p class="hint muted">Enter for the next list · 90% passes, under 50% lowers the level</p>
    </template>
  </div>
</template>

<style scoped>
.word-list {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-4);
  text-align: center;
}
.word-list p {
  margin: 0;
}
.intro {
  font-size: var(--text-lg);
}
.hint {
  font-size: var(--text-sm);
}
/* the timer and Done stay on screen while a long list scrolls */
.study-bar {
  position: sticky;
  top: env(safe-area-inset-top, 0px);
  z-index: 1;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2);
  padding-block: var(--space-2);
  background: var(--bg);
}
ol {
  list-style: none;
  margin: 0;
  padding: 0;
  text-align: left;
}
li {
  display: flex;
  align-items: baseline;
  gap: var(--space-3);
}
.num {
  flex: 0 0 2ch;
  text-align: right;
  font-size: var(--text-sm);
}
/* columns read top to bottom, like a printed list */
.study {
  width: 100%;
  columns: 9rem;
  column-gap: var(--space-4);
}
.study li {
  break-inside: avoid;
  padding-block: var(--space-2);
}
.word {
  overflow-wrap: anywhere;
}
.study .word {
  font-size: var(--text-lg);
}
.answers,
.results {
  width: min(100%, 24rem);
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}
.answers input {
  flex: 1;
  min-width: 0;
  font-size: var(--text-md);
  padding: var(--space-2) var(--space-3);
  /* keep the field clear of the edge when focus scrolls to it */
  scroll-margin-block: var(--space-6);
}
.results li {
  padding: var(--space-2);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
}
.results li.right {
  border-color: var(--accent-border);
}
.results li.wrong {
  border-color: var(--danger);
}
.note {
  margin-left: auto;
  font-size: var(--text-sm);
  text-align: right;
  overflow-wrap: anywhere;
}
.right .note {
  color: var(--accent);
}
.wrong .note {
  color: var(--danger);
}
.verdict {
  font-size: var(--text-xl);
}
.verdict.ok {
  color: var(--accent);
}
.verdict.bad {
  color: var(--danger);
}
.change {
  color: var(--text-muted);
}
.start,
.next,
.check,
.done {
  min-width: 8rem;
  padding: var(--space-3) var(--space-5);
}
</style>
