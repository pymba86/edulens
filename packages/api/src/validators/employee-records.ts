import { z } from 'zod'

export const createEmployeeAttestationSchema = z.object({
  categoryCode: z.string().min(1).max(64),
  attestedAt: z.string().date(),
  nextAttestationAt: z.string().date().nullable().optional(),
  status: z.string().min(1).max(64),
  documentName: z.string().max(255).nullable().optional(),
})

export const updateEmployeeAttestationSchema = createEmployeeAttestationSchema.partial()

export const createEmployeeTrainingSchema = z.object({
  programName: z.string().min(2).max(255),
  providerName: z.string().min(2).max(255),
  hours: z.number().min(1).max(1000),
  completedAt: z.string().date(),
  nextTrainingAt: z.string().date().nullable().optional(),
})

export const updateEmployeeTrainingSchema = createEmployeeTrainingSchema.partial()
