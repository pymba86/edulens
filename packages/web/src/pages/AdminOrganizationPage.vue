<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

import { globalReferenceApi } from '@/api/references'
import OrganizationOverviewView from '@/components/organizations/OrganizationOverviewView.vue'
import { useAdminAudit } from '@/composables/useAdminAudit'
import { useAdminEmployees } from '@/composables/useAdminEmployees'
import { useAdminStaffing } from '@/composables/useAdminStaffing'
import { useAuth } from '@/composables/useAuth'
import { useOrganizations } from '@/composables/useOrganizations'
import { useReportingPeriods } from '@/composables/useReportingPeriods'

const route = useRoute()
const organizationId = computed(() => route.params.id as string)
const auth = useAuth()
const organizationsState = useOrganizations('admin')
const employeesState = useAdminEmployees()
const reportingPeriods = useReportingPeriods('admin')
const staffing = useAdminStaffing()
const audit = useAdminAudit()
const selectedPeriodId = ref('')
const positions = ref<Array<{ label: string; value: string }>>([])
const feedbackType = ref<'success' | 'error' | ''>('')
const feedbackMessage = ref('')

const canManageOrganizations = computed(() => auth.hasAllPermission('organizations_manage_all'))
const canReadEmployees = computed(() => auth.hasAnyAllPermission(['employees_read_all', 'employees_manage_all']))
const canManageEmployees = computed(() => auth.hasAllPermission('employees_manage_all'))
const canReadStaffing = computed(() => auth.hasAnyAllPermission(['staffing_read_all', 'staffing_manage_all']))
const canManageStaffing = computed(() => auth.hasAllPermission('staffing_manage_all'))
const canManageEmployeeForms = computed(() => canManageEmployees.value)
const canManageStaffingForms = computed(() => canManageStaffing.value)
const canReadAudit = computed(() => auth.hasAllPermission('audit_read_all'))
const canReadReportingPeriods = computed(() => auth.hasAnyAllPermission([
  'reporting_periods_read_all',
  'reporting_periods_manage_all',
  'reporting_periods_review_all',
]))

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

const loadPage = async () => {
  await Promise.all([
    organizationsState.loadOrganization(organizationId.value),
    canManageOrganizations.value
      ? organizationsState.loadOrganizationTypes()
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
      ? globalReferenceApi.listPositions().then((result) => {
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

onMounted(async () => {
  await loadPage()
})

watch(selectedPeriodId, async () => {
  await loadPeriodData()
})

const headerActions = computed(() => {
  const actions: Array<{
    label: string
    to: string
    variant?: 'primary' | 'secondary'
  }> = [
    { label: 'К списку', to: '/admin/organizations', variant: 'secondary' },
  ]

  if (canReadEmployees.value) {
    actions.push({ label: 'Сотрудники', to: `/admin/organizations/${organizationId.value}/employees` })
  }

  return actions
})

const employeeSectionActions = computed(() => {
  const actions: Array<{
    label: string
    to: string
    variant?: 'primary' | 'secondary'
  }> = [
    { label: 'Все сотрудники', to: `/admin/organizations/${organizationId.value}/employees`, variant: 'secondary' },
  ]

  if (canManageEmployeeForms.value) {
    actions.push({ label: 'Добавить сотрудника', to: `/admin/organizations/${organizationId.value}/employees/new` })
  }

  return actions
})
</script>

<template>
  <OrganizationOverviewView
    v-model:selected-period-id="selectedPeriodId"
    :organization="organizationsState.organization.value"
    :feedback-type="feedbackType"
    :feedback-message="feedbackMessage"
    :can-manage-organization="canManageOrganizations"
    :can-read-employees="canReadEmployees"
    :can-manage-employee-forms="canManageEmployeeForms"
    :can-read-staffing="canReadStaffing"
    :can-manage-staffing="canManageStaffing"
    :can-manage-staffing-forms="canManageStaffingForms"
    :can-read-audit="canReadAudit"
    :can-read-reporting-periods="canReadReportingPeriods"
    :can-submit-for-review="false"
    :show-extended-organization-card="true"
    :organization-form="organizationForm"
    :organization-type-options="organizationsState.organizationTypes.value"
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
    :handle-submit-for-review="async () => {}"
    :handle-create-staffing="handleCreateStaffing"
    :handle-delete-staffing="handleDeleteStaffing"
  />
</template>
