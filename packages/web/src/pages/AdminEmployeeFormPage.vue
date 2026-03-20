<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'

import { globalReferenceApi } from '@/api/references'
import { useAdminAudit } from '@/composables/useAdminAudit'
import { useAdminEmployees } from '@/composables/useAdminEmployees'
import { useAuth } from '@/composables/useAuth'
import { useOrganizations } from '@/composables/useOrganizations'
import { formatDate, formatDateTime, toDateInputValue } from '@/utils/dates'

const router = useRouter()
const route = useRoute()
const auth = useAuth()
const employeesState = useAdminEmployees()
const organizationsState = useOrganizations('admin')
const audit = useAdminAudit()
const organizationId = computed(() => route.params.organizationId as string)
const employeeId = computed(() => route.params.employeeId as string | undefined)
const isEditMode = computed(() => Boolean(employeeId.value))
const canManageEmployees = computed(() => auth.hasAllPermission('employees_manage_all'))
const canReadAudit = computed(() => auth.hasAllPermission('audit_read_all'))

const positions = ref<Array<{ label: string; value: string }>>([])
const specialties = ref<Array<{ label: string; value: string }>>([])
const qualificationCategories = ref<Array<{ label: string; value: string }>>([])
const qualificationCategoryLabels = ref<Record<string, string>>({})
const attestationStatusOptions = [
  { value: 'active', label: 'Действует' },
  { value: 'expiring', label: 'Истекает' },
  { value: 'expired', label: 'Просрочена' },
] as const
const attestationStatusLabels = Object.fromEntries(
  attestationStatusOptions.map((item) => [item.value, item.label]),
) as Record<string, string>

const form = reactive({
  organizationId: organizationId.value,
  firstName: '',
  lastName: '',
  middleName: '',
  birthDate: '',
  employmentDate: toDateInputValue(),
  dismissalDate: '',
  positionId: '',
  specialtyId: '',
  rate: 1,
  workloadHours: 18,
  isPartTime: false,
})

const attestationForm = reactive({
  categoryCode: 'first',
  attestedAt: toDateInputValue(),
  nextAttestationAt: '',
  status: 'active',
  documentName: '',
})

const trainingForm = reactive({
  programName: '',
  providerName: '',
  hours: 72,
  completedAt: toDateInputValue(),
  nextTrainingAt: '',
})

const submitError = ref('')

onMounted(async () => {
  const [loadedPositions, loadedSpecialties, loadedQualificationCategories] = await Promise.all([
    globalReferenceApi.listPositions(),
    globalReferenceApi.listSpecialties(),
    globalReferenceApi.listQualificationCategories(),
    organizationsState.loadOrganization(organizationId.value),
  ])

  positions.value = loadedPositions.map((item) => ({
    label: item.name,
    value: item.id,
  }))
  specialties.value = loadedSpecialties.map((item) => ({
    label: item.name,
    value: item.id,
  }))
  qualificationCategories.value = loadedQualificationCategories.map((item) => ({
    label: item.name,
    value: item.code,
  }))
  qualificationCategoryLabels.value = Object.fromEntries(
    loadedQualificationCategories.map((item) => [item.code, item.name]),
  )

  form.positionId = loadedPositions[0]?.id ?? ''
  form.specialtyId = loadedSpecialties[0]?.id ?? ''
  attestationForm.categoryCode = loadedQualificationCategories[0]?.code ?? attestationForm.categoryCode

  if (employeeId.value) {
    await Promise.all([
      employeesState.loadEmployee(employeeId.value),
      employeesState.loadAttestations(employeeId.value),
      employeesState.loadTrainings(employeeId.value),
      canReadAudit.value ? audit.loadAuditLogs('employee', employeeId.value) : Promise.resolve(),
    ])

    if (employeesState.employee.value) {
      form.organizationId = employeesState.employee.value.organizationId
      form.firstName = employeesState.employee.value.firstName
      form.lastName = employeesState.employee.value.lastName
      form.middleName = employeesState.employee.value.middleName ?? ''
      form.birthDate = employeesState.employee.value.birthDate
        ? toDateInputValue(employeesState.employee.value.birthDate)
        : ''
      form.employmentDate = toDateInputValue(employeesState.employee.value.employmentDate)
      form.dismissalDate = employeesState.employee.value.dismissalDate
        ? toDateInputValue(employeesState.employee.value.dismissalDate)
        : ''
      form.positionId = employeesState.employee.value.positionId
      form.specialtyId = employeesState.employee.value.specialtyId ?? ''
      form.rate = employeesState.employee.value.rate
      form.workloadHours = employeesState.employee.value.workloadHours
      form.isPartTime = employeesState.employee.value.isPartTime
    }
  }
})

