<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import RecallInput from '@/components/RecallInput.vue'
import ResultDiff from '@/components/ResultDiff.vue'
import TimerBar from '@/components/TimerBar.vue'
import { stepStaircase } from '@/core/difficulty/staircase'
import { useGameKeys } from '@/core/keyboard/useGameKeys'
import { createRng, type Rng } from '@/core/random/rng'
import { useCountdown } from '@/core/timing/useCountdown'
import { progressLabel } from '@/games/progress'
import type { RoundResult } from '@/games/types'
import { useStatsStore } from '@/stores/stats'
import { getPhoneFormat } from './formats'
import {
  PHONE_NUMBERS_ID,
  formatPhone,
  generatePhones,
  phoneLevelInfo,
  phoneMs,
  phoneStaircase,
  scorePhones,
  type PhoneNumbersSettings,
  type PhonesScore,
} from './logic'

const props = defineProps<{ settings: PhoneNumbersSettings; rng?: Rng }>()
const emit = defineEmits<{
  'round-complete': [result: RoundResult]
  level: [level: number | null]
}>()

type Phase = 'ready' | 'show' | 'recall' | 'result'
const RESULT_ENTER_GUARD_MS = 300

const rng = props.rng ?? createRng()
const countdown = useCountdown()
const stats = useStatsStore()

const phase = ref<Phase>('ready')
const round = ref<PhoneNumbersSettings>({ ...props.settings })
const level = ref(stats.getStaircase(PHONE_NUMBERS_ID, phoneStaircase(props.settings)).level)
/** national digits, in the order shown */
const phones = ref<string[]>([])
/** the phone on screen in one-by-one mode */
const current = ref(0)
const answers = ref<string[]>([])
const inputs = ref<({ focus(): void } | null)[]>([])
const score = ref<PhonesScore | null>(null)
const change = ref<{ from: number; to: number; streak: number } | null>(null)
let viewMs = 0
let skippedMs = 0
let recallStartedAt = 0
let resultShownAt = 0

const format = computed(() => getPhoneFormat(round.value.country))
const blank = computed(() => answers.value.every((a) => a.trim() === ''))
const single = computed(() => round.value.display === 'single')
const intro = computed(() => ({
  phones: phoneLevelInfo(level.value).phones,
  seconds: phoneMs(level.value, props.settings.timeMultiplier) / 1000,
}))
const written = (digits: string) => formatPhone(format.value, digits, round.value.notation)
/** What is on screen now: every phone, or just the current one. */
const visible = computed(() =>
  phones.value
    .map((digits, i) => ({ n: i + 1, text: written(digits) }))
    .filter((p) => !single.value || p.n === current.value + 1),
)

onMounted(() => emit('level', level.value))

async function start() {
  round.value = { ...props.settings }
  level.value = stats.getStaircase(PHONE_NUMBERS_ID, phoneStaircase(round.value)).level
  const n = phoneLevelInfo(level.value).phones
  const each = phoneMs(level.value, round.value.timeMultiplier)
  phones.value = generatePhones(rng, format.value, n, round.value.kinds)
  answers.value = phones.value.map(() => '')
  inputs.value = []
  score.value = null
  change.value = null

  viewMs = 0
  phase.value = 'show'
  // one countdown for the whole list, or one per phone
  const spans = single.value ? phones.value.map(() => each) : [n * each]
  for (const [i, ms] of spans.entries()) {
    current.value = i
    skippedMs = 0
    if ((await countdown.start(ms)) === 'cancelled') return
    viewMs += Math.round(ms - skippedMs)
  }
  phase.value = 'recall'
  recallStartedAt = performance.now()
}

/** Ends this view early; one by one, that moves on to the next phone. */
function skip() {
  skippedMs = countdown.remainingMs.value
  countdown.finishNow()
}

function onInputSubmit(i: number) {
  if (i < phones.value.length - 1)
    inputs.value[i + 1]?.focus() // synchronously, so phone keyboards stay open
  else if (!blank.value) check() // Enter on empty answers is most likely a slip
}

function check() {
  if (phase.value !== 'recall') return
  const s = scorePhones(format.value, phones.value, answers.value)
  const cfg = phoneStaircase(round.value)
  const before = stats.getStaircase(PHONE_NUMBERS_ID, cfg)
  const after = stepStaircase(before, cfg, s.success)
  stats.saveStaircase(PHONE_NUMBERS_ID, after)
  score.value = s
  change.value = { from: before.level, to: after.level, streak: after.streakRight }
  phase.value = 'result'
  resultShownAt = performance.now()
  emit('round-complete', {
    success: s.success,
    level: before.level,
    accuracy: s.accuracy,
    durationMs: Math.round(performance.now() - recallStartedAt),
    metrics: {
      phones: phones.value.length,
      correct: s.perPhone.filter((r) => r.exact).length,
      viewMs,
    },
  })
  level.value = after.level
  emit('level', after.level)
}

