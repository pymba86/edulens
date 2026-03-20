<script setup lang="ts">
import { computed } from 'vue'

import type {
  AuditLogDto,
  EmployeeAttestationDto,
  EmployeeTrainingDto,
} from '@edulens/shared'

import { formatDate, formatDateTime } from '@/utils/dates'

interface SelectOption {
  label: string
  value: string
}

interface EmployeeFormState {
  organizationId: string
  firstName: string
  lastName: string
  middleName: string
  birthDate: string
  employmentDate: string
  dismissalDate: string
  positionId: string
  specialtyId: string
  rate: number
  workloadHours: number
  isPartTime: boolean
}

interface EmployeeAttestationFormState {
  categoryCode: string
  attestedAt: string
  nextAttestationAt: string
  status: string
  documentName: string
}

interface EmployeeTrainingFormState {
  programName: string
  providerName: string
  hours: number
  completedAt: string
  nextTrainingAt: string
}

interface HeaderAction {
  label: string
  to: string
  variant?: 'primary' | 'secondary'
}

const props = defineProps<{
  isEditMode: boolean
  subtitle: string
  canManageEmployees: boolean
  canReadAudit: boolean
  employeeId?: string
  form: EmployeeFormState
  attestationForm: EmployeeAttestationFormState
  trainingForm: EmployeeTrainingFormState
  positions: SelectOption[]
  specialties: SelectOption[]
  qualificationCategories: SelectOption[]
  attestationStatusOptions: ReadonlyArray<{
    value: string
    label: string
  }>
  attestations: EmployeeAttestationDto[]
  trainings: EmployeeTrainingDto[]
  auditLogs: AuditLogDto[]
  submitError: string
  headerAction?: HeaderAction | null
  handleSubmit: () => void | Promise<void>
  handleCreateAttestation: () => void | Promise<void>
  handleDeleteAttestation: (id: string) => void | Promise<void>
  handleCreateTraining: () => void | Promise<void>
  handleDeleteTraining: (id: string) => void | Promise<void>
  getAttestationStatusLabel: (status: string) => string
  getQualificationCategoryLabel: (code: string) => string
}>()

const hasHeaderAction = computed(() => Boolean(props.headerAction))
const submitLabel = computed(() => (props.isEditMode ? 'Сохранить изменения' : 'Сохранить'))
</script>

