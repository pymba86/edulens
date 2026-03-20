<script setup lang="ts">
import type { EmployeeListItemDto } from '@edulens/shared'

interface HeaderAction {
  label: string
  to: string
  variant?: 'primary' | 'secondary'
}

defineProps<{
  title: string
  subtitle: string
  employees: EmployeeListItemDto[]
  detailsBasePath: string
  headerActions?: ReadonlyArray<HeaderAction>
}>()
</script>

<template>
  <section class="page">
    <header class="page__header">
      <div>
        <h1>{{ title }}</h1>
        <p>{{ subtitle }}</p>
      </div>

      <div v-if="headerActions?.length" class="page__actions">
        <RouterLink
          v-for="action in headerActions"
          :key="`${action.label}-${action.to}`"
          :class="['button', { 'button--secondary': action.variant === 'secondary' }]"
          :to="action.to"
        >
          {{ action.label }}
        </RouterLink>
      </div>
    </header>

    <div v-if="employees.length" class="list">
      <RouterLink
        v-for="employee in employees"
        :key="employee.id"
        class="list__item"
        :to="`${detailsBasePath}/${employee.id}`"
      >
        <div>
          <strong>{{ employee.fullName }}</strong>
          <p>{{ employee.positionName }}</p>
        </div>
        <small>Ставка: {{ employee.rate }} · Нагрузка: {{ employee.workloadHours }}</small>
      </RouterLink>
    </div>
    <p v-else>Сотрудники не найдены.</p>
  </section>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.page__header {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: center;
}

.page__header p {
  margin: 6px 0 0;
  color: #64748b;
}

.page__actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 10px 14px;
  border-radius: 12px;
  background: #0f172a;
  color: #ffffff;
  text-decoration: none;
}

.button--secondary {
  background: #e2e8f0;
  color: #0f172a;
}

.list {
  display: grid;
  gap: 12px;
}

.list__item {
  display: flex;
  justify-content: space-between;
  gap: 16px;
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
