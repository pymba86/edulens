<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

import { organizationReferenceApi } from '@/api/references'
import { useAudit } from '@/composables/useAudit'
import { useAuth } from '@/composables/useAuth'
import { useEmployees } from '@/composables/useEmployees'
import { useOrganizations } from '@/composables/useOrganizations'
import { useReportingPeriods } from '@/composables/useReportingPeriods'
import { useStaffing } from '@/composables/useStaffing'
import { formatDateTime } from '@/utils/dates'
import { getSubmissionStatusLabel } from '@/utils/labels'

const route = useRoute()
const organizationId = computed(() => route.params.id as string)
const auth = useAuth()
const organizationsState = useOrganizations('organization')
const employeesState = useEmployees()
const reportingPeriods = useReportingPeriods('organization')
const staffing = useStaffing()
const audit = useAudit()
const selectedPeriodId = ref('')
const positions = ref<Array<{ label: string; value: string }>>([])
const canReadEmployees = computed(() =>
  auth.hasCurrentOrganizationAccess(organizationId.value, ['employees_read_current', 'employees_manage_current']))
const canManageEmployees = computed(() =>
  auth.hasCurrentOrganizationAccess(organizationId.value, ['employees_manage_current']))
const canReadStaffing = computed(() =>
  auth.hasCurrentOrganizationAccess(organizationId.value, ['staffing_read_current', 'staffing_manage_current']))
const canManageStaffing = computed(() =>
  auth.hasCurrentOrganizationAccess(organizationId.value, ['staffing_manage_current']))
const canReadAudit = computed(() =>
  auth.hasCurrentOrganizationAccess(organizationId.value, ['audit_read_current']))
const canReadReportingPeriods = computed(() =>
  auth.hasCurrentOrganizationAccess(organizationId.value, [
    'reporting_periods_read_current',
    'reporting_periods_submit_current',
  ]))
const canSubmitForReview = computed(() =>
  auth.hasCurrentOrganizationAccess(organizationId.value, ['reporting_periods_submit_current']))

const staffingForm = reactive({
  organizationId: organizationId.value,
  reportingPeriodId: '',
  positionId: '',
  plannedUnits: 0,
  occupiedUnits: 0,
  vacancyUnits: 0,
  partTimeUnits: 0,
})

const currentSubmission = computed(() => reportingPeriods.submissions.value[0] ?? null)

const loadPeriodData = async () => {
  if (!selectedPeriodId.value || !canReadReportingPeriods.value) {
    reportingPeriods.submissions.value = []
  }

  if (!selectedPeriodId.value || !canReadStaffing.value) {
    staffing.staffingUnits.value = []
  }

  if (!selectedPeriodId.value) {
    return
  }

  staffingForm.reportingPeriodId = selectedPeriodId.value

  await Promise.all([
    canReadReportingPeriods.value
      ? reportingPeriods.loadSubmissions(selectedPeriodId.value, organizationId.value)
      : Promise.resolve(),
    canReadStaffing.value
      ? staffing.loadStaffing(organizationId.value, selectedPeriodId.value)
      : Promise.resolve(),
  ])
}

onMounted(async () => {
  await Promise.all([
    organizationsState.loadOrganization(organizationId.value),
    canReadEmployees.value
      ? employeesState.loadEmployeesByOrganization(organizationId.value)
      : Promise.resolve(),
    canReadReportingPeriods.value
      ? reportingPeriods.loadPeriods()
      : Promise.resolve(),
    canReadAudit.value
      ? audit.loadAuditLogs('organization', organizationId.value)
      : Promise.resolve(),
    canManageStaffing.value
      ? organizationReferenceApi.listPositions().then((result) => {
        positions.value = result.map((item) => ({
          label: item.name,
          value: item.id,
        }))
        staffingForm.positionId = result[0]?.id ?? ''
      })
      : Promise.resolve(),
  ])

  selectedPeriodId.value = reportingPeriods.periods.value[0]?.id ?? ''
  await loadPeriodData()
})

watch(selectedPeriodId, async () => {
  await loadPeriodData()
})

const handleSubmitForReview = async () => {
  if (!selectedPeriodId.value) {
    return
  }

  await reportingPeriods.submitPeriod(selectedPeriodId.value, organizationId.value)
  await loadPeriodData()
}

const handleCreateStaffing = async () => {
  await staffing.createStaffing({
    ...staffingForm,
    organizationId: organizationId.value,
    reportingPeriodId: selectedPeriodId.value,
    plannedUnits: Number(staffingForm.plannedUnits),
    occupiedUnits: Number(staffingForm.occupiedUnits),
    vacancyUnits: Number(staffingForm.vacancyUnits),
    partTimeUnits: Number(staffingForm.partTimeUnits),
  })
}

