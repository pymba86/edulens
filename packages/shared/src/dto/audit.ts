export interface AuditLogDto {
  id: string
  userId: string | null
  userName: string | null
  entityType: string
  entityId: string
  action: string
  before: Record<string, unknown> | null
  after: Record<string, unknown> | null
  createdAt: string
}
