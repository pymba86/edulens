<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'

import EmployeesListView from '@/components/employees/EmployeesListView.vue'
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

const pageTitle = 'Сотрудники организации'
const pageSubtitle = 'Полный список кадровых карточек организации'
const detailsBasePath = computed(() => `/organizations/${organizationId.value}/employees`)
const headerActions = computed(() =>
  canManageEmployees.value
    ? [{ label: 'Новый сотрудник', to: `${detailsBasePath.value}/new` }]
    : [])
</script>

<template>
  <EmployeesListView
    :title="pageTitle"
    :subtitle="pageSubtitle"
    :employees="employeesState.employees.value"
    :details-base-path="detailsBasePath"
    :header-actions="headerActions"
  />
</template>
