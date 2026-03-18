import type { DB, NewUserRow, UserPatch } from '../db/index.js'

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

export interface ManagedUserRow extends AuthUserRow {
  roleName: string
  createdAt: Date
  updatedAt: Date
}

export interface UserRoleRow {
  id: string
  code: RoleCode
  name: string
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

  const selectManagedUser = () =>
    db
      .selectFrom('users')
      .innerJoin('user_roles', 'user_roles.user_id', 'users.id')
      .innerJoin('roles', 'roles.id', 'user_roles.role_id')
      .select([
        'users.id as id',
        'users.email as email',
        'users.full_name as fullName',
        'users.organization_id as organizationId',
        'users.is_active as isActive',
        'users.created_at as createdAt',
        'users.updated_at as updatedAt',
        'roles.code as roleCode',
        'roles.name as roleName',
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

  const findUserByEmail = async (email: string) => {
    const user = await db
      .selectFrom('users')
      .select([
        'id as id',
        'email as email',
      ])
      .where('email', '=', email)
      .executeTakeFirst()

    return user
  }

  const listManaged = async (): Promise<ManagedUserRow[]> => {
    const users = await selectManagedUser()
      .orderBy('users.full_name asc')
      .execute()

    return users as ManagedUserRow[]
  }

  const findManagedById = async (id: string): Promise<ManagedUserRow | undefined> => {
    const user = await selectManagedUser()
      .where('users.id', '=', id)
      .executeTakeFirst()

    return user as ManagedUserRow | undefined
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

  const listOrganizationsByUserIds = async (userIds: string[]) => {
    if (userIds.length === 0) {
      return []
    }

    const organizations = await db
      .selectFrom('user_organizations')
      .innerJoin('organizations', 'organizations.id', 'user_organizations.organization_id')
      .select([
        'user_organizations.user_id as userId',
        'organizations.id as id',
        'organizations.name as name',
        'organizations.short_name as shortName',
        'organizations.is_active as isActive',
      ])
      .where('user_organizations.user_id', 'in', userIds)
      .orderBy('organizations.name asc')
      .execute()

    return organizations
  }

  const listRoles = async (): Promise<UserRoleRow[]> => {
    const roles = await db
      .selectFrom('roles')
      .select([
        'id as id',
        'code as code',
        'name as name',
      ])
      .orderBy('name asc')
      .execute()

    return roles as UserRoleRow[]
  }

  const findRoleByCode = async (code: RoleCode): Promise<UserRoleRow | undefined> => {
    const role = await db
      .selectFrom('roles')
      .select([
        'id as id',
        'code as code',
        'name as name',
      ])
      .where('code', '=', code)
      .executeTakeFirst()

    return role as UserRoleRow | undefined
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

  const createManaged = async (payload: {
    user: NewUserRow
    roleId: string
    organizationIds: string[]
  }) =>
    db.transaction().execute(async (trx) => {
      const createdUser = await trx
        .insertInto('users')
        .values(payload.user)
        .returningAll()
        .executeTakeFirstOrThrow()

      await trx
        .insertInto('user_roles')
        .values({
          user_id: createdUser.id,
          role_id: payload.roleId,
        })
        .execute()

      if (payload.organizationIds.length > 0) {
        await trx
          .insertInto('user_organizations')
          .values(
            payload.organizationIds.map((organizationId) => ({
              user_id: createdUser.id,
              organization_id: organizationId,
            })),
          )
          .execute()
      }

      return createdUser
    })

  const updateManaged = async (id: string, payload: {
    user: UserPatch
    roleId: string
    organizationIds: string[]
  }) =>
    db.transaction().execute(async (trx) => {
      const updatedUser = await trx
        .updateTable('users')
        .set(payload.user)
        .where('id', '=', id)
        .returningAll()
        .executeTakeFirst()

      if (!updatedUser) {
        return undefined
      }

      await trx
        .deleteFrom('user_roles')
        .where('user_id', '=', id)
        .execute()

      await trx
        .insertInto('user_roles')
        .values({
          user_id: id,
          role_id: payload.roleId,
        })
        .execute()

      await trx
        .deleteFrom('user_organizations')
        .where('user_id', '=', id)
        .execute()

      if (payload.organizationIds.length > 0) {
        await trx
          .insertInto('user_organizations')
          .values(
            payload.organizationIds.map((organizationId) => ({
              user_id: id,
              organization_id: organizationId,
            })),
          )
          .execute()
      }

      return updatedUser
    })

  return {
    findByEmail,
    findById,
    findUserByEmail,
    listManaged,
    findManagedById,
    listOrganizationsByUserId,
    listOrganizationsByUserIds,
    listRoles,
    findRoleByCode,
    updateActiveOrganization,
    createManaged,
    updateManaged,
  }
}