<template>
  <section class="page">
    <header :class="['page__header', { 'page__header--with-actions': hasHeaderAction }]">
      <div>
        <h1>{{ isEditMode ? 'Редактирование сотрудника' : 'Новый сотрудник' }}</h1>
        <p>{{ subtitle }}</p>
      </div>

      <RouterLink
        v-if="headerAction"
        :class="['button', { 'button--secondary': headerAction.variant === 'secondary' }]"
        :to="headerAction.to"
      >
        {{ headerAction.label }}
      </RouterLink>
    </header>

    <form class="form-card" @submit.prevent="handleSubmit">
      <div class="grid">
        <label class="field">
          <span>Фамилия</span>
          <input v-model="form.lastName" required />
        </label>

        <label class="field">
          <span>Имя</span>
          <input v-model="form.firstName" required />
        </label>

        <label class="field">
          <span>Отчество</span>
          <input v-model="form.middleName" />
        </label>

        <label class="field">
          <span>Дата рождения</span>
          <input v-model="form.birthDate" type="date" />
        </label>

        <label class="field">
          <span>Дата приема</span>
          <input v-model="form.employmentDate" type="date" required />
        </label>

        <label class="field">
          <span>Должность</span>
          <select v-model="form.positionId" required>
            <option v-for="position in positions" :key="position.value" :value="position.value">
              {{ position.label }}
            </option>
          </select>
        </label>

        <label class="field">
          <span>Специальность</span>
          <select v-model="form.specialtyId">
            <option value="">Не указана</option>
            <option v-for="specialty in specialties" :key="specialty.value" :value="specialty.value">
              {{ specialty.label }}
            </option>
          </select>
        </label>

        <label class="field">
          <span>Ставка</span>
          <input v-model.number="form.rate" type="number" min="0" step="0.25" />
        </label>

        <label class="field">
          <span>Нагрузка</span>
          <input v-model.number="form.workloadHours" type="number" min="0" step="1" />
        </label>

        <label class="checkbox">
          <input v-model="form.isPartTime" type="checkbox" />
          <span>Совместительство</span>
        </label>
      </div>

      <p v-if="submitError" class="error">{{ submitError }}</p>

      <div class="actions">
        <button v-if="canManageEmployees" class="button" type="submit">
          {{ submitLabel }}
        </button>
      </div>
    </form>

    <section v-if="isEditMode && employeeId" class="form-card">
      <h2>Аттестации</h2>

      <form class="grid" @submit.prevent="handleCreateAttestation">
        <label class="field">
          <span>Категория</span>
          <select v-model="attestationForm.categoryCode">
            <option v-for="category in qualificationCategories" :key="category.value" :value="category.value">
              {{ category.label }}
            </option>
          </select>
        </label>
        <label class="field">
          <span>Дата аттестации</span>
          <input v-model="attestationForm.attestedAt" type="date" />
        </label>
        <label class="field">
          <span>Следующая аттестация</span>
          <input v-model="attestationForm.nextAttestationAt" type="date" />
        </label>
        <label class="field">
          <span>Статус</span>
          <select v-model="attestationForm.status">
            <option
              v-for="status in attestationStatusOptions"
              :key="status.value"
              :value="status.value"
            >
              {{ status.label }}
            </option>
          </select>
        </label>
        <label class="field">
          <span>Документ</span>
          <input v-model="attestationForm.documentName" />
        </label>
        <div class="actions">
          <button v-if="canManageEmployees" class="button" type="submit">Добавить аттестацию</button>
        </div>
      </form>

      <div v-if="attestations.length" class="record-list">
        <article v-for="item in attestations" :key="item.id" class="record-card">
          <div class="record-card__top">
            <strong>{{ getQualificationCategoryLabel(item.categoryCode) }}</strong>
            <button
              v-if="canManageEmployees"
              class="button button--danger"
              type="button"
              @click="handleDeleteAttestation(item.id)"
            >
              Удалить
            </button>
          </div>
          <p>Аттестация: {{ formatDate(item.attestedAt) }} · Следующая: {{ formatDate(item.nextAttestationAt) }}</p>
          <small>{{ getAttestationStatusLabel(item.status) }}</small>
        </article>
      </div>
      <p v-else>Аттестации пока не добавлены.</p>
    </section>

    <section v-if="isEditMode && employeeId" class="form-card">
      <h2>Повышение квалификации</h2>

      <form class="grid" @submit.prevent="handleCreateTraining">
        <label class="field">
          <span>Программа</span>
          <input v-model="trainingForm.programName" />
        </label>
        <label class="field">
          <span>Провайдер</span>
          <input v-model="trainingForm.providerName" />
        </label>
        <label class="field">
          <span>Часы</span>
          <input v-model.number="trainingForm.hours" type="number" min="1" />
        </label>
        <label class="field">
          <span>Дата завершения</span>
          <input v-model="trainingForm.completedAt" type="date" />
        </label>
        <label class="field">
          <span>Следующее ПК</span>
          <input v-model="trainingForm.nextTrainingAt" type="date" />
        </label>
        <div class="actions">
          <button v-if="canManageEmployees" class="button" type="submit">Добавить ПК</button>
        </div>
      </form>

      <div v-if="trainings.length" class="record-list">
        <article v-for="item in trainings" :key="item.id" class="record-card">
          <div class="record-card__top">
            <strong>{{ item.programName }}</strong>
            <button
              v-if="canManageEmployees"
              class="button button--danger"
              type="button"
              @click="handleDeleteTraining(item.id)"
            >
              Удалить
            </button>
          </div>
          <p>{{ item.providerName }} · {{ item.hours }} ч.</p>
          <small>Завершено: {{ formatDate(item.completedAt) }} · Следующее: {{ formatDate(item.nextTrainingAt) }}</small>
        </article>
      </div>
      <p v-else>Записи о повышении квалификации пока не добавлены.</p>
    </section>

    <section v-if="isEditMode && employeeId && canReadAudit" class="form-card">
      <h2>Аудит сотрудника</h2>
      <div v-if="auditLogs.length" class="record-list">
        <article v-for="log in auditLogs" :key="log.id" class="record-card">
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

.page__header--with-actions {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: center;
}

.page__header p {
  margin: 6px 0 0;
  color: #64748b;
}

.form-card {
  padding: 24px;
  background: #ffffff;
  border: 1px solid #dbe4ee;
  border-radius: 18px;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field input,
.field select {
  padding: 12px 14px;
  border: 1px solid #cbd5e1;
  border-radius: 12px;
}

.checkbox {
  display: flex;
  align-items: center;
  gap: 10px;
  padding-top: 28px;
}

.actions {
  margin-top: 20px;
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

.record-card__top {
  display: flex;
  justify-content: space-between;
  gap: 12px;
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

.button--danger {
  background: #b91c1c;
}

.error {
  margin-top: 16px;
  color: #b91c1c;
}
</style>
