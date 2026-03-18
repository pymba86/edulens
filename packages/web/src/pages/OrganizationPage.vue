<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'

import { useEmployees } from '@/composables/useEmployees'
import { useOrganizations } from '@/composables/useOrganizations'

const route = useRoute()
const organizationId = computed(() => route.params.id as string)
const organizationsState = useOrganizations()
const employeesState = useEmployees()

onMounted(async () => {
  await Promise.all([
    organizationsState.loadOrganization(organizationId.value),
    employeesState.loadEmployeesByOrganization(organizationId.value),
  ])
})
</script>

<template>
  <section class="page">
    <header class="page__header" v-if="organizationsState.organization.value">
      <div>
        <h1>{{ organizationsState.organization.value.name }}</h1>
        <p>
          {{ organizationsState.organization.value.typeName }}
          ·
          {{ organizationsState.organization.value.locality ?? 'Без населенного пункта' }}
        </p>
      </div>

      <RouterLink class="button" :to="`/organizations/${organizationId}/employees`">
        Сотрудники
      </RouterLink>
    </header>

    <section class="panel" v-if="organizationsState.organization.value">
      <h2>Карточка организации</h2>
      <dl class="details">
        <div>
          <dt>Адрес</dt>
          <dd>{{ organizationsState.organization.value.address ?? '—' }}</dd>
        </div>
        <div>
          <dt>Статус</dt>
          <dd>{{ organizationsState.organization.value.isActive ? 'Активна' : 'Неактивна' }}</dd>
        </div>
        <div>
          <dt>Создана</dt>
          <dd>{{ organizationsState.organization.value.createdAt }}</dd>
        </div>
      </dl>
    </section>

    <section class="panel">
      <div class="panel__header">
        <h2>Сотрудники</h2>
        <RouterLink class="button" :to="`/organizations/${organizationId}/employees/new`">
          Добавить сотрудника
        </RouterLink>
      </div>

      <div v-if="employeesState.employees.value.length" class="employee-list">
        <article v-for="employee in employeesState.employees.value.slice(0, 5)" :key="employee.id" class="employee-card">
          <strong>{{ employee.fullName }}</strong>
          <p>{{ employee.positionName }}</p>
          <small>Ставка: {{ employee.rate }} · Нагрузка: {{ employee.workloadHours }}</small>
        </article>
      </div>
      <p v-else>Сотрудники пока не добавлены.</p>
    </section>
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
}

.details {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 14px;
}

.details dt {
  font-size: 0.85rem;
  color: #64748b;
}

.details dd {
  margin: 6px 0 0;
}

.employee-list {
  display: grid;
  gap: 12px;
}

.employee-card {
  padding: 16px;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  background: #f8fafc;
}

.employee-card p {
  margin: 8px 0;
}

.button {
  display: inline-flex;
  align-items: center;
  padding: 10px 14px;
  border-radius: 12px;
  background: #0f172a;
  color: #ffffff;
  text-decoration: none;
}
</style>

