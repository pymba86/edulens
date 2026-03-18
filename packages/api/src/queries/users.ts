import type { DB } from '../db/client.js'

import type { RoleCode } from '@edulens/shared'

export interface AuthUserRow {
  id: string
  email: string
  fullName: string
  organizationId: string | null
  isActive: boolean
  roleCode: RoleCode
}

export interface AuthUserWithPasswordRow extends AuthUserRow {
  passwordHash: string
}

export interface AuthOrganizationRow {
  id: string
  name: string
  shortName: string | null
  isActive: boolean
}

export const createUserQueries = (db: DB) => {
  const findAuthUserByEmail = () =>
    db
      .selectFrom('users')
      .innerJoin('user_roles', 'user_roles.user_id', 'users.id')
      .innerJoin('roles', 'roles.id', 'user_roles.role_id')
      .select([
        'users.id as id',
        'users.email as email',
        'users.password_hash as passwordHash',
        'users.full_name as fullName',
        'users.organization_id as organizationId',
        'users.is_active as isActive',
        'roles.code as roleCode',
      ])

  const findByEmail = async (email: string): Promise<AuthUserWithPasswordRow | undefined> => {
    const user = await findAuthUserByEmail()
      .where('users.email', '=', email)
      .executeTakeFirst()
    return user as AuthUserWithPasswordRow | undefined
  }

  const findById = async (id: string): Promise<AuthUserRow | undefined> => {
    const user = await db
      .selectFrom('users')
      .innerJoin('user_roles', 'user_roles.user_id', 'users.id')
      .innerJoin('roles', 'roles.id', 'user_roles.role_id')
      .select([
        'users.id as id',
        'users.email as email',
        'users.full_name as fullName',
        'users.organization_id as organizationId',
        'users.is_active as isActive',
        'roles.code as roleCode',
      ])
      .where('users.id', '=', id)
      .executeTakeFirst()
    return user as AuthUserRow | undefined
  }

  const listOrganizationsByUserId = async (userId: string): Promise<AuthOrganizationRow[]> => {
    const organizations = await db
      .selectFrom('user_organizations')
      .innerJoin('organizations', 'organizations.id', 'user_organizations.organization_id')
      .select([
        'organizations.id as id',
        'organizations.name as name',
        'organizations.short_name as shortName',
        'organizations.is_active as isActive',
      ])
      .where('user_organizations.user_id', '=', userId)
      .orderBy('organizations.name asc')
      .execute()

    return organizations as AuthOrganizationRow[]
  }

  const updateActiveOrganization = async (id: string, organizationId: string | null) => {
    await db
      .updateTable('users')
      .set({
        organization_id: organizationId,
        updated_at: new Date(),
      })
      .where('id', '=', id)
      .executeTakeFirst()
  }

  return {
    findByEmail,
    findById,
    listOrganizationsByUserId,
    updateActiveOrganization,
  }
}
