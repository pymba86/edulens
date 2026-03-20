<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'

import { useAdminEmployees } from '@/composables/useAdminEmployees'
import { useAuth } from '@/composables/useAuth'
import { useOrganizations } from '@/composables/useOrganizations'

const route = useRoute()
const auth = useAuth()
const organizationId = computed(() => route.params.organizationId as string)
const employeesState = useAdminEmployees()
const organizationsState = useOrganizations('admin')
const canManageEmployees = computed(() => auth.hasAllPermission('employees_manage_all'))

onMounted(async () => {
  await Promise.all([
    organizationsState.loadOrganization(organizationId.value),
    employeesState.loadEmployeesByOrganization(organizationId.value),
  ])
})
</script>

<template>
  <section class="page">
    <header class="page__header">
      <div>
        <h1>{{ organizationsState.organization.value?.name ?? 'Сотрудники организации' }}</h1>
        <p>Полный список кадровых карточек организации</p>
      </div>
      <div class="page__actions">
        <RouterLink class="button button--secondary" :to="`/admin/organizations/${organizationId}`">
          К организации
        </RouterLink>
        <RouterLink
          v-if="canManageEmployees"
          class="button"
          :to="`/admin/organizations/${organizationId}/employees/new`"
        >
          Новый сотрудник
        </RouterLink>
      </div>
    </header>

    <div v-if="employeesState.employees.value.length" class="list">
      <RouterLink
        v-for="employee in employeesState.employees.value"
        :key="employee.id"
        class="list__item"
        :to="`/admin/organizations/${organizationId}/employees/${employee.id}`"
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
