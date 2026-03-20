import { z } from 'zod'

const roleIdSchema = z.string().uuid()
const organizationIdSchema = z.string().uuid()
const organizationRoleAssignmentSchema = z.object({
  organizationId: organizationIdSchema,
  roleId: roleIdSchema,
})

const globalRoleIdsSchema = z.array(roleIdSchema)
const organizationIdsSchema = z.array(organizationIdSchema)
const organizationRoleAssignmentsSchema = z.array(organizationRoleAssignmentSchema)

export const createUserSchema = z.object({
  email: z.string().email(),
  fullName: z.string().min(2).max(255),
  password: z.string().min(6).max(255),
  globalRoleIds: globalRoleIdsSchema,
  organizationIds: organizationIdsSchema,
  organizationRoleAssignments: organizationRoleAssignmentsSchema,
  isActive: z.boolean().optional(),
})

export const updateUserSchema = z.object({
  email: z.string().email().optional(),
  fullName: z.string().min(2).max(255).optional(),
  password: z.string().min(6).max(255).nullable().optional(),
  globalRoleIds: globalRoleIdsSchema.optional(),
  organizationIds: organizationIdsSchema.optional(),
  organizationRoleAssignments: organizationRoleAssignmentsSchema.optional(),
  isActive: z.boolean().optional(),
})
