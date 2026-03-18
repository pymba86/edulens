import type { RoleCode } from '@edulens/shared'

export interface SessionPayload {
  sub: string
  roleCode: RoleCode
  organizationId: string | null
  exp: number
}

