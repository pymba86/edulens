import { randomUUID } from 'node:crypto'

import type {
  CreateReportingPeriodDto,
  OrganizationSubmissionDto,
  ReportingPeriodListItemDto,
  ReviewOrganizationSubmissionDto,
  SubmissionStatus,
  UpdateReportingPeriodDto,
} from '@edulens/shared'

import type { Queries } from '../deps.js'
import type { AuditLibrary } from './audit.js'

type ReportingPeriodListItem = Awaited<ReturnType<Queries['reportingPeriods']['list']>>[number]
type SubmissionItem = Awaited<ReturnType<Queries['reportingPeriods']['listSubmissions']>>[number]

const mapReportingPeriod = (item: ReportingPeriodListItem): ReportingPeriodListItemDto => ({
  id: item.id,
  name: item.name,
  dateFrom: item.dateFrom,
  dateTo: item.dateTo,
  status: item.status as SubmissionStatus,
  createdAt: item.createdAt.toISOString(),
  organizationSubmissionStatus:
    (item as ReportingPeriodListItem & {
      organizationSubmissionStatus?: SubmissionStatus | null
    }).organizationSubmissionStatus ?? null,
  organizationSubmittedAt:
    (item as ReportingPeriodListItem & {
      organizationSubmittedAt?: Date | null
    }).organizationSubmittedAt?.toISOString() ?? null,
})

const mapSubmission = (item: SubmissionItem): OrganizationSubmissionDto => ({
  id: item.id,
  organizationId: item.organizationId,
  organizationName: item.organizationName,
  reportingPeriodId: item.reportingPeriodId,
  reportingPeriodName: item.reportingPeriodName,
  status: item.status as SubmissionStatus,
  submittedAt: item.submittedAt?.toISOString() ?? null,
  approvedAt: item.approvedAt?.toISOString() ?? null,
  approvedByName: item.approvedByName,
  comment: item.comment,
})

export const createReportingPeriodLibrary = (options: {
  queries: Queries
  audit: AuditLibrary
}) => {
  const listReportingPeriods = async (organizationId?: string) =>
    (await options.queries.reportingPeriods.list(organizationId)).map(mapReportingPeriod)

  const createReportingPeriod = async (
    payload: CreateReportingPeriodDto,
    actorUserId?: string | null,
  ) => {
    const created = await options.queries.reportingPeriods.create({
      id: randomUUID(),
      name: payload.name,
      date_from: payload.dateFrom,
      date_to: payload.dateTo,
      status: payload.status ?? 'draft',
      created_at: new Date(),
    })

    await options.audit.log({
      userId: actorUserId,
      entityType: 'reporting_period',
      entityId: created.id,
      action: 'create',
      after: created,
    })

    return mapReportingPeriod({
      id: created.id,
      name: created.name,
      dateFrom: created.date_from,
      dateTo: created.date_to,
      status: created.status,
      createdAt: created.created_at as Date,
    })
  }

  const updateReportingPeriod = async (
    id: string,
    payload: UpdateReportingPeriodDto,
    actorUserId?: string | null,
  ) => {
    const before = await options.queries.reportingPeriods.findById(id)

    if (!before) {
      return null
    }

    const updated = await options.queries.reportingPeriods.update(id, {
      name: payload.name,
      date_from: payload.dateFrom,
      date_to: payload.dateTo,
      status: payload.status,
    })

    if (!updated) {
      return null
    }

    await options.audit.log({
      userId: actorUserId,
      entityType: 'reporting_period',
      entityId: updated.id,
      action: 'update',
      before,
      after: updated,
    })

    return mapReportingPeriod({
      id: updated.id,
      name: updated.name,
      dateFrom: updated.date_from,
      dateTo: updated.date_to,
      status: updated.status,
      createdAt: updated.created_at as Date,
    })
  }

  const listSubmissions = async (reportingPeriodId: string, organizationId?: string) =>
    (await options.queries.reportingPeriods.listSubmissions(reportingPeriodId, organizationId)).map(mapSubmission)

  const submitOrganizationData = async (
    reportingPeriodId: string,
    organizationId: string,
    actorUserId?: string | null,
  ) => {
    const period = await options.queries.reportingPeriods.findById(reportingPeriodId)

    if (!period || period.status === 'approved') {
      return null
    }

    const existing = await options.queries.reportingPeriods.findSubmission(reportingPeriodId, organizationId)

    const saved = existing
      ? await options.queries.reportingPeriods.updateSubmission(existing.id, {
          status: 'submitted',
          submitted_at: new Date(),
          approved_at: null,
          approved_by: null,
          comment: null,
        })
      : await options.queries.reportingPeriods.createSubmission({
          id: randomUUID(),
          organization_id: organizationId,
          reporting_period_id: reportingPeriodId,
          status: 'submitted',
          submitted_at: new Date(),
          approved_at: null,
          approved_by: null,
          comment: null,
        })

    if (!saved) {
      return null
    }

    await options.audit.log({
      userId: actorUserId,
      entityType: 'organization_submission',
      entityId: saved.id,
      action: existing ? 'resubmit' : 'submit',
      before: existing,
      after: saved,
    })

    const [submission] = await listSubmissions(reportingPeriodId, organizationId)
    return submission ?? null
  }

  const reviewSubmission = async (
    reportingPeriodId: string,
    payload: ReviewOrganizationSubmissionDto,
    actorUserId?: string | null,
  ) => {
    const existing = await options.queries.reportingPeriods.findSubmission(
      reportingPeriodId,
      payload.organizationId,
    )

    if (!existing) {
      return null
    }

    const updated = await options.queries.reportingPeriods.updateSubmission(existing.id, {
      status: payload.status,
      approved_at: payload.status === 'approved' ? new Date() : null,
      approved_by: actorUserId ?? null,
      comment: payload.comment ?? null,
    })

    if (!updated) {
      return null
    }

    await options.audit.log({
      userId: actorUserId,
      entityType: 'organization_submission',
      entityId: updated.id,
      action: payload.status === 'approved' ? 'approve' : 'reject',
      before: existing,
      after: updated,
    })

    const [submission] = await listSubmissions(reportingPeriodId, payload.organizationId)
    return submission ?? null
  }

  return {
    listReportingPeriods,
    createReportingPeriod,
    updateReportingPeriod,
    listSubmissions,
    submitOrganizationData,
    reviewSubmission,
  }
}