useGameKeys((e) => {
  if (e.key === 'Escape' && phase.value === 'show') {
    e.preventDefault() // tell GameShell not to quit
    skip()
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
  <div class="phone-numbers">
    <template v-if="phase === 'ready'">
      <p class="intro">
        <span class="mono">Level {{ level }}</span>
        <span class="muted">
          · {{ intro.phones }} {{ intro.phones === 1 ? 'phone' : 'phones' }} ·
          {{ intro.seconds.toFixed(1) }}s each</span
        >
      </p>
      <button type="button" class="primary start" @click="start">Start</button>
      <p class="hint muted">Enter to start · Esc to skip the timer</p>
    </template>

    <template v-else-if="phase === 'show'">
      <TimerBar :progress="countdown.progress.value" />
      <p v-if="single" class="hint muted">Phone {{ current + 1 }} / {{ phones.length }}</p>
      <ol class="phones">
        <li v-for="p in visible" :key="p.n">
          <span v-if="!single && phones.length > 1" class="num mono muted">{{ p.n }}</span>
          <span class="phone mono">{{ p.text }}</span>
        </li>
      </ol>
      <button type="button" class="skip" @click="skip">
        {{ single && current < phones.length - 1 ? 'Next phone' : 'Done' }}
      </button>
    </template>

    <template v-else-if="phase === 'recall'">
      <div class="answers">
        <div v-for="(_, i) in phones" :key="i" class="answer">
          <span v-if="round.notation === 'international'" class="code mono muted">{{
            format.dialCode
          }}</span>
          <RecallInput
            :ref="(el) => (inputs[i] = el as { focus(): void } | null)"
            v-model="answers[i]!"
            accept="phone"
            :label="`Phone ${i + 1}`"
            :autofocus="i === 0"
            :enterkeyhint="i < phones.length - 1 ? 'next' : 'done'"
            @submit="onInputSubmit(i)"
          />
        </div>
      </div>
      <button type="button" class="primary check" @click="check">
        {{ blank ? 'Give up' : 'Check' }}
      </button>
    </template>

    <template v-else-if="score && change">
      <ol class="results">
        <li v-for="(p, i) in phones" :key="p" :class="score.perPhone[i]!.exact ? 'right' : 'wrong'">
          <span class="mono">
            {{ written(p) }}
            <span class="mark">{{ score.perPhone[i]!.exact ? '✓' : '✗' }}</span>
          </span>
          <ResultDiff v-if="!score.perPhone[i]!.exact" :ops="score.perPhone[i]!.ops" />
        </li>
      </ol>
      <p class="verdict" :class="score.success ? 'ok' : 'bad'">
        {{ score.success ? 'All correct' : 'Not quite' }}
      </p>
      <p class="change mono">
        {{
          progressLabel(
            { ...change, upAfter: round.upAfter, max: phoneStaircase(round).max },
            score.success,
          )
        }}
      </p>
      <button type="button" class="primary next" @click="start">Next</button>
      <p class="hint muted">Enter for the next round</p>
    </template>
  </div>
</template>

<style scoped>
.phone-numbers {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-5);
  text-align: center;
}
.phone-numbers p {
  margin: 0;
}
.intro {
  font-size: var(--text-lg);
}
.hint {
  font-size: var(--text-sm);
}
ol {
  list-style: none;
  margin: 0;
  padding: 0;
}
.phones {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}
.phones li {
  display: flex;
  align-items: baseline;
  gap: var(--space-3);
}
.num {
  flex: 0 0 2ch;
  text-align: right;
  font-size: var(--text-sm);
}
/* a phone number always stays on one line */
.phone {
  font-size: clamp(1.25rem, 6vw, var(--text-xl));
  white-space: nowrap;
}
.answers {
  width: min(100%, 24rem);
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}
.answer {
  display: flex;
  align-items: flex-end;
  gap: var(--space-3);
  text-align: left;
}
.code {
  padding-block: var(--space-3);
  font-size: var(--text-lg);
}
.answer :deep(input) {
  font-size: var(--text-lg);
  letter-spacing: 0.1em;
}
.results {
  width: min(100%, 24rem);
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}
.results li {
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  font-size: var(--text-lg);
}
.results li.right {
  border-color: var(--accent-border);
}
.results li.wrong {
  border-color: var(--danger);
}
.right .mark,
.verdict.ok {
  color: var(--accent);
}
.wrong .mark,
.verdict.bad {
  color: var(--danger);
}
.results :deep(.diff) {
  font-size: var(--text-lg);
}
.change {
  color: var(--text-muted);
}
.start,
.next,
.check,
.skip {
  min-width: 8rem;
  padding: var(--space-3) var(--space-5);
}
</style>
