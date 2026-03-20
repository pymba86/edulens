<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

import { organizationReferenceApi } from '@/api/references'
import OrganizationOverviewView from '@/components/organizations/OrganizationOverviewView.vue'
import { useAudit } from '@/composables/useAudit'
import { useAuth } from '@/composables/useAuth'
import { useEmployees } from '@/composables/useEmployees'
import { useOrganizations } from '@/composables/useOrganizations'
import { useReportingPeriods } from '@/composables/useReportingPeriods'
import { useStaffing } from '@/composables/useStaffing'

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

const headerActions = computed(() =>
  canReadEmployees.value
    ? [{ label: 'Сотрудники', to: `/organizations/${organizationId.value}/employees` }]
    : [])

const employeeSectionActions = computed(() =>
  canManageEmployeeForms.value
    ? [{ label: 'Добавить сотрудника', to: `/organizations/${organizationId.value}/employees/new` }]
    : [])
</script>

<template>
  <OrganizationOverviewView
    v-model:selected-period-id="selectedPeriodId"
    :organization="organizationsState.organization.value"
    :feedback-type="feedbackType"
    :feedback-message="feedbackMessage"
    :can-manage-organization="canManageOrganization"
    :can-read-employees="canReadEmployees"
    :can-manage-employee-forms="canManageEmployeeForms"
    :can-read-staffing="canReadStaffing"
    :can-manage-staffing="canManageStaffing"
    :can-manage-staffing-forms="canManageStaffingForms"
    :can-read-audit="canReadAudit"
    :can-read-reporting-periods="canReadReportingPeriods"
    :can-submit-for-review="canSubmitForReview"
    :show-extended-organization-card="false"
    :organization-form="organizationForm"
    :organization-type-options="organizationTypes"
    :positions="positions"
    :periods="reportingPeriods.periods.value"
    :current-submission="currentSubmission"
    :employees="employeesState.employees.value"
    :staffing-form="staffingForm"
    :staffing-units="staffing.staffingUnits.value"
    :audit-logs="audit.auditLogs.value"
    :header-actions="headerActions"
    :employee-section-actions="employeeSectionActions"
    :handle-update-organization="handleUpdateOrganization"
    :handle-submit-for-review="handleSubmitForReview"
    :handle-create-staffing="handleCreateStaffing"
    :handle-delete-staffing="handleDeleteStaffing"
  />
</template>
