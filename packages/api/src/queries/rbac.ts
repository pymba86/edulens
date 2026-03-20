import type { DB } from '../db/index.js'

import type { PermissionCode, RoleType } from '@edulens/shared'

export interface RoleRow {
  id: string
  code: string
  name: string
  description: string | null
  isSystem: boolean
  roleType: RoleType
  createdAt: Date
  updatedAt: Date
}

const selectRole = (db: DB) =>
  db
    .selectFrom('roles')
    .select([
      'id as id',
      'code as code',
      'name as name',
      'description as description',
      'is_system as isSystem',
      'role_type as roleType',
      'created_at as createdAt',
      'updated_at as updatedAt',
    ])

export const createRbacQueries = (db: DB) => {
  const listRoles = async (): Promise<RoleRow[]> => {
    const roles = await selectRole(db)
      .orderBy('name asc')
      .execute()

    return roles as RoleRow[]
  }

  const findRoleById = async (id: string): Promise<RoleRow | undefined> => {
    const role = await selectRole(db)
      .where('id', '=', id)
      .executeTakeFirst()

    return role as RoleRow | undefined
  }

  const findRoleByCode = async (code: string): Promise<RoleRow | undefined> => {
    const role = await selectRole(db)
      .where('code', '=', code)
      .executeTakeFirst()

    return role as RoleRow | undefined
  }

  const findRolesByIds = async (ids: string[]): Promise<RoleRow[]> => {
    if (ids.length === 0) {
      return []
    }

    const roles = await selectRole(db)
      .where('id', 'in', ids)
      .execute()

    return roles as RoleRow[]
  }

  const listPermissionCodesByRoleIds = async (roleIds: string[]) => {
    if (roleIds.length === 0) {
      return []
    }

    const permissions = await db
      .selectFrom('role_permissions')
      .select([
        'role_permissions.role_id as roleId',
        'role_permissions.permission_code as code',
      ])
      .where('role_permissions.role_id', 'in', roleIds)
      .orderBy('role_permissions.permission_code asc')
      .execute()

    return permissions as Array<{ roleId: string; code: PermissionCode }>
  }

  const createRole = async (payload: {
    role: {
      id: string
      code: string
      name: string
      description: string | null
      is_system: boolean
      role_type: RoleType
      created_at: Date
      updated_at: Date
    }
  }) =>
    db
      .insertInto('roles')
      .values(payload.role)
      .returningAll()
      .executeTakeFirstOrThrow()

  const updateRole = async (id: string, payload: {
    code?: string
    name?: string
    description?: string | null
    updated_at: Date
  }) =>
    db
      .updateTable('roles')
      .set(payload)
      .where('id', '=', id)
      .returningAll()
      .executeTakeFirst()

  const replaceRolePermissions = async (roleId: string, permissionCodes: PermissionCode[]) =>
    db.transaction().execute(async (trx) => {
      await trx
        .deleteFrom('role_permissions')
        .where('role_id', '=', roleId)
        .execute()

      if (permissionCodes.length === 0) {
        return
      }

      await trx
        .insertInto('role_permissions')
        .values(
          permissionCodes.map((permissionCode) => ({
            role_id: roleId,
            permission_code: permissionCode,
          })),
        )
        .execute()
    })

  const deleteRole = async (id: string) => {
    const deleted = await db
      .deleteFrom('roles')
      .where('id', '=', id)
      .returning('id')
      .executeTakeFirst()

    return deleted
  }

  const countUsersByRoleId = async (roleId: string) => {
    const [globalRow, organizationRow] = await Promise.all([
      db
        .selectFrom('user_global_roles')
        .select((eb) => eb.fn.countAll<string>().as('count'))
        .where('role_id', '=', roleId)
        .executeTakeFirstOrThrow(),
      db
        .selectFrom('user_organization_roles')
        .select((eb) => eb.fn.countAll<string>().as('count'))
        .where('role_id', '=', roleId)
        .executeTakeFirstOrThrow(),
    ])

    return Number(globalRow.count) + Number(organizationRow.count)
  }

  return {
    listRoles,
    findRoleById,
    findRoleByCode,
    findRolesByIds,
    listPermissionCodesByRoleIds,
    createRole,
    updateRole,
    replaceRolePermissions,
    deleteRole,
    countUsersByRoleId,
  }
}
