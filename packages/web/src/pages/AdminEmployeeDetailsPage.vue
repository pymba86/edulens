<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'

import { globalReferenceApi } from '@/api/references'
import { useAdminAudit } from '@/composables/useAdminAudit'
import { useAdminEmployees } from '@/composables/useAdminEmployees'
import { useAuth } from '@/composables/useAuth'
import { useOrganizations } from '@/composables/useOrganizations'
import { formatDate, formatDateTime } from '@/utils/dates'

const route = useRoute()
const auth = useAuth()
const employeesState = useAdminEmployees()
const organizationsState = useOrganizations('admin')
const audit = useAdminAudit()
const organizationId = computed(() => route.params.organizationId as string)
const employeeId = computed(() => route.params.employeeId as string)
const canManageEmployees = computed(() => auth.hasAllPermission('employees_manage_all'))
const canReadAudit = computed(() => auth.hasAllPermission('audit_read_all'))
const canReadReferences = computed(() =>
  auth.hasAnyAllPermission(['references_read_all', 'references_manage_all']))
const qualificationCategoryLabels = ref<Record<string, string>>({})
const attestationStatusLabels: Record<string, string> = {
  active: 'Действует',
  expiring: 'Истекает',
  expired: 'Просрочена',
}

onMounted(async () => {
  await Promise.all([
    organizationsState.loadOrganization(organizationId.value),
    employeesState.loadEmployee(employeeId.value),
    employeesState.loadAttestations(employeeId.value),
    employeesState.loadTrainings(employeeId.value),
    canReadAudit.value ? audit.loadAuditLogs('employee', employeeId.value) : Promise.resolve(),
    canReadReferences.value
      ? globalReferenceApi.listQualificationCategories().then((items) => {
        qualificationCategoryLabels.value = Object.fromEntries(items.map((item) => [item.code, item.name]))
      })
      : Promise.resolve(),
  ])
})

const getQualificationCategoryLabel = (code: string) => qualificationCategoryLabels.value[code] ?? code
const getAttestationStatusLabel = (status: string) => attestationStatusLabels[status] ?? status
</script>

<template>
  <section class="page">
    <header class="page__header">
      <div>
        <h1>{{ employeesState.employee.value?.fullName ?? 'Карточка сотрудника' }}</h1>
        <p>
          {{ organizationsState.organization.value?.name ?? 'Организация' }}
          ·
          {{ employeesState.employee.value?.positionName ?? 'Сотрудник' }}
        </p>
      </div>

      <div class="page__actions">
        <RouterLink class="button button--secondary" :to="`/admin/organizations/${organizationId}/employees`">
          К списку
        </RouterLink>
        <RouterLink
          v-if="canManageEmployees"
          class="button"
          :to="`/admin/organizations/${organizationId}/employees/${employeeId}/edit`"
        >
          Редактировать
        </RouterLink>
      </div>
    </header>

    <section v-if="employeesState.employee.value" class="panel">
      <h2>Основные данные</h2>

      <dl class="details">
        <div>
          <dt>Фамилия</dt>
          <dd>{{ employeesState.employee.value.lastName }}</dd>
        </div>
        <div>
          <dt>Имя</dt>
          <dd>{{ employeesState.employee.value.firstName }}</dd>
        </div>
        <div>
          <dt>Отчество</dt>
          <dd>{{ employeesState.employee.value.middleName ?? '—' }}</dd>
        </div>
        <div>
          <dt>Дата рождения</dt>
          <dd>{{ formatDate(employeesState.employee.value.birthDate) }}</dd>
        </div>
        <div>
          <dt>Дата приема</dt>
          <dd>{{ formatDate(employeesState.employee.value.employmentDate) }}</dd>
        </div>
        <div>
          <dt>Дата увольнения</dt>
          <dd>{{ formatDate(employeesState.employee.value.dismissalDate) }}</dd>
        </div>
        <div>
          <dt>Должность</dt>
          <dd>{{ employeesState.employee.value.positionName }}</dd>
        </div>
        <div>
          <dt>Специальность</dt>
          <dd>{{ employeesState.employee.value.specialtyName ?? 'Не указана' }}</dd>
        </div>
        <div>
          <dt>Ставка</dt>
          <dd>{{ employeesState.employee.value.rate }}</dd>
        </div>
        <div>
          <dt>Нагрузка</dt>
          <dd>{{ employeesState.employee.value.workloadHours }}</dd>
        </div>
        <div>
          <dt>Совместительство</dt>
          <dd>{{ employeesState.employee.value.isPartTime ? 'Да' : 'Нет' }}</dd>
        </div>
        <div>
          <dt>Создана</dt>
          <dd>{{ formatDateTime(employeesState.employee.value.createdAt) }}</dd>
        </div>
        <div>
          <dt>Обновлена</dt>
          <dd>{{ formatDateTime(employeesState.employee.value.updatedAt) }}</dd>
        </div>
      </dl>
    </section>

    <section class="panel">
      <h2>Аттестации</h2>

      <div v-if="employeesState.attestations.value.length" class="record-list">
        <article v-for="item in employeesState.attestations.value" :key="item.id" class="record-card">
          <strong>{{ getQualificationCategoryLabel(item.categoryCode) }}</strong>
          <p>Аттестация: {{ formatDate(item.attestedAt) }} · Следующая: {{ formatDate(item.nextAttestationAt) }}</p>
          <small>{{ getAttestationStatusLabel(item.status) }}</small>
        </article>
      </div>
      <p v-else>Аттестации пока не добавлены.</p>
    </section>

    <section class="panel">
      <h2>Повышение квалификации</h2>

      <div v-if="employeesState.trainings.value.length" class="record-list">
        <article v-for="item in employeesState.trainings.value" :key="item.id" class="record-card">
          <strong>{{ item.programName }}</strong>
          <p>{{ item.providerName }} · {{ item.hours }} ч.</p>
          <small>Завершено: {{ formatDate(item.completedAt) }} · Следующее: {{ formatDate(item.nextTrainingAt) }}</small>
        </article>
      </div>
      <p v-else>Записи о повышении квалификации пока не добавлены.</p>
    </section>

    <section v-if="canReadAudit" class="panel">
      <h2>Аудит сотрудника</h2>

      <div v-if="audit.auditLogs.value.length" class="record-list">
        <article v-for="log in audit.auditLogs.value" :key="log.id" class="record-card">
          <strong>{{ log.action }}</strong>
          <p>{{ log.userName ?? 'Система' }} · {{ formatDateTime(log.createdAt) }}</p>
          <small>{{ log.entityType }}</small>
        </article>
      </div>
      <p v-else>История изменений пока пуста.</p>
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

.page__actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.panel {
  padding: 24px;
  background: #ffffff;
  border: 1px solid #dbe4ee;
  border-radius: 18px;
}

.details {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 14px;
  margin-top: 16px;
}

.details dt {
  font-size: 0.85rem;
  color: #64748b;
}

.details dd {
  margin: 6px 0 0;
}

.record-list {
  display: grid;
  gap: 12px;
  margin-top: 16px;
}

.record-card {
  padding: 16px;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  background: #f8fafc;
}

.record-card p {
  margin: 8px 0;
}

.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 12px 16px;
  border: 0;
  border-radius: 12px;
  background: #0f172a;
  color: #ffffff;
  text-decoration: none;
  cursor: pointer;
}

.button--secondary {
  background: #e2e8f0;
  color: #0f172a;
}
</style>
