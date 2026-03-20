<script setup lang="ts">
defineProps<{
  title: string
  description?: string
  emptyText: string
  hasItems: boolean
  listVariant?: 'auto' | 'stacked'
}>()
</script>

<template>
  <section class="panel">
    <div class="panel__header">
      <div>
        <h2>{{ title }}</h2>
        <p v-if="description">{{ description }}</p>
      </div>

      <slot name="header-actions" />
    </div>

    <slot name="form" />

    <div v-if="hasItems" :class="['reference-list', { 'reference-list--stacked': listVariant === 'stacked' }]">
      <slot />
    </div>
    <p v-else class="empty">{{ emptyText }}</p>
  </section>
</template>

<style scoped>
.panel {
  padding: 20px;
  background: #ffffff;
  border: 1px solid #dbe4ee;
  border-radius: 18px;
}

.panel__header {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: center;
  margin-bottom: 16px;
}

.panel__header p,
.empty {
  margin: 6px 0 0;
  color: #64748b;
}

.reference-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 16px;
}

.reference-list--stacked {
  grid-template-columns: 1fr;
  gap: 12px;
}
</style>
