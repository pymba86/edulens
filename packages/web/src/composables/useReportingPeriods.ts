import { ref } from 'vue'

import type {
  CreateReportingPeriodDto,
  OrganizationSubmissionDto,
  ReportingPeriodListItemDto,
  ReviewOrganizationSubmissionDto,
  UpdateReportingPeriodDto,
} from '@edulens/shared'

import { organizationReportingPeriodApi, reportingPeriodApi } from '@/api/reporting-periods'

type ReportingPeriodScope = 'admin' | 'organization'

export const useReportingPeriods = (scope: ReportingPeriodScope) => {
  const api = scope === 'admin' ? reportingPeriodApi : organizationReportingPeriodApi
  const periods = ref<ReportingPeriodListItemDto[]>([])
  const submissions = ref<OrganizationSubmissionDto[]>([])
  const isLoading = ref(false)

  const loadPeriods = async () => {
    isLoading.value = true

    try {
      periods.value = await api.list()
    } finally {
      isLoading.value = false
    }
  }

  const loadSubmissions = async (reportingPeriodId: string, organizationId?: string) => {
    submissions.value = await api.listSubmissions(reportingPeriodId, organizationId)
  }

  const createPeriod = async (payload: CreateReportingPeriodDto) => {
    const created = await api.create(payload)
    periods.value = [created, ...periods.value.filter((item) => item.id !== created.id)]
    return created
  }

  const updatePeriod = async (id: string, payload: UpdateReportingPeriodDto) => {
    const updated = await api.update(id, payload)
    periods.value = periods.value.map((item) => (item.id === id ? updated : item))
    return updated
  }

  const submitPeriod = async (reportingPeriodId: string, organizationId?: string) => {
    const submission = await api.submit(reportingPeriodId, organizationId)
    return submission
  }

  const reviewSubmission = async (
    reportingPeriodId: string,
    payload: ReviewOrganizationSubmissionDto,
  ) => {
    const updated = await api.review(reportingPeriodId, payload)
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
