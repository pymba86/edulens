import type { DB, NewUserRow, UserPatch } from '../db/index.js'

import type {
  AllPermissionCode,
  OrganizationPermissionCode,
  PermissionCode,
  RoleType,
} from '@edulens/shared'

export interface AuthUserRow {
  id: string
  email: string
  fullName: string
  isActive: boolean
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
  createdAt: Date
  updatedAt: Date
}

export interface UserRoleRow {
  id: string
  code: string
  name: string
  description: string | null
  isSystem: boolean
  roleType: RoleType
}

export interface UserPermissionRow {
  userId: string
  code: PermissionCode
}

export interface UserOrganizationRoleAssignmentRow {
  userId: string
  organizationId: string
  organizationName: string
  organizationShortName: string | null
  organizationIsActive: boolean
  roleId: string
  roleCode: string
  roleName: string
  roleDescription: string | null
  roleIsSystem: boolean
  roleType: RoleType
}

export interface UserOrganizationPermissionRow {
  organizationId: string
  code: OrganizationPermissionCode
}

const selectAuthUser = (db: DB) =>
  db
    .selectFrom('users')
    .select([
      'id as id',
      'email as email',
      'full_name as fullName',
      'is_active as isActive',
    ])

const selectManagedUser = (db: DB) =>
  db
    .selectFrom('users')
    .select([
      'id as id',
      'email as email',
      'full_name as fullName',
      'is_active as isActive',
      'created_at as createdAt',
      'updated_at as updatedAt',
    ])

