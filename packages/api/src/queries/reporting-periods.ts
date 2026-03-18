import { sql } from 'kysely'

import type {
  DB,
  NewOrganizationSubmissionRow,
  NewReportingPeriodRow,
  OrganizationSubmissionPatch,
  ReportingPeriodPatch,
} from '../db/index.js'

export const createReportingPeriodQueries = (db: DB) => {
  const list = (organizationId?: string) => {
    let query = db
      .selectFrom('reporting_periods')
      .select([
        'reporting_periods.id as id',
        'reporting_periods.name as name',
        'reporting_periods.date_from as dateFrom',
        'reporting_periods.date_to as dateTo',
        'reporting_periods.status as status',
        'reporting_periods.created_at as createdAt',
      ])
      .orderBy('reporting_periods.date_from desc')

    if (organizationId) {
      query = query
        .leftJoin('organization_submissions', (join) =>
          join
            .onRef('organization_submissions.reporting_period_id', '=', 'reporting_periods.id')
            .on('organization_submissions.organization_id', '=', organizationId),
        )
        .select([
          'organization_submissions.status as organizationSubmissionStatus',
          'organization_submissions.submitted_at as organizationSubmittedAt',
        ])
    } else {
      query = query.select([
        sql<null>`null`.as('organizationSubmissionStatus'),
        sql<null>`null`.as('organizationSubmittedAt'),
      ])
    }

    return query.execute()
  }

  const findById = (id: string) =>
    db
      .selectFrom('reporting_periods')
      .selectAll()
      .where('id', '=', id)
      .executeTakeFirst()

  const create = (payload: NewReportingPeriodRow) =>
    db
      .insertInto('reporting_periods')
      .values(payload)
      .returningAll()
      .executeTakeFirstOrThrow()

  const update = (id: string, payload: ReportingPeriodPatch) =>
    db
      .updateTable('reporting_periods')
      .set(payload)
      .where('id', '=', id)
      .returningAll()
      .executeTakeFirst()

  const listSubmissions = (reportingPeriodId: string, organizationId?: string) => {
    let query = db
      .selectFrom('organization_submissions')
      .innerJoin('organizations', 'organizations.id', 'organization_submissions.organization_id')
      .innerJoin('reporting_periods', 'reporting_periods.id', 'organization_submissions.reporting_period_id')
      .leftJoin('users', 'users.id', 'organization_submissions.approved_by')
      .select([
        'organization_submissions.id as id',
        'organization_submissions.organization_id as organizationId',
        'organizations.name as organizationName',
        'organization_submissions.reporting_period_id as reportingPeriodId',
        'reporting_periods.name as reportingPeriodName',
        'organization_submissions.status as status',
        'organization_submissions.submitted_at as submittedAt',
        'organization_submissions.approved_at as approvedAt',
        'users.full_name as approvedByName',
        'organization_submissions.comment as comment',
      ])
      .where('organization_submissions.reporting_period_id', '=', reportingPeriodId)
      .orderBy('organizations.name asc')

    if (organizationId) {
      query = query.where('organization_submissions.organization_id', '=', organizationId)
    }

    return query.execute()
  }

  const findSubmission = (reportingPeriodId: string, organizationId: string) =>
    db
      .selectFrom('organization_submissions')
      .selectAll()
      .where('reporting_period_id', '=', reportingPeriodId)
      .where('organization_id', '=', organizationId)
      .executeTakeFirst()

  const createSubmission = (payload: NewOrganizationSubmissionRow) =>
    db
      .insertInto('organization_submissions')
      .values(payload)
      .returningAll()
      .executeTakeFirstOrThrow()

  const updateSubmission = (
    id: string,
    payload: OrganizationSubmissionPatch,
  ) =>
    db
      .updateTable('organization_submissions')
      .set(payload)
      .where('id', '=', id)
      .returningAll()
      .executeTakeFirst()

  return {
    list,
    findById,
    create,
    update,
    listSubmissions,
    findSubmission,
    createSubmission,
    updateSubmission,
  }
}
