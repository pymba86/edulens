<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'

import DataTable from '@/components/DataTable.vue'
import { useEmployees } from '@/composables/useEmployees'

const route = useRoute()
const organizationId = computed(() => route.params.organizationId as string)
const employeesState = useEmployees()

onMounted(async () => {
  await employeesState.loadEmployeesByOrganization(organizationId.value)
})

const columns = [
  {
    key: 'fullName',
    label: 'ФИО',
  },
  {
    key: 'positionName',
    label: 'Должность',
  },
  {
    key: 'rate',
    label: 'Ставка',
  },
  {
    key: 'workloadHours',
    label: 'Нагрузка',
  },
]
</script>

<template>
  <section class="page">
    <header class="page__header">
      <div>
        <h1>Сотрудники организации</h1>
        <p>Полный список кадровых карточек организации</p>
      </div>
      <RouterLink class="button" :to="`/organizations/${organizationId}/employees/new`">
        Новый сотрудник
      </RouterLink>
    </header>

    <DataTable :columns="columns" :rows="employeesState.employees.value" empty-text="Сотрудники не найдены" />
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
</style>

