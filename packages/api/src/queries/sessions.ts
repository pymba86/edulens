import type { CurrentUserDto } from '@edulens/shared'

import type { DB } from '../db/index.js'

export interface AuthSessionRow {
  id: string
  userId: string
  activeOrganizationId: string | null
  currentUser: CurrentUserDto | null
  expiresAt: Date
  createdAt: Date
}

export const createSessionQueries = (db: DB) => {
  const create = async (payload: {
    id: string
    userId: string
    activeOrganizationId: string | null
    currentUser: CurrentUserDto
    expiresAt: Date
  }) => {
    await db
      .insertInto('auth_sessions')
      .values({
        id: payload.id,
        user_id: payload.userId,
        active_organization_id: payload.activeOrganizationId,
        current_user_json: payload.currentUser as unknown as Record<string, unknown>,
        expires_at: payload.expiresAt,
      })
      .execute()
  }

  const findById = async (id: string): Promise<AuthSessionRow | undefined> => {
    const session = await db
      .selectFrom('auth_sessions')
      .select([
        'id as id',
        'user_id as userId',
        'active_organization_id as activeOrganizationId',
        'current_user_json as currentUser',
        'expires_at as expiresAt',
        'created_at as createdAt',
      ])
      .where('id', '=', id)
      .executeTakeFirst()

    return session as AuthSessionRow | undefined
  }

  const deleteById = async (id: string) => {
    await db
      .deleteFrom('auth_sessions')
      .where('id', '=', id)
      .executeTakeFirst()
  }

  const replaceCurrentUser = async (payload: {
    id: string
    activeOrganizationId: string | null
    currentUser: CurrentUserDto
  }) => {
    await db
      .updateTable('auth_sessions')
      .set({
        active_organization_id: payload.activeOrganizationId,
        current_user_json: payload.currentUser as unknown as Record<string, unknown>,
      })
      .where('id', '=', payload.id)
      .executeTakeFirst()
  }

  const touch = async (id: string, expiresAt: Date) => {
    await db
      .updateTable('auth_sessions')
      .set({
        expires_at: expiresAt,
      })
      .where('id', '=', id)
      .executeTakeFirst()
  }

  return {
    create,
    findById,
    deleteById,
    replaceCurrentUser,
    touch,
  }
}
