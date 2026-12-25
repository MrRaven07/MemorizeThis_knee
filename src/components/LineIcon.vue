<script setup lang="ts">
/** A 24×24 outline icon. Decorative: the text next to it carries the meaning. */
defineProps<{ path: string }>()
</script>

<template>
  <svg class="line-icon" viewBox="0 0 24 24" aria-hidden="true">
    <path :d="path" />
  </svg>
</template>

<style scoped>
.line-icon {
  width: 1.5rem;
  height: 1.5rem;
  flex-shrink: 0;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.75;
  stroke-linecap: round;
  stroke-linejoin: round;
}
</style>
