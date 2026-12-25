<script setup lang="ts">
import { computed, onMounted, ref, useTemplateRef } from 'vue'
import { filterField } from '@/core/keyboard/filterField'
import { DIR_ARROW, KEYMAPS, parseRoute, type Dir, type MazeKeys } from './logic'

/**
 * Type a route with WASD or 1234. Other keys do nothing, and a note says so.
 * Arrow keys are blocked: they would move the caret, and the next moves would
 * land in the middle of the route.
 * The pad works by touch and never steals focus from the input.
 */
const props = withDefaults(
  defineProps<{ modelValue: string; keys: MazeKeys; maxMoves?: number }>(),
  { maxMoves: 400 },
)
const emit = defineEmits<{ 'update:modelValue': [value: string]; submit: [] }>()

const input = useTemplateRef<HTMLInputElement>('input')
onMounted(() => input.value?.focus())

const keyFor = computed(() => {
  const out = {} as Record<Dir, string>
  for (const [k, d] of Object.entries(KEYMAPS[props.keys])) out[d] = k
  return out
})
const moves = computed(() => parseRoute(props.modelValue, props.keys))

/** the last key was not a move */
const rejected = ref(false)
const keyNames = computed(() => Object.keys(KEYMAPS[props.keys]).join(' ').toUpperCase())

function onInput(e: Event) {
  const { value, dropped } = filterField(
    e.target as HTMLInputElement,
    (ch) => ch.toLowerCase() in KEYMAPS[props.keys],
    props.maxMoves,
  )
  rejected.value = dropped && value.length < props.maxMoves
  emit('update:modelValue', value.toLowerCase())
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Enter') {
    e.preventDefault()
    if (!e.repeat) emit('submit')
  } else if (e.key.startsWith('Arrow')) {
    e.preventDefault()
    rejected.value = true
  }
}

function add(d: Dir) {
  rejected.value = false
  if (props.modelValue.length >= props.maxMoves) return
  emit('update:modelValue', props.modelValue + keyFor.value[d])
}
function back() {
  emit('update:modelValue', props.modelValue.slice(0, -1))
}

const pad: { dir: Dir; cls: string }[] = [
  { dir: 'up', cls: 'pad-up' },
  { dir: 'left', cls: 'pad-left' },
  { dir: 'down', cls: 'pad-down' },
  { dir: 'right', cls: 'pad-right' },
]
</script>

<template>
  <div class="route-input">
    <label class="field">
      <span class="muted label">Your route</span>
      <input
        ref="input"
        class="route mono"
        :maxlength="maxMoves"
        type="text"
        :inputmode="keys === '1234' ? 'numeric' : 'text'"
        :value="modelValue"
        autocomplete="off"
        autocapitalize="off"
        autocorrect="off"
        spellcheck="false"
        @input="onInput"
        @keydown="onKeydown"
      />
    </label>
    <p class="note" role="status">
      <template v-if="rejected">Only {{ keyNames }} count</template>
    </p>
    <p class="arrows mono" aria-live="polite">
      <span v-for="(m, i) in moves" :key="i" class="arrow">{{ DIR_ARROW[m] }}</span>
      <span v-if="moves.length === 0" class="muted">no moves yet</span>
    </p>
    <div class="pad">
      <button
        v-for="p in pad"
        :key="p.dir"
        type="button"
        :class="p.cls"
        :aria-label="`${p.dir} (${keyFor[p.dir]})`"
        @pointerdown.prevent
        @click="add(p.dir)"
      >
        {{ DIR_ARROW[p.dir] }} <small class="muted">{{ keyFor[p.dir] }}</small>
      </button>
      <button
        type="button"
        class="pad-back"
        aria-label="Undo last move"
        @pointerdown.prevent
        @click="back"
      >
        ⌫
      </button>
      <button
        type="button"
        class="pad-ok primary"
        aria-label="Check route"
        @pointerdown.prevent
        @click="emit('submit')"
      >
        ✓
      </button>
    </div>
  </div>
</template>

<style scoped>
.route-input {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-3);
}
.field {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}
.label {
  font-size: var(--text-sm);
}
.route {
  width: 100%;
  font-size: var(--text-xl);
  letter-spacing: 0.15em;
  text-align: center;
  padding: var(--space-3);
}
.note {
  min-height: 1.5em;
  margin: 0;
  font-size: var(--text-sm);
  color: var(--warning);
}
.arrows {
  min-height: 1.75rem;
  margin: 0;
  font-size: var(--text-lg);
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.15em;
  word-break: break-all;
}
.arrow {
  color: var(--accent);
}
.pad {
  display: grid;
  grid-template-columns: repeat(3, 3.5rem);
  grid-template-areas:
    'back up ok'
    'left down right';
  gap: var(--space-2);
}
.pad button {
  height: 3rem;
  padding: 0;
  white-space: nowrap;
  font-size: var(--text-lg);
  touch-action: manipulation;
}
.pad small {
  font-size: var(--text-sm);
}
.pad-up {
  grid-area: up;
}
.pad-left {
  grid-area: left;
}
.pad-down {
  grid-area: down;
}
.pad-right {
  grid-area: right;
}
.pad-back {
  grid-area: back;
}
.pad-ok {
  grid-area: ok;
}
</style>
