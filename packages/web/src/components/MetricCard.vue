<script setup lang="ts">
defineProps<{
  label: string
  value: number | string
  unit?: string
}>()
</script>

<template>
  <article class="card">
    <span class="card__label">{{ label }}</span>
    <strong class="card__value">{{ value }} <small v-if="unit">{{ unit }}</small></strong>
  </article>
</template>

<style scoped>
.card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 18px;
  background: #ffffff;
  border: 1px solid #dbe4ee;
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.06);
}

.card__label {
  color: #475569;
  font-size: 0.9rem;
}

.card__value {
  color: #0f172a;
  font-size: 1.6rem;
}
</style>