export const createUserQueries = (db: DB) => {
  const findByEmail = async (email: string): Promise<AuthUserWithPasswordRow | undefined> => {
    const user = await db
      .selectFrom('users')
      .select([
        'id as id',
        'email as email',
        'password_hash as passwordHash',
        'full_name as fullName',
        'is_active as isActive',
      ])
      .where('email', '=', email)
      .executeTakeFirst()

    return user as AuthUserWithPasswordRow | undefined
  }

  const findById = async (id: string): Promise<AuthUserRow | undefined> => {
    const user = await selectAuthUser(db)
      .where('id', '=', id)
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
    const users = await selectManagedUser(db)
      .orderBy('full_name asc')
      .execute()

    return users as ManagedUserRow[]
  }

  const findManagedById = async (id: string): Promise<ManagedUserRow | undefined> => {
    const user = await selectManagedUser(db)
      .where('id', '=', id)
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
      .distinct()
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
      .distinct()
      .orderBy('organizations.name asc')
      .execute()

    return organizations
  }

  const listGlobalRolesByUserId = async (userId: string): Promise<UserRoleRow[]> => {
    const roles = await db
      .selectFrom('user_global_roles')
      .innerJoin('roles', 'roles.id', 'user_global_roles.role_id')
      .select([
        'roles.id as id',
        'roles.code as code',
        'roles.name as name',
        'roles.description as description',
        'roles.is_system as isSystem',
        'roles.role_type as roleType',
      ])
      .where('user_global_roles.user_id', '=', userId)
      .orderBy('roles.name asc')
      .execute()

    return roles as UserRoleRow[]
  }

  const listGlobalRolesByUserIds = async (userIds: string[]) => {
    if (userIds.length === 0) {
      return []
    }

    const roles = await db
      .selectFrom('user_global_roles')
      .innerJoin('roles', 'roles.id', 'user_global_roles.role_id')
      .select([
        'user_global_roles.user_id as userId',
        'roles.id as id',
        'roles.code as code',
        'roles.name as name',
        'roles.description as description',
        'roles.is_system as isSystem',
        'roles.role_type as roleType',
      ])
      .where('user_global_roles.user_id', 'in', userIds)
      .orderBy('roles.name asc')
      .execute()

    return roles as Array<{ userId: string } & UserRoleRow>
  }

  const listOrganizationRoleAssignmentsByUserId = async (
    userId: string,
  ): Promise<UserOrganizationRoleAssignmentRow[]> => {
    const assignments = await db
      .selectFrom('user_organization_roles')
      .innerJoin('organizations', 'organizations.id', 'user_organization_roles.organization_id')
      .innerJoin('roles', 'roles.id', 'user_organization_roles.role_id')
      .select([
        'user_organization_roles.user_id as userId',
        'organizations.id as organizationId',
        'organizations.name as organizationName',
        'organizations.short_name as organizationShortName',
        'organizations.is_active as organizationIsActive',
        'roles.id as roleId',
        'roles.code as roleCode',
        'roles.name as roleName',
        'roles.description as roleDescription',
        'roles.is_system as roleIsSystem',
        'roles.role_type as roleType',
      ])
      .where('user_organization_roles.user_id', '=', userId)
      .orderBy('organizations.name asc')
      .orderBy('roles.name asc')
      .execute()

    return assignments as UserOrganizationRoleAssignmentRow[]
  }

  const listOrganizationRoleAssignmentsByUserIds = async (userIds: string[]) => {
    if (userIds.length === 0) {
      return []
    }

    const assignments = await db
      .selectFrom('user_organization_roles')
      .innerJoin('organizations', 'organizations.id', 'user_organization_roles.organization_id')
      .innerJoin('roles', 'roles.id', 'user_organization_roles.role_id')
      .select([
        'user_organization_roles.user_id as userId',
        'organizations.id as organizationId',
        'organizations.name as organizationName',
        'organizations.short_name as organizationShortName',
        'organizations.is_active as organizationIsActive',
        'roles.id as roleId',
        'roles.code as roleCode',
        'roles.name as roleName',
        'roles.description as roleDescription',
        'roles.is_system as roleIsSystem',
        'roles.role_type as roleType',
      ])
      .where('user_organization_roles.user_id', 'in', userIds)
      .orderBy('organizations.name asc')
      .orderBy('roles.name asc')
      .execute()

    return assignments as UserOrganizationRoleAssignmentRow[]
  }

  const listAllPermissionCodesByUserId = async (userId: string): Promise<AllPermissionCode[]> => {
    const permissions = await db
      .selectFrom('user_global_roles')
      .innerJoin('role_permissions', 'role_permissions.role_id', 'user_global_roles.role_id')
      .select('role_permissions.permission_code as code')
      .where('user_global_roles.user_id', '=', userId)
      .distinct()
      .orderBy('role_permissions.permission_code asc')
      .execute()

    return permissions.map((permission) => permission.code as AllPermissionCode)
  }

  const listOrganizationPermissionCodesByUserId = async (
    userId: string,
  ): Promise<UserOrganizationPermissionRow[]> => {
    const permissions = await db
      .selectFrom('user_organization_roles')
      .innerJoin('role_permissions', 'role_permissions.role_id', 'user_organization_roles.role_id')
      .select([
        'user_organization_roles.organization_id as organizationId',
        'role_permissions.permission_code as code',
      ])
      .where('user_organization_roles.user_id', '=', userId)
      .distinct()
      .orderBy('user_organization_roles.organization_id asc')
      .orderBy('role_permissions.permission_code asc')
      .execute()

    return permissions as UserOrganizationPermissionRow[]
  }

  const listOrganizationPermissionCodesByUserAndOrganizationId = async (
    userId: string,
    organizationId: string,
  ): Promise<OrganizationPermissionCode[]> => {
    const permissions = await db
      .selectFrom('user_organization_roles')
      .innerJoin('role_permissions', 'role_permissions.role_id', 'user_organization_roles.role_id')
      .select('role_permissions.permission_code as code')
      .where('user_organization_roles.user_id', '=', userId)
      .where('user_organization_roles.organization_id', '=', organizationId)
      .distinct()
      .orderBy('role_permissions.permission_code asc')
      .execute()

    return permissions.map((permission) => permission.code as OrganizationPermissionCode)
  }

  const listPermissionCodesByUserId = async (userId: string): Promise<PermissionCode[]> => {
    const [allPermissions, organizationPermissions] = await Promise.all([
      listAllPermissionCodesByUserId(userId),
      listOrganizationPermissionCodesByUserId(userId),
    ])

    return [...new Set([
      ...allPermissions,
      ...organizationPermissions.map((permission) => permission.code),
    ])].sort() as PermissionCode[]
  }

  const listPermissionCodesByUserIds = async (userIds: string[]): Promise<UserPermissionRow[]> => {
    if (userIds.length === 0) {
      return []
    }

    const [allPermissions, organizationPermissions] = await Promise.all([
      db
        .selectFrom('user_global_roles')
        .innerJoin('role_permissions', 'role_permissions.role_id', 'user_global_roles.role_id')
        .select([
          'user_global_roles.user_id as userId',
          'role_permissions.permission_code as code',
        ])
        .where('user_global_roles.user_id', 'in', userIds)
        .distinct()
        .execute(),
      db
        .selectFrom('user_organization_roles')
        .innerJoin('role_permissions', 'role_permissions.role_id', 'user_organization_roles.role_id')
        .select([
          'user_organization_roles.user_id as userId',
          'role_permissions.permission_code as code',
        ])
        .where('user_organization_roles.user_id', 'in', userIds)
        .distinct()
        .execute(),
    ])

    const rows = [...allPermissions, ...organizationPermissions]
      .map((permission) => ({
        userId: permission.userId,
        code: permission.code as PermissionCode,
      }))

    const uniqueRows = new Map<string, UserPermissionRow>()

    for (const row of rows) {
      uniqueRows.set(`${row.userId}:${row.code}`, row)
    }

    return Array.from(uniqueRows.values()).sort((left, right) =>
      left.code.localeCompare(right.code),
    )
  }

  const createManaged = async (payload: {
    user: NewUserRow
    globalRoleIds: string[]
    organizationIds: string[]
    organizationRoleAssignments: Array<{ organizationId: string; roleId: string }>
  }) =>
    db.transaction().execute(async (trx) => {
      const createdUser = await trx
        .insertInto('users')
        .values(payload.user)
        .returningAll()
        .executeTakeFirstOrThrow()

      if (payload.globalRoleIds.length > 0) {
        await trx
          .insertInto('user_global_roles')
          .values(
            payload.globalRoleIds.map((roleId) => ({
              user_id: createdUser.id,
              role_id: roleId,
            })),
          )
          .execute()
      }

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

      if (payload.organizationRoleAssignments.length > 0) {
        await trx
          .insertInto('user_organization_roles')
          .values(
            payload.organizationRoleAssignments.map((assignment) => ({
              user_id: createdUser.id,
              organization_id: assignment.organizationId,
              role_id: assignment.roleId,
            })),
          )
          .execute()
      }

      return createdUser
    })

  const updateManaged = async (id: string, payload: {
    user: UserPatch
    globalRoleIds: string[]
    organizationIds: string[]
    organizationRoleAssignments: Array<{ organizationId: string; roleId: string }>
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
        .deleteFrom('user_global_roles')
        .where('user_id', '=', id)
        .execute()

      if (payload.globalRoleIds.length > 0) {
        await trx
          .insertInto('user_global_roles')
          .values(
            payload.globalRoleIds.map((roleId) => ({
              user_id: id,
              role_id: roleId,
            })),
          )
          .execute()
      }

      await trx
        .deleteFrom('user_organization_roles')
        .where('user_id', '=', id)
        .execute()

      if (payload.organizationRoleAssignments.length > 0) {
        await trx
          .insertInto('user_organization_roles')
          .values(
            payload.organizationRoleAssignments.map((assignment) => ({
              user_id: id,
              organization_id: assignment.organizationId,
              role_id: assignment.roleId,
            })),
          )
          .execute()
      }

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
    listGlobalRolesByUserId,
    listGlobalRolesByUserIds,
    listOrganizationRoleAssignmentsByUserId,
    listOrganizationRoleAssignmentsByUserIds,
    listAllPermissionCodesByUserId,
    listOrganizationPermissionCodesByUserId,
    listOrganizationPermissionCodesByUserAndOrganizationId,
    listPermissionCodesByUserId,
    listPermissionCodesByUserIds,
    createManaged,
    updateManaged,
  }
}
