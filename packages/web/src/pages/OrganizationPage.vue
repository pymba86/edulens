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
const organizationTypes = ref<Array<{ label: string; value: string }>>([])
const feedbackType = ref<'success' | 'error' | ''>('')
const feedbackMessage = ref('')
const canManageOrganization = computed(() =>
  auth.hasCurrentOrganizationAccess(organizationId.value, ['organizations_manage_current']))
const canManageEmployeeForms = computed(() => canManageEmployees.value)
const canManageStaffingForms = computed(() => canManageStaffing.value)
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
const organizationForm = reactive({
  id: '',
  name: '',
  shortName: '',
  organizationTypeId: '',
  locality: '',
  address: '',
  isActive: true,
})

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

const clearFeedback = () => {
  feedbackType.value = ''
  feedbackMessage.value = ''
}

const setFeedback = (type: 'success' | 'error', message: string) => {
  feedbackType.value = type
  feedbackMessage.value = message
}

const syncOrganizationForm = () => {
  if (!organizationsState.organization.value) {
    return
  }

  organizationForm.id = organizationsState.organization.value.id
  organizationForm.name = organizationsState.organization.value.name
  organizationForm.shortName = organizationsState.organization.value.shortName ?? ''
  organizationForm.organizationTypeId = organizationsState.organization.value.organizationTypeId
  organizationForm.locality = organizationsState.organization.value.locality ?? ''
  organizationForm.address = organizationsState.organization.value.address ?? ''
  organizationForm.isActive = organizationsState.organization.value.isActive
}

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
    canManageOrganization.value
      ? organizationReferenceApi.listOrganizationTypes().then((result) => {
        organizationTypes.value = result.map((item) => ({
          label: item.name,
          value: item.id,
        }))
      })
      : Promise.resolve(),
    canReadEmployees.value
      ? employeesState.loadEmployeesByOrganization(organizationId.value)
      : Promise.resolve(),
    canReadReportingPeriods.value
      ? reportingPeriods.loadPeriods()
      : Promise.resolve(),
    canReadAudit.value
      ? audit.loadAuditLogs('organization', organizationId.value)
      : Promise.resolve(),
    canManageStaffingForms.value
      ? organizationReferenceApi.listPositions().then((result) => {
        positions.value = result.map((item) => ({
          label: item.name,
          value: item.id,
        }))
        staffingForm.positionId = result[0]?.id ?? ''
      })
      : Promise.resolve(),
  ])

  syncOrganizationForm()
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

const handleUpdateOrganization = async () => {
  clearFeedback()

  try {
    await organizationsState.updateOrganization(organizationId.value, {
      name: organizationForm.name,
      shortName: organizationForm.shortName || null,
      organizationTypeId: organizationForm.organizationTypeId,
      locality: organizationForm.locality || null,
      address: organizationForm.address || null,
      isActive: organizationForm.isActive,
    })
    syncOrganizationForm()
    setFeedback('success', 'Организация обновлена')
  } catch (error) {
    setFeedback('error', error instanceof Error ? error.message : 'Не удалось обновить организацию')
  }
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

      <RouterLink v-if="canReadEmployees" class="button" :to="`/organizations/${organizationId}/employees`">
        Сотрудники
      </RouterLink>
    </header>

    <div v-if="feedbackMessage" :class="['feedback', `feedback--${feedbackType}`]">
      {{ feedbackMessage }}
    </div>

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

    <section v-if="canManageOrganization && organizationsState.organization.value" class="panel">
      <h2>Редактирование организации</h2>

      <form class="form-grid" @submit.prevent="handleUpdateOrganization">
        <label class="field">
          <span>Полное наименование</span>
          <input v-model="organizationForm.name" required />
        </label>
        <label class="field">
          <span>Краткое наименование</span>
          <input v-model="organizationForm.shortName" />
        </label>
        <label class="field">
          <span>Тип организации</span>
          <select
            v-if="organizationTypes.length"
            v-model="organizationForm.organizationTypeId"
            required
          >
            <option v-for="item in organizationTypes" :key="item.value" :value="item.value">
              {{ item.label }}
            </option>
          </select>
          <input v-else :value="organizationsState.organization.value.typeName" disabled />
        </label>
        <label class="field">
          <span>Населенный пункт</span>
          <input v-model="organizationForm.locality" />
        </label>
        <label class="field field--wide">
          <span>Адрес</span>
          <input v-model="organizationForm.address" />
        </label>
        <label class="checkbox">
          <div class="checkbox__control">
            <input v-model="organizationForm.isActive" type="checkbox" />
            <span>Организация активна</span>
          </div>
        </label>
        <div class="actions">
          <button class="button button--inline" type="submit">Сохранить</button>
        </div>
      </form>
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
        <RouterLink v-if="canManageEmployeeForms" class="button" :to="`/organizations/${organizationId}/employees/new`">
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

      <form v-if="canManageStaffingForms" class="staffing-form" @submit.prevent="handleCreateStaffing">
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

.feedback {
  padding: 14px 16px;
  border-radius: 14px;
  border: 1px solid transparent;
}

.feedback--success {
  background: #ecfdf5;
  border-color: #a7f3d0;
  color: #166534;
}

.feedback--error {
  background: #fef2f2;
  border-color: #fecaca;
  color: #991b1b;
}

.panel__header {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: center;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
  margin-top: 16px;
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

.field--wide {
  grid-column: 1 / -1;
}

.checkbox {
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  gap: 8px;
}

.checkbox__control {
  display: flex;
  align-items: center;
  gap: 10px;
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
