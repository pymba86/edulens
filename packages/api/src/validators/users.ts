import { z } from 'zod'

import { roleCodes } from '@edulens/shared'

const roleCodeSchema = z.enum(roleCodes)
const organizationIdsSchema = z.array(z.string().uuid()).optional()
const organizationIdSchema = z.string().uuid().nullable().optional()

export const createUserSchema = z.object({
  email: z.string().email(),
  fullName: z.string().min(2).max(255),
  password: z.string().min(6).max(255),
  roleCode: roleCodeSchema,
  isActive: z.boolean().optional(),
  organizationId: organizationIdSchema,
  organizationIds: organizationIdsSchema,
})

export const updateUserSchema = z.object({
  email: z.string().email().optional(),
  fullName: z.string().min(2).max(255).optional(),
  password: z.string().min(6).max(255).nullable().optional(),
  roleCode: roleCodeSchema.optional(),
  isActive: z.boolean().optional(),
  organizationId: organizationIdSchema,
  organizationIds: organizationIdsSchema,
})
