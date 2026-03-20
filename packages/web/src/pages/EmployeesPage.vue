<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'

import { useAuth } from '@/composables/useAuth'
import { useEmployees } from '@/composables/useEmployees'

const route = useRoute()
const auth = useAuth()
const organizationId = computed(() => route.params.organizationId as string)
const employeesState = useEmployees()
const canManageEmployees = computed(() =>
  auth.hasCurrentOrganizationAccess(organizationId.value, ['employees_manage_current']))

onMounted(async () => {
  await employeesState.loadEmployeesByOrganization(organizationId.value)
})
</script>

<template>
  <section class="page">
    <header class="page__header">
      <div>
        <h1>Сотрудники организации</h1>
        <p>Полный список кадровых карточек организации</p>
      </div>
      <RouterLink
        v-if="canManageEmployees"
        class="button"
        :to="`/organizations/${organizationId}/employees/new`"
      >
        Новый сотрудник
      </RouterLink>
    </header>

    <div v-if="employeesState.employees.value.length" class="list">
      <RouterLink
        v-for="employee in employeesState.employees.value"
        :key="employee.id"
        class="list__item"
        :to="`/organizations/${organizationId}/employees/${employee.id}`"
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

.button {
  display: inline-flex;
  align-items: center;
  padding: 10px 14px;
  border-radius: 12px;
  background: #0f172a;
  color: #ffffff;
  text-decoration: none;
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