const handleDeleteStaffing = async (id: string) => {
  await staffing.deleteStaffing(id)
}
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
          <dd>{{ formatDateTime(organizationsState.organization.value.createdAt) }}</dd>
        </div>
      </dl>
    </section>

    <section v-if="canReadReportingPeriods" class="panel">
      <div class="panel__header">
        <h2>Отчетный период</h2>
        <select v-model="selectedPeriodId" class="select">
          <option value="">Не выбран</option>
          <option v-for="period in reportingPeriods.periods.value" :key="period.id" :value="period.id">
            {{ period.name }}
          </option>
        </select>
      </div>

      <div v-if="currentSubmission" class="status-card">
        <strong>Статус отправки: {{ getSubmissionStatusLabel(currentSubmission.status) }}</strong>
        <p>
          Отправлено: {{ formatDateTime(currentSubmission.submittedAt) }}
          · Проверено: {{ formatDateTime(currentSubmission.approvedAt) }}
        </p>
        <small>{{ currentSubmission.comment ?? 'Без комментария' }}</small>
      </div>
      <p v-else>По выбранному периоду организация еще не отправляла данные.</p>

      <button
        v-if="selectedPeriodId && canSubmitForReview"
        class="button button--inline"
        type="button"
        @click="handleSubmitForReview"
      >
        Отправить данные на проверку
      </button>
    </section>

    <section v-if="canReadEmployees" class="panel">
      <div class="panel__header">
        <h2>Сотрудники</h2>
        <RouterLink v-if="canManageEmployees" class="button" :to="`/organizations/${organizationId}/employees/new`">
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

    <section v-if="canReadStaffing" class="panel">
      <div class="panel__header">
        <h2>Штатные единицы</h2>
        <span>{{ selectedPeriodId ? 'По выбранному периоду' : 'Период не выбран' }}</span>
      </div>

      <form v-if="canManageStaffing" class="staffing-form" @submit.prevent="handleCreateStaffing">
        <label class="field">
          <span>Должность</span>
          <select v-model="staffingForm.positionId" required>
            <option v-for="position in positions" :key="position.value" :value="position.value">
              {{ position.label }}
            </option>
          </select>
        </label>
        <label class="field">
          <span>План</span>
          <input v-model.number="staffingForm.plannedUnits" type="number" min="0" step="0.25" />
        </label>
        <label class="field">
          <span>Занято</span>
          <input v-model.number="staffingForm.occupiedUnits" type="number" min="0" step="0.25" />
        </label>
        <label class="field">
          <span>Вакансии</span>
          <input v-model.number="staffingForm.vacancyUnits" type="number" min="0" step="0.25" />
        </label>
        <label class="field">
          <span>Совместители</span>
          <input v-model.number="staffingForm.partTimeUnits" type="number" min="0" step="0.25" />
        </label>
        <div class="actions">
          <button class="button" type="submit" :disabled="!selectedPeriodId">Добавить</button>
        </div>
      </form>

      <div v-if="staffing.staffingUnits.value.length" class="employee-list">
        <article v-for="unit in staffing.staffingUnits.value" :key="unit.id" class="employee-card">
          <div class="staffing-card__top">
            <strong>{{ unit.positionName }}</strong>
            <button
              v-if="canManageStaffing"
              class="button button--danger"
              type="button"
              @click="handleDeleteStaffing(unit.id)"
            >
              Удалить
            </button>
          </div>
          <p>План: {{ unit.plannedUnits }} · Занято: {{ unit.occupiedUnits }} · Вакансии: {{ unit.vacancyUnits }}</p>
          <small>Совместители: {{ unit.partTimeUnits }}</small>
        </article>
      </div>
      <p v-else>Штатные единицы по выбранному периоду пока не заполнены.</p>
    </section>

    <section v-if="canReadAudit" class="panel">
      <h2>Аудит организации</h2>
      <div v-if="audit.auditLogs.value.length" class="employee-list">
        <article v-for="log in audit.auditLogs.value" :key="log.id" class="employee-card">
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

.select,
.field input,
.field select {
  padding: 10px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 12px;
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

.status-card {
  margin-bottom: 16px;
  padding: 16px;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  background: #f8fafc;
}

.status-card p {
  margin: 8px 0;
}

.staffing-form {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 14px;
  margin-bottom: 18px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.actions {
  display: flex;
  align-items: flex-end;
}

.staffing-card__top {
  display: flex;
  justify-content: space-between;
  gap: 12px;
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

.button--inline {
  border: 0;
  cursor: pointer;
}

.button--danger {
  border: 0;
  background: #b91c1c;
  cursor: pointer;
}
</style>
