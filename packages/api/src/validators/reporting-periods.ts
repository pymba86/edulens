import { z } from 'zod'

export const createReportingPeriodSchema = z.object({
  name: z.string().min(2).max(255),
  dateFrom: z.string().date(),
  dateTo: z.string().date(),
  status: z.enum(['draft', 'submitted', 'approved', 'rejected']).optional(),
})

export const updateReportingPeriodSchema = createReportingPeriodSchema.partial()

export const reviewSubmissionSchema = z.object({
  organizationId: z.string().uuid(),
  status: z.enum(['approved', 'rejected']),
  comment: z.string().max(4000).nullable().optional(),
})

export const submitSubmissionSchema = z.object({
  organizationId: z.string().uuid().optional(),
})
