import { ref } from 'vue'

import type {
  CreateReportingPeriodDto,
  OrganizationSubmissionDto,
  ReportingPeriodListItemDto,
  ReviewOrganizationSubmissionDto,
  UpdateReportingPeriodDto,
} from '@edulens/shared'

import { reportingPeriodApi } from '@/api/reporting-periods'

export const useReportingPeriods = () => {
  const periods = ref<ReportingPeriodListItemDto[]>([])
  const submissions = ref<OrganizationSubmissionDto[]>([])
  const isLoading = ref(false)

  const loadPeriods = async () => {
    isLoading.value = true

    try {
      periods.value = await reportingPeriodApi.list()
    } finally {
      isLoading.value = false
    }
  }

  const loadSubmissions = async (reportingPeriodId: string, organizationId?: string) => {
    submissions.value = await reportingPeriodApi.listSubmissions(reportingPeriodId, organizationId)
  }

  const createPeriod = async (payload: CreateReportingPeriodDto) => {
    const created = await reportingPeriodApi.create(payload)
    periods.value = [created, ...periods.value.filter((item) => item.id !== created.id)]
    return created
  }

  const updatePeriod = async (id: string, payload: UpdateReportingPeriodDto) => {
    const updated = await reportingPeriodApi.update(id, payload)
    periods.value = periods.value.map((item) => (item.id === id ? updated : item))
    return updated
  }

  const submitPeriod = async (reportingPeriodId: string, organizationId?: string) => {
    const submission = await reportingPeriodApi.submit(reportingPeriodId, organizationId)
    return submission
  }

  const reviewSubmission = async (
    reportingPeriodId: string,
    payload: ReviewOrganizationSubmissionDto,
  ) => {
    const updated = await reportingPeriodApi.review(reportingPeriodId, payload)
    submissions.value = submissions.value.map((item) => (item.id === updated.id ? updated : item))
    return updated
  }

  return {
    periods,
    submissions,
    isLoading,
    loadPeriods,
    loadSubmissions,
    createPeriod,
    updatePeriod,
    submitPeriod,
    reviewSubmission,
  }
}
