import { z } from 'zod'

export const createEmployeeSchema = z.object({
  organizationId: z.string().uuid(),
  firstName: z.string().min(2).max(255),
  lastName: z.string().min(2).max(255),
  middleName: z.string().max(255).nullable().optional(),
  birthDate: z.string().date().nullable().optional(),
  employmentDate: z.string().date(),
  dismissalDate: z.string().date().nullable().optional(),
  positionId: z.string().uuid(),
  specialtyId: z.string().uuid().nullable().optional(),
  rate: z.number().min(0).max(5),
  workloadHours: z.number().min(0).max(120),
  isPartTime: z.boolean().optional(),
})

export const updateEmployeeSchema = createEmployeeSchema.partial()

