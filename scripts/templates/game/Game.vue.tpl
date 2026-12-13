<script setup lang="ts">
/**
 * __NAME__ — the game screen. GameView wraps it in GameShell (title, quit,
 * settings drawer), so this component only draws the game itself.
 *
 * Contract (src/games/types.ts):
 *   - prop `settings`: copy it when a round starts; changes apply next round
 *   - emit `round-complete` once per finished round; never touch storage
 * Worked example: src/games/long-number/LongNumberGame.vue
 */
import { ref } from 'vue'
import RecallInput from '@/components/RecallInput.vue'
import ResultDiff from '@/components/ResultDiff.vue'
import TimerBar from '@/components/TimerBar.vue'
import { useGameKeys } from '@/core/keyboard/useGameKeys'
import { createRng, type Rng } from '@/core/random/rng'
import type { AlignResult } from '@/core/scoring/align'
import { useActiveTime } from '@/core/timing/useActiveTime'
import { useCountdown } from '@/core/timing/useCountdown'
import type { RoundResult } from '@/games/types'
import { generate__PASCAL__, score__PASCAL__, type __PASCAL__Settings } from './logic'

const props = defineProps<{ settings: __PASCAL__Settings; rng?: Rng }>()
const emit = defineEmits<{ 'round-complete': [result: RoundResult] }>()

type Phase = 'ready' | 'memorize' | 'recall' | 'result'

const rng = props.rng ?? createRng() // tests pass a seeded rng
const countdown = useCountdown() // phase timer; pauses on a hidden tab
const recallTime = useActiveTime()

const phase = ref<Phase>('ready')
const round = ref<__PASCAL__Settings>({ ...props.settings })
const target = ref('')
const answer = ref('')
const result = ref<AlignResult | null>(null)

async function start() {
  round.value = { ...props.settings } // snapshot: settings changes apply next round
  target.value = generate__PASCAL__(rng, round.value)
  answer.value = ''
  result.value = null

  phase.value = 'memorize'
  if ((await countdown.start(round.value.memorizeSeconds * 1000)) === 'cancelled') return

  phase.value = 'recall'
  recallTime.start()
}

function finish() {
  if (phase.value !== 'recall') return
  const r = score__PASCAL__(target.value, answer.value)
  result.value = r
  phase.value = 'result'
  emit('round-complete', {
    success: r.exact,
    level: null,
    accuracy: r.accuracy,
    durationMs: Math.round(recallTime.stop()),
    metrics: { length: r.expectedLength, correct: r.correct },
  })
}

useGameKeys((e) => {
  if (e.key === 'Escape' && phase.value === 'memorize') {
    e.preventDefault() // tells GameShell not to quit
    countdown.finishNow()
  } else if (e.key === 'Enter' && (phase.value === 'ready' || phase.value === 'result')) {
    e.preventDefault()
    start()
  }
})
</script>

<template>
  <div class="game">
    <template v-if="phase === 'ready'">
      <p class="muted">{{ settings.digits }} digits · {{ settings.memorizeSeconds }}s</p>
      <button type="button" class="primary start" @click="start">Start</button>
      <p class="hint muted">Enter to start · Esc to skip the timer</p>
    </template>

    <template v-else-if="phase === 'memorize'">
      <TimerBar :progress="countdown.progress.value" />
      <p class="target mono" aria-live="polite">{{ target }}</p>
    </template>

    <template v-else-if="phase === 'recall'">
      <RecallInput v-model="answer" :label="`Type the ${round.digits} digits`" @submit="finish" />
      <button type="button" class="primary" @click="finish">Finish</button>
    </template>

    <template v-else-if="result">
      <ResultDiff :ops="result.ops" />
      <p>{{ result.correct }} of {{ result.expectedLength }} correct</p>
      <button type="button" class="primary start-again" @click="start">Play again</button>
    </template>
  </div>
</template>

<style scoped>
/* Only variables from src/styles/tokens.css — no hard-coded colours. */
.game {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-5);
  text-align: center;
}
.hint {
  font-size: var(--text-sm);
}
.target {
  font-size: var(--text-display);
  word-break: break-all;
  margin: 0;
}
</style>