const handleSubmit = async () => {
  submitError.value = ''

  try {
    if (employeeId.value) {
      await employeesState.updateEmployee(employeeId.value, {
        organizationId: form.organizationId,
        firstName: form.firstName,
        lastName: form.lastName,
        middleName: form.middleName || null,
        birthDate: form.birthDate || null,
        employmentDate: form.employmentDate,
        dismissalDate: form.dismissalDate || null,
        positionId: form.positionId,
        specialtyId: form.specialtyId || null,
        rate: Number(form.rate),
        workloadHours: Number(form.workloadHours),
        isPartTime: form.isPartTime,
      })
    } else {
      await employeesState.createEmployee({
        organizationId: form.organizationId,
        firstName: form.firstName,
        lastName: form.lastName,
        middleName: form.middleName || null,
        birthDate: form.birthDate || null,
        employmentDate: form.employmentDate,
        dismissalDate: form.dismissalDate || null,
        positionId: form.positionId,
        specialtyId: form.specialtyId || null,
        rate: Number(form.rate),
        workloadHours: Number(form.workloadHours),
        isPartTime: form.isPartTime,
      })
    }

    await router.push(`/admin/organizations/${organizationId.value}/employees`)
  } catch (error) {
    submitError.value = error instanceof Error ? error.message : 'Не удалось сохранить сотрудника'
  }
}

const handleCreateAttestation = async () => {
  if (!employeeId.value) {
    return
  }

  await employeesState.createAttestation(employeeId.value, {
    categoryCode: attestationForm.categoryCode,
    attestedAt: attestationForm.attestedAt,
    nextAttestationAt: attestationForm.nextAttestationAt || null,
    status: attestationForm.status,
    documentName: attestationForm.documentName || null,
  })
}

const handleDeleteAttestation = async (id: string) => {
  if (!employeeId.value) {
    return
  }

  await employeesState.deleteAttestation(employeeId.value, id)
}

const handleCreateTraining = async () => {
  if (!employeeId.value) {
    return
  }

  await employeesState.createTraining(employeeId.value, {
    programName: trainingForm.programName,
    providerName: trainingForm.providerName,
    hours: Number(trainingForm.hours),
    completedAt: trainingForm.completedAt,
    nextTrainingAt: trainingForm.nextTrainingAt || null,
  })
}

const handleDeleteTraining = async (id: string) => {
  if (!employeeId.value) {
    return
  }

  await employeesState.deleteTraining(employeeId.value, id)
}

const getAttestationStatusLabel = (status: string) => attestationStatusLabels[status] ?? status
const getQualificationCategoryLabel = (code: string) => qualificationCategoryLabels.value[code] ?? code
</script>

<template>
  <section class="page">
    <header class="page__header">
      <div>
        <h1>{{ isEditMode ? 'Карточка сотрудника' : 'Новый сотрудник' }}</h1>
        <p>
          {{ organizationsState.organization.value?.name ?? 'Организация' }}
          ·
          {{ isEditMode ? 'Редактирование данных, аттестаций и повышения квалификации' : 'Создание кадровой карточки' }}
        </p>
      </div>
      <RouterLink class="button button--secondary" :to="`/admin/organizations/${organizationId}/employees`">
        К списку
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
          {{ isEditMode ? 'Сохранить изменения' : 'Сохранить' }}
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

      <div v-if="employeesState.attestations.value.length" class="record-list">
        <article v-for="item in employeesState.attestations.value" :key="item.id" class="record-card">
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

      <div v-if="employeesState.trainings.value.length" class="record-list">
        <article v-for="item in employeesState.trainings.value" :key="item.id" class="record-card">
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
