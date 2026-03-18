<template>
  <section class="filter-bar">
    <slot />
  </section>
</template>

<style scoped>
.filter-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding: 16px;
  background: #f8fafc;
  border: 1px solid #dbe4ee;
  border-radius: 16px;
}
</style>

