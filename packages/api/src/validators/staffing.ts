import { z } from 'zod'

export const createStaffingUnitSchema = z.object({
  organizationId: z.string().uuid(),
  reportingPeriodId: z.string().uuid(),
  positionId: z.string().uuid(),
  plannedUnits: z.number().min(0).max(999),
  occupiedUnits: z.number().min(0).max(999),
  vacancyUnits: z.number().min(0).max(999),
  partTimeUnits: z.number().min(0).max(999),
})

export const updateStaffingUnitSchema = createStaffingUnitSchema.partial()
