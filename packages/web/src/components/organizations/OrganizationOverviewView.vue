<script setup lang="ts">
import { computed } from 'vue'

import type {
  AuditLogDto,
  EmployeeListItemDto,
  OrganizationDetailsDto,
  OrganizationSubmissionDto,
  ReportingPeriodListItemDto,
  StaffingUnitDto,
} from '@edulens/shared'

import { formatDateTime } from '@/utils/dates'
import { getSubmissionStatusLabel } from '@/utils/labels'

interface SelectOption {
  label: string
  value: string
}

interface ActionLink {
  label: string
  to: string
  variant?: 'primary' | 'secondary'
}

interface OrganizationFormState {
  id: string
  name: string
  shortName: string
  organizationTypeId: string
  locality: string
  address: string
  isActive: boolean
}

interface StaffingFormState {
  organizationId: string
  reportingPeriodId: string
  positionId: string
  plannedUnits: number
  occupiedUnits: number
  vacancyUnits: number
  partTimeUnits: number
}

const props = defineProps<{
  organization: OrganizationDetailsDto | null
  feedbackType: 'success' | 'error' | ''
  feedbackMessage: string
  canManageOrganization: boolean
  canReadEmployees: boolean
  canManageEmployeeForms: boolean
  canReadStaffing: boolean
  canManageStaffing: boolean
  canManageStaffingForms: boolean
  canReadAudit: boolean
  canReadReportingPeriods: boolean
  canSubmitForReview: boolean
  showExtendedOrganizationCard: boolean
  organizationForm: OrganizationFormState
  organizationTypeOptions: SelectOption[]
  positions: SelectOption[]
  periods: ReportingPeriodListItemDto[]
  selectedPeriodId: string
  currentSubmission: OrganizationSubmissionDto | null
  employees: EmployeeListItemDto[]
  staffingForm: StaffingFormState
  staffingUnits: StaffingUnitDto[]
  auditLogs: AuditLogDto[]
  headerActions?: ReadonlyArray<ActionLink>
  employeeSectionActions?: ReadonlyArray<ActionLink>
  handleUpdateOrganization: () => void | Promise<void>
  handleSubmitForReview: () => void | Promise<void>
  handleCreateStaffing: () => void | Promise<void>
  handleDeleteStaffing: (id: string) => void | Promise<void>
}>()

const emit = defineEmits<{
  'update:selectedPeriodId': [value: string]
}>()

const organizationSubtitle = computed(() => {
  if (!props.organization) {
    return ''
  }

  return `${props.organization.typeName} · ${props.organization.locality ?? 'Без населенного пункта'}`
})

const employeePreview = computed(() => props.employees.slice(0, 5))

const handleSelectedPeriodChange = (event: Event) => {
  emit('update:selectedPeriodId', (event.target as HTMLSelectElement).value)
}
</script>

<template>
  <section class="page">
    <header v-if="organization" class="page__header">
      <div>
        <h1>{{ organization.name }}</h1>
        <p>{{ organizationSubtitle }}</p>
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

    <div v-if="feedbackMessage" :class="['feedback', `feedback--${feedbackType}`]">
      {{ feedbackMessage }}
    </div>

    <section v-if="organization" class="panel">
      <h2>Карточка организации</h2>
      <dl class="details">
        <template v-if="showExtendedOrganizationCard">
          <div>
            <dt>Полное наименование</dt>
            <dd>{{ organization.name }}</dd>
          </div>
          <div>
            <dt>Краткое наименование</dt>
            <dd>{{ organization.shortName ?? '—' }}</dd>
          </div>
          <div>
            <dt>Тип</dt>
            <dd>{{ organization.typeName }}</dd>
          </div>
        </template>
        <div>
          <dt>Адрес</dt>
          <dd>{{ organization.address ?? '—' }}</dd>
        </div>
        <div>
          <dt>Статус</dt>
          <dd>{{ organization.isActive ? 'Активна' : 'Неактивна' }}</dd>
        </div>
        <div>
          <dt>Создана</dt>
          <dd>{{ formatDateTime(organization.createdAt) }}</dd>
        </div>
      </dl>
    </section>

    <section v-if="canManageOrganization && organization" class="panel">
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
          <select v-if="organizationTypeOptions.length" v-model="organizationForm.organizationTypeId" required>
            <option v-for="item in organizationTypeOptions" :key="item.value" :value="item.value">
              {{ item.label }}
            </option>
          </select>
          <input v-else :value="organization.typeName" disabled />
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
          <button class="button" type="submit">Сохранить</button>
        </div>
      </form>
    </section>

    <section v-if="canReadReportingPeriods" class="panel">
      <div class="panel__header">
        <h2>Отчетный период</h2>
        <select class="select" :value="selectedPeriodId" @change="handleSelectedPeriodChange">
          <option value="">Не выбран</option>
          <option v-for="period in periods" :key="period.id" :value="period.id">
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
        class="button"
        type="button"
        @click="handleSubmitForReview"
      >
        Отправить данные на проверку
      </button>
    </section>

    <section v-if="canReadEmployees" class="panel">
      <div class="panel__header">
        <h2>Сотрудники</h2>
        <div v-if="employeeSectionActions?.length" class="panel__actions">
          <RouterLink
            v-for="action in employeeSectionActions"
            :key="`${action.label}-${action.to}`"
            :class="['button', { 'button--secondary': action.variant === 'secondary' }]"
            :to="action.to"
          >
            {{ action.label }}
          </RouterLink>
        </div>
      </div>

      <div v-if="employeePreview.length" class="employee-list">
        <article v-for="employee in employeePreview" :key="employee.id" class="employee-card">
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

      <div v-if="staffingUnits.length" class="employee-list">
        <article v-for="unit in staffingUnits" :key="unit.id" class="employee-card">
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
      <div v-if="auditLogs.length" class="employee-list">
        <article v-for="log in auditLogs" :key="log.id" class="employee-card">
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

.page__header p,
.employee-card p {
  margin: 6px 0 0;
  color: #64748b;
}

.page__actions,
.panel__actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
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

.form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
  margin-top: 16px;
}

.field,
.checkbox {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field--wide {
  grid-column: 1 / -1;
}

.checkbox {
  justify-content: flex-end;
}

.checkbox__control {
  display: flex;
  align-items: center;
  gap: 10px;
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

.staffing-form {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 14px;
  margin-bottom: 18px;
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
  justify-content: center;
  padding: 10px 14px;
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

.button--danger {
  background: #b91c1c;
}
</style>
