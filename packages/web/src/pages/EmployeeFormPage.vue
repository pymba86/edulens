<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'

import { useAudit } from '@/composables/useAudit'
import { organizationReferenceApi } from '@/api/references'
import EmployeeEditorView from '@/components/employees/EmployeeEditorView.vue'
import { useAuth } from '@/composables/useAuth'
import { useEmployees } from '@/composables/useEmployees'
import { toDateInputValue } from '@/utils/dates'

const router = useRouter()
const route = useRoute()
const auth = useAuth()
const employeesState = useEmployees()
const audit = useAudit()
const organizationId = computed(() => route.params.organizationId as string)
const employeeId = computed(() => route.params.employeeId as string | undefined)
const isEditMode = computed(() => Boolean(employeeId.value))
const canManageEmployees = computed(() =>
  auth.hasCurrentOrganizationAccess(organizationId.value, ['employees_manage_current']))
const canReadAudit = computed(() =>
  auth.hasCurrentOrganizationAccess(organizationId.value, ['audit_read_current']))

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
    organizationReferenceApi.listPositions(),
    organizationReferenceApi.listSpecialties(),
    organizationReferenceApi.listQualificationCategories(),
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

    await router.push(`/organizations/${organizationId.value}/employees`)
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

const pageSubtitle = computed(() =>
  isEditMode.value
    ? 'Изменение данных, аттестаций и повышения квалификации'
    : 'Создание кадровой карточки организации')

const getAttestationStatusLabel = (status: string) => attestationStatusLabels[status] ?? status
const getQualificationCategoryLabel = (code: string) => qualificationCategoryLabels.value[code] ?? code
</script>

<template>
  <EmployeeEditorView
    :is-edit-mode="isEditMode"
    :subtitle="pageSubtitle"
    :can-manage-employees="canManageEmployees"
    :can-read-audit="canReadAudit"
    :employee-id="employeeId"
    :form="form"
    :attestation-form="attestationForm"
    :training-form="trainingForm"
    :positions="positions"
    :specialties="specialties"
    :qualification-categories="qualificationCategories"
    :attestation-status-options="attestationStatusOptions"
    :attestations="employeesState.attestations.value"
    :trainings="employeesState.trainings.value"
    :audit-logs="audit.auditLogs.value"
    :submit-error="submitError"
    :handle-submit="handleSubmit"
    :handle-create-attestation="handleCreateAttestation"
    :handle-delete-attestation="handleDeleteAttestation"
    :handle-create-training="handleCreateTraining"
    :handle-delete-training="handleDeleteTraining"
    :get-attestation-status-label="getAttestationStatusLabel"
    :get-qualification-category-label="getQualificationCategoryLabel"
  />
</template>
