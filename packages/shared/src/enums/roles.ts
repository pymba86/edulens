export const roleCodes = [
  'admin',
  'organization_operator',
  'committee_specialist',
] as const

export type RoleCode = (typeof roleCodes)[number]

