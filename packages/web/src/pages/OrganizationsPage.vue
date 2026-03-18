<script setup lang="ts">
import { onMounted } from 'vue'

import { useOrganizations } from '@/composables/useOrganizations'

const organizationsState = useOrganizations()

onMounted(async () => {
  await organizationsState.loadOrganizations()
})
</script>

<template>
  <section class="page">
    <header class="page__header">
      <div>
        <h1>Организации</h1>
        <p>Список образовательных организаций района</p>
      </div>
    </header>

    <div class="list">
      <RouterLink
        v-for="organization in organizationsState.organizations.value"
        :key="organization.id"
        class="list__item"
        :to="`/organizations/${organization.id}`"
      >
        <div>
          <strong>{{ organization.name }}</strong>
          <p>{{ organization.typeName }} · {{ organization.locality ?? 'Без населенного пункта' }}</p>
        </div>
        <span>{{ organization.isActive ? 'Активна' : 'Неактивна' }}</span>
      </RouterLink>
    </div>
  </section>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.page__header h1 {
  margin: 0;
}

.page__header p {
  margin: 6px 0 0;
  color: #64748b;
}

.list {
  display: grid;
  gap: 12px;
}

.list__item {
  display: flex;
  justify-content: space-between;
  gap: 18px;
  padding: 18px 20px;
  background: #ffffff;
  border: 1px solid #dbe4ee;
  border-radius: 16px;
  color: inherit;
  text-decoration: none;
}

.list__item p {
  margin: 6px 0 0;
  color: #64748b;
}
</style>

