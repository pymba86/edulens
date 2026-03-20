import { z } from 'zod'

import { permissionCodes, roleTypes } from '@edulens/shared'

const roleCodeSchema = z
  .string()
  .trim()
  .min(2)
  .max(64)
  .regex(/^[a-z0-9._-]+$/)

const permissionCodeSchema = z.enum(permissionCodes)

export const createRoleSchema = z.object({
  code: roleCodeSchema,
  name: z.string().trim().min(2).max(255),
  description: z.string().trim().max(2000).nullable().optional(),
  roleType: z.enum(roleTypes),
})

export const updateRoleSchema = z.object({
  code: roleCodeSchema.optional(),
  name: z.string().trim().min(2).max(255).optional(),
  description: z.string().trim().max(2000).nullable().optional(),
})

export const assignRolePermissionsSchema = z.object({
  permissionCodes: z.array(permissionCodeSchema),
})
