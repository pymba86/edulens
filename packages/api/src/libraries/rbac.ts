import { randomUUID } from 'node:crypto'

import {
  isAllPermissionCode,
  isOrganizationPermissionCode,
  permissionCodes as availablePermissionCodes,
  permissionDefinitions,
  type AssignRolePermissionsDto,
  type CreateRoleDto,
  type PermissionCode,
  type PermissionDefinitionDto,
  type RoleDto,
  type RoleSummaryDto,
  type UpdateRoleDto,
} from '@edulens/shared'

import type { Queries } from '../deps.js'

import type { AuditLibrary } from './audit.js'

type RoleRow = Awaited<ReturnType<Queries['rbac']['listRoles']>>[number]

const mapRoleSummary = (role: RoleRow): RoleSummaryDto => ({
  id: role.id,
  code: role.code,
  name: role.name,
  description: role.description,
  isSystem: role.isSystem,
  roleType: role.roleType,
})

const mapRole = (role: RoleRow, permissionCodes: PermissionCode[]): RoleDto => ({
  ...mapRoleSummary(role),
  permissionCodes,
  createdAt: role.createdAt.toISOString(),
  updatedAt: role.updatedAt.toISOString(),
})

const normalizeCode = (code: string) => code.trim().toLowerCase()
const normalizeName = (name: string) => name.trim()
const normalizeDescription = (description?: string | null) => description?.trim() || null
const normalizePermissionCodes = (permissionCodes: PermissionCode[]) =>
  [...new Set(permissionCodes)]
const availablePermissionCodeSet = new Set<PermissionCode>(availablePermissionCodes)

export class RoleConflictError extends Error {}

export class RoleValidationError extends Error {}

export type RbacLibrary = ReturnType<typeof createRbacLibrary>

export const createRbacLibrary = (options: { queries: Queries; audit: AuditLibrary }) => {
  const listPermissions = async () =>
    permissionDefinitions.map((permission): PermissionDefinitionDto => ({
      ...permission,
    }))

  const buildRoles = async (roles: RoleRow[]) => {
    const permissionRows = await options.queries.rbac.listPermissionCodesByRoleIds(
      roles.map((role) => role.id),
    )

    const permissionCodesByRoleId = new Map<string, PermissionCode[]>()

    for (const permission of permissionRows) {
      const items = permissionCodesByRoleId.get(permission.roleId) ?? []
      items.push(permission.code)
      permissionCodesByRoleId.set(permission.roleId, items)
    }

    return roles.map((role) => mapRole(role, permissionCodesByRoleId.get(role.id) ?? []))
  }

  const listRoles = async () => buildRoles(await options.queries.rbac.listRoles())

  const getRoleById = async (id: string) => {
    const role = await options.queries.rbac.findRoleById(id)

    if (!role) {
      return null
    }

    const permissionCodes = (await options.queries.rbac.listPermissionCodesByRoleIds([id]))
      .map((permission) => permission.code)

    return mapRole(role, permissionCodes)
  }

  const resolvePermissionCodes = (roleType: RoleRow['roleType'], permissionCodes: PermissionCode[]) => {
    const normalizedCodes = normalizePermissionCodes(permissionCodes)

    if (normalizedCodes.length === 0) {
      return normalizedCodes
    }

    if (normalizedCodes.some((permissionCode) => !availablePermissionCodeSet.has(permissionCode))) {
      throw new RoleValidationError('Одно или несколько выбранных разрешений не существуют')
    }

    if (roleType === 'global' && normalizedCodes.some((permissionCode) => !isAllPermissionCode(permissionCode))) {
      throw new RoleValidationError('Административной роли можно назначать только глобальные разрешения')
    }

    if (roleType === 'organization' && normalizedCodes.some((permissionCode) => !isOrganizationPermissionCode(permissionCode))) {
      throw new RoleValidationError('Организационной роли можно назначать только организационные разрешения')
    }

    return normalizedCodes
  }

  const createRole = async (payload: CreateRoleDto, actorUserId?: string | null) => {
    const code = normalizeCode(payload.code)
    const name = normalizeName(payload.name)
    const description = normalizeDescription(payload.description)
    const existingRole = await options.queries.rbac.findRoleByCode(code)

    if (existingRole) {
      throw new RoleConflictError('Роль с таким кодом уже существует')
    }

    const now = new Date()

    await options.queries.rbac.createRole({
      role: {
        id: randomUUID(),
        code,
        name,
        description,
        is_system: false,
        role_type: payload.roleType,
        created_at: now,
        updated_at: now,
      },
    })

    const createdRole = await options.queries.rbac.findRoleByCode(code)

    if (!createdRole) {
      throw new Error('Role was not found after creation')
    }

    const result = mapRole(createdRole, [])

    await options.audit.log({
      userId: actorUserId,
      entityType: 'role',
      entityId: createdRole.id,
      action: 'create',
      after: result,
    })

    return result
  }

  const updateRole = async (id: string, payload: UpdateRoleDto, actorUserId?: string | null) => {
    const before = await getRoleById(id)

    if (!before) {
      return null
    }

    if (before.isSystem) {
      throw new RoleValidationError('Системные роли нельзя изменять')
    }

    const code = payload.code ? normalizeCode(payload.code) : before.code
    const name = payload.name ? normalizeName(payload.name) : before.name
    const description = payload.description === undefined
      ? before.description
      : normalizeDescription(payload.description)

    const existingRole = await options.queries.rbac.findRoleByCode(code)

    if (existingRole && existingRole.id !== id) {
      throw new RoleConflictError('Роль с таким кодом уже существует')
    }

    await options.queries.rbac.updateRole(id, {
      code,
      name,
      description,
      updated_at: new Date(),
    })

    const after = await getRoleById(id)

    if (!after) {
      throw new Error('Role was not found after update')
    }

    await options.audit.log({
      userId: actorUserId,
      entityType: 'role',
      entityId: id,
      action: 'update',
      before,
      after,
    })

    return after
  }

  const assignRolePermissions = async (
    id: string,
    payload: AssignRolePermissionsDto,
    actorUserId?: string | null,
  ) => {
    const before = await getRoleById(id)

    if (!before) {
      return null
    }

    if (before.isSystem) {
      throw new RoleValidationError('Системные роли нельзя изменять')
    }

    const permissionCodes = resolvePermissionCodes(before.roleType, payload.permissionCodes)

    await options.queries.rbac.replaceRolePermissions(id, permissionCodes)

    const after = await getRoleById(id)

    if (!after) {
      throw new Error('Role was not found after permissions update')
    }

    await options.audit.log({
      userId: actorUserId,
      entityType: 'role',
      entityId: id,
      action: 'assign_permissions',
      before,
      after,
    })

    return after
  }

  const deleteRole = async (id: string, actorUserId?: string | null) => {
    const before = await getRoleById(id)

    if (!before) {
      return null
    }

    if (before.isSystem) {
      throw new RoleValidationError('Системные роли нельзя удалять')
    }

    const usersCount = await options.queries.rbac.countUsersByRoleId(id)

    if (usersCount > 0) {
      throw new RoleValidationError('Нельзя удалить роль, пока она назначена пользователям')
    }

    await options.queries.rbac.deleteRole(id)

    await options.audit.log({
      userId: actorUserId,
      entityType: 'role',
      entityId: id,
      action: 'delete',
      before,
    })

    return {
      id,
    }
  }

  return {
    listPermissions,
    listRoles,
    getRoleById,
    createRole,
    updateRole,
    assignRolePermissions,
    deleteRole,
    mapRoleSummary,
  }
}
