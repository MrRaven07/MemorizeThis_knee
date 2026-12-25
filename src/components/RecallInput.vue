<script setup lang="ts">
import { computed, onMounted, ref, useTemplateRef } from 'vue'
import { filterField } from '@/core/keyboard/filterField'

/**
 * Big monospace answer field. Enter submits (a held Enter doesn't). Opens the
 * number keyboard on phones by default, and then takes digits and spaces only:
 * anything else is dropped as it is typed, so it can't count as a mistake.
 */
const props = withDefaults(
  defineProps<{
    modelValue: string
    label: string
    inputmode?: 'numeric' | 'text'
    /** what may be typed; follows `inputmode` when left out */
    accept?: 'digits' | 'phone' | 'any'
    maxChars?: number
    placeholder?: string
    /** focus on mount (turn off for all but the first of several inputs) */
    autofocus?: boolean
    autocapitalize?: 'off' | 'characters'
    enterkeyhint?: 'done' | 'next' | 'go'
    /** keeps focus (and the phone keyboard) but blocks typing */
    readonly?: boolean
  }>(),
  {
    inputmode: 'numeric',
    accept: undefined,
    maxChars: 400,
    placeholder: '',
    autofocus: true,
    autocapitalize: 'off',
    enterkeyhint: 'done',
    readonly: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  submit: []
}>()

const input = useTemplateRef<HTMLInputElement>('input')
onMounted(() => {
  if (props.autofocus) input.value?.focus()
})

defineExpose({ focus: () => input.value?.focus() })

const ALLOWED = { digits: /[\d\s]/, phone: /[\d\s+().-]/, any: /[^]/u }
const kind = computed(() => props.accept ?? (props.inputmode === 'numeric' ? 'digits' : 'any'))
/** the last thing typed was dropped */
const rejected = ref(false)

function onInput(e: Event) {
  const { value, dropped } = filterField(
    e.target as HTMLInputElement,
    (ch) => ALLOWED[kind.value].test(ch),
    props.maxChars,
  )
  rejected.value = dropped && value.length < props.maxChars
  emit('update:modelValue', value)
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Enter') {
    e.preventDefault()
    if (!e.repeat) emit('submit')
  }
}
</script>

<template>
  <label class="recall">
    <span class="label muted"
      >{{ label
      }}<span v-if="rejected && kind !== 'any'" class="rejected" role="status">
        · digits only</span
      ></span
    >
    <input
      ref="input"
      class="mono"
      type="text"
      :inputmode="inputmode"
      :placeholder="placeholder"
      :value="modelValue"
      autocomplete="off"
      :autocapitalize="autocapitalize"
      :enterkeyhint="enterkeyhint"
      :readonly="readonly || undefined"
      autocorrect="off"
      spellcheck="false"
      @input="onInput"
      @keydown="onKeydown"
    />
  </label>
</template>

<style scoped>
.recall {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  width: 100%;
}
.label {
  font-size: var(--text-sm);
}
.rejected {
  color: var(--warning);
}
input {
  width: 100%;
  font-size: var(--text-xl);
  letter-spacing: 0.15em;
  text-align: center;
  padding: var(--space-3);
}
</style>
