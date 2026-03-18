import { z } from 'zod'

export const createOrganizationSchema = z.object({
  name: z.string().min(2).max(255),
  shortName: z.string().max(255).nullable().optional(),
  organizationTypeId: z.string().uuid(),
  locality: z.string().max(255).nullable().optional(),
  address: z.string().max(255).nullable().optional(),
  isActive: z.boolean().optional(),
})

export const updateOrganizationSchema = createOrganizationSchema.partial()

