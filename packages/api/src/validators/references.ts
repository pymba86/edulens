import { z } from 'zod'

const referenceCodeSchema = z
  .string()
  .trim()
  .min(2)
  .max(64)
  .regex(/^[a-z0-9_-]+$/i, 'Code must contain only letters, numbers, underscores or hyphens')

const referenceNameSchema = z.string().trim().min(2).max(255)

const ensureNonEmptyPatch = <T extends z.ZodRawShape>(schema: z.ZodObject<T>) =>
  schema.refine((value) => Object.keys(value).length > 0, {
    message: 'At least one field is required',
  })

export const createOrganizationTypeSchema = z.object({
  code: referenceCodeSchema,
  name: referenceNameSchema,
})

export const updateOrganizationTypeSchema = ensureNonEmptyPatch(createOrganizationTypeSchema.partial())

export const createPositionSchema = z.object({
  code: referenceCodeSchema,
  name: referenceNameSchema,
  isPedagogical: z.boolean().optional(),
})

export const updatePositionSchema = ensureNonEmptyPatch(createPositionSchema.partial())

export const createSpecialtySchema = z.object({
  code: referenceCodeSchema,
  name: referenceNameSchema,
})

export const updateSpecialtySchema = ensureNonEmptyPatch(createSpecialtySchema.partial())
