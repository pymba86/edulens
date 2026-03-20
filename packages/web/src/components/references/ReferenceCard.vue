<script setup lang="ts">
import { computed, useSlots } from 'vue'

withDefaults(defineProps<{
  variant?: 'split' | 'stacked'
}>(), {
  variant: 'split',
})

const slots = useSlots()
const hasActions = computed(() => Boolean(slots.actions))
</script>

<template>
  <article :class="['reference-card', { 'reference-card--stacked': variant === 'stacked' || !hasActions }]">
    <div class="reference-card__body">
      <slot />
    </div>
    <div v-if="hasActions" class="reference-actions">
      <slot name="actions" />
    </div>
  </article>
</template>

<style scoped>
.reference-card {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 16px;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  background: #f8fafc;
}

.reference-card--stacked {
  flex-direction: column;
}

.reference-card__body {
  min-width: 0;
}

.reference-card :deep(small) {
  display: block;
  margin-top: 6px;
  color: #475569;
}

.reference-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  align-items: center;
}

@media (max-width: 720px) {
  .reference-card {
    flex-direction: column;
  }
}
</style>
