import { randomUUID } from 'node:crypto'

import bcryptjs from 'bcryptjs'

import type {
  AuthOrganizationDto,
  CreateUserAccountDto,
  PermissionCode,
  RoleSummaryDto,
  UpdateUserAccountDto,
  UserAccountDto,
  UserOrganizationRoleAssignmentDto,
} from '@edulens/shared'

import type { Queries } from '../deps.js'

import type { AuditLibrary } from './audit.js'

type ManagedUser = Awaited<ReturnType<Queries['users']['findManagedById']>>
type ManagedUserListItem = Awaited<ReturnType<Queries['users']['listManaged']>>[number]
type ManagedGlobalRole = Awaited<ReturnType<Queries['users']['listGlobalRolesByUserId']>>[number]
type ManagedOrganization = Awaited<ReturnType<Queries['users']['listOrganizationsByUserId']>>[number]
type ManagedOrganizationRoleAssignment = Awaited<
  ReturnType<Queries['users']['listOrganizationRoleAssignmentsByUserId']>
>[number]

const mapMembershipOrganization = (
  organization: Pick<ManagedOrganization, 'id' | 'name' | 'shortName' | 'isActive'>,
): AuthOrganizationDto => ({
  id: organization.id,
  name: organization.name,
  shortName: organization.shortName,
  isActive: organization.isActive,
})

const mapAssignmentOrganization = (
  organization: Pick<ManagedOrganizationRoleAssignment, 'organizationId' | 'organizationName' | 'organizationShortName' | 'organizationIsActive'>,
): AuthOrganizationDto => ({
  id: organization.organizationId,
  name: organization.organizationName,
  shortName: organization.organizationShortName,
  isActive: organization.organizationIsActive,
})

const mapRoleSummary = (
  role: Pick<ManagedGlobalRole, 'id' | 'code' | 'name' | 'description' | 'isSystem' | 'roleType'>,
): RoleSummaryDto => ({
  id: role.id,
  code: role.code,
  name: role.name,
  description: role.description,
  isSystem: role.isSystem,
  roleType: role.roleType,
})

const mapOrganizationRoleAssignment = (
  assignment: ManagedOrganizationRoleAssignment,
): UserOrganizationRoleAssignmentDto => ({
  organization: mapAssignmentOrganization(assignment),
  role: {
    id: assignment.roleId,
    code: assignment.roleCode,
    name: assignment.roleName,
    description: assignment.roleDescription,
    isSystem: assignment.roleIsSystem,
    roleType: assignment.roleType,
  },
})

const normalizeEmail = (email: string) => email.trim().toLowerCase()
const normalizeFullName = (fullName: string) => fullName.trim()
const normalizeGlobalRoleIds = (roleIds?: string[]) => [...new Set((roleIds ?? []).filter(Boolean))]
const normalizeOrganizationIds = (organizationIds?: string[]) =>
  [...new Set((organizationIds ?? []).filter(Boolean))]
const normalizeOrganizationRoleAssignments = (
  assignments?: Array<{ organizationId: string; roleId: string }>,
) => {
  const uniqueAssignments = new Map<string, { organizationId: string; roleId: string }>()

  for (const assignment of assignments ?? []) {
    if (!assignment.organizationId || !assignment.roleId) {
      continue
    }

    uniqueAssignments.set(
      `${assignment.organizationId}:${assignment.roleId}`,
      {
        organizationId: assignment.organizationId,
        roleId: assignment.roleId,
      },
    )
  }

  return Array.from(uniqueAssignments.values())
}

const buildUniqueRoles = (params: {
  globalRoles: RoleSummaryDto[]
  organizationRoleAssignments: UserOrganizationRoleAssignmentDto[]
}) => {
  const rolesById = new Map<string, RoleSummaryDto>()

  for (const role of params.globalRoles) {
    rolesById.set(role.id, role)
  }

  for (const assignment of params.organizationRoleAssignments) {
    rolesById.set(assignment.role.id, assignment.role)
  }

  return Array.from(rolesById.values()).sort((left, right) => left.name.localeCompare(right.name))
}

const buildUniqueOrganizations = (params: {
  organizations: AuthOrganizationDto[]
  assignments: UserOrganizationRoleAssignmentDto[]
}) => {
  const organizationsById = new Map<string, AuthOrganizationDto>()

  for (const organization of params.organizations) {
    organizationsById.set(organization.id, organization)
  }

  for (const assignment of params.assignments) {
    organizationsById.set(assignment.organization.id, assignment.organization)
  }

  return Array.from(organizationsById.values()).sort((left, right) => left.name.localeCompare(right.name))
}

const mapUserAccount = (
  user: Exclude<ManagedUser | ManagedUserListItem, undefined>,
  organizations: AuthOrganizationDto[],
  globalRoles: RoleSummaryDto[],
  organizationRoleAssignments: UserOrganizationRoleAssignmentDto[],
  permissionCodes: PermissionCode[],
): UserAccountDto => ({
  id: user.id,
  email: user.email,
  fullName: user.fullName,
  roles: buildUniqueRoles({
    globalRoles,
    organizationRoleAssignments,
  }),
  globalRoles,
  organizationRoleAssignments,
  permissionCodes,
  isActive: user.isActive,
  organizations: buildUniqueOrganizations({
    organizations,
    assignments: organizationRoleAssignments,
  }),
  createdAt: user.createdAt.toISOString(),
  updatedAt: user.updatedAt.toISOString(),
})

export class UserAccountConflictError extends Error {}

export class UserAccountValidationError extends Error {}

export type UserLibrary = ReturnType<typeof createUserLibrary>

export const createUserLibrary = (options: { queries: Queries; audit: AuditLibrary }) => {
  const listUsers = async () => {
    const users = await options.queries.users.listManaged()
    const userIds = users.map((user) => user.id)
    const [
      organizationRows,
      globalRoleRows,
      organizationRoleRows,
      permissionRows,
    ] = await Promise.all([
      options.queries.users.listOrganizationsByUserIds(userIds),
      options.queries.users.listGlobalRolesByUserIds(userIds),
      options.queries.users.listOrganizationRoleAssignmentsByUserIds(userIds),
      options.queries.users.listPermissionCodesByUserIds(userIds),
    ])

    const organizationsByUserId = new Map<string, AuthOrganizationDto[]>()
    const globalRolesByUserId = new Map<string, RoleSummaryDto[]>()
    const organizationAssignmentsByUserId = new Map<string, UserOrganizationRoleAssignmentDto[]>()
    const permissionCodesByUserId = new Map<string, PermissionCode[]>()

    for (const organization of organizationRows) {
      const items = organizationsByUserId.get(organization.userId) ?? []
      items.push(mapMembershipOrganization(organization))
      organizationsByUserId.set(organization.userId, items)
    }

    for (const role of globalRoleRows) {
      const items = globalRolesByUserId.get(role.userId) ?? []
      items.push(mapRoleSummary(role))
      globalRolesByUserId.set(role.userId, items)
    }

    for (const assignment of organizationRoleRows) {
      const items = organizationAssignmentsByUserId.get(assignment.userId) ?? []
      items.push(mapOrganizationRoleAssignment(assignment))
      organizationAssignmentsByUserId.set(assignment.userId, items)
    }

    for (const permission of permissionRows) {
      const items = permissionCodesByUserId.get(permission.userId) ?? []
      items.push(permission.code)
      permissionCodesByUserId.set(permission.userId, items)
    }

    return users.map((user) => mapUserAccount(
      user,
      organizationsByUserId.get(user.id) ?? [],
      globalRolesByUserId.get(user.id) ?? [],
      organizationAssignmentsByUserId.get(user.id) ?? [],
      permissionCodesByUserId.get(user.id) ?? [],
    ))
  }

  const getUserById = async (id: string) => {
    const user = await options.queries.users.findManagedById(id)

    if (!user) {
      return null
    }

    const [organizations, globalRoles, organizationRoleAssignments, permissionCodes] = await Promise.all([
      options.queries.users.listOrganizationsByUserId(id),
      options.queries.users.listGlobalRolesByUserId(id),
      options.queries.users.listOrganizationRoleAssignmentsByUserId(id),
      options.queries.users.listPermissionCodesByUserId(id),
    ])

    return mapUserAccount(
      user,
      organizations.map(mapMembershipOrganization),
      globalRoles.map(mapRoleSummary),
      organizationRoleAssignments.map(mapOrganizationRoleAssignment),
      permissionCodes,
    )
  }

  const resolveGlobalRoles = async (globalRoleIds: string[]) => {
    const normalizedRoleIds = normalizeGlobalRoleIds(globalRoleIds)

    if (normalizedRoleIds.length === 0) {
      return {
        globalRoleIds: normalizedRoleIds,
      }
    }

    const roles = await options.queries.rbac.findRolesByIds(normalizedRoleIds)

    if (roles.length !== normalizedRoleIds.length) {
      throw new UserAccountValidationError('Одна или несколько выбранных глобальных ролей не существуют')
    }

    if (roles.some((role) => role.roleType !== 'global')) {
      throw new UserAccountValidationError('Выбрана роль неверного типа в списке глобальных ролей')
    }

    return {
      globalRoleIds: normalizedRoleIds,
    }
  }

  const resolveOrganizations = async (organizationIds: string[]) => {
    const normalizedOrganizationIds = normalizeOrganizationIds(organizationIds)

    if (normalizedOrganizationIds.length === 0) {
      return {
        organizationIds: normalizedOrganizationIds,
      }
    }

    const availableOrganizations = await options.queries.organizations.list()
    const availableOrganizationIds = new Set(availableOrganizations.map((organization) => organization.id))

    if (normalizedOrganizationIds.some((organizationId) => !availableOrganizationIds.has(organizationId))) {
      throw new UserAccountValidationError('Одна или несколько выбранных организаций не существуют')
    }

    return {
      organizationIds: normalizedOrganizationIds,
    }
  }

  const resolveOrganizationRoleAssignments = async (
    organizationRoleAssignments: Array<{ organizationId: string; roleId: string }>,
  ) => {
    const normalizedAssignments = normalizeOrganizationRoleAssignments(organizationRoleAssignments)

    if (normalizedAssignments.length === 0) {
      return {
        organizationRoleAssignments: normalizedAssignments,
      }
    }

    const [availableOrganizations, roles] = await Promise.all([
      options.queries.organizations.list(),
      options.queries.rbac.findRolesByIds(
        [...new Set(normalizedAssignments.map((assignment) => assignment.roleId))],
      ),
    ])

    const availableOrganizationIds = new Set(availableOrganizations.map((organization) => organization.id))
    const rolesById = new Map(roles.map((role) => [role.id, role]))

    if (normalizedAssignments.some((assignment) => !availableOrganizationIds.has(assignment.organizationId))) {
      throw new UserAccountValidationError('Одна или несколько выбранных организаций не существуют')
    }

    if (rolesById.size !== [...new Set(normalizedAssignments.map((assignment) => assignment.roleId))].length) {
      throw new UserAccountValidationError('Одна или несколько выбранных организационных ролей не существуют')
    }

    if (normalizedAssignments.some((assignment) => rolesById.get(assignment.roleId)?.roleType !== 'organization')) {
      throw new UserAccountValidationError('Выбрана роль неверного типа в списке организационных назначений')
    }

    return {
      organizationRoleAssignments: normalizedAssignments,
    }
  }

  const resolveAssignments = async (payload: {
    globalRoleIds: string[]
    organizationIds: string[]
    organizationRoleAssignments: Array<{ organizationId: string; roleId: string }>
  }) => {
    const [globalRoles, organizations, organizationRoles] = await Promise.all([
      resolveGlobalRoles(payload.globalRoleIds),
      resolveOrganizations(payload.organizationIds),
      resolveOrganizationRoleAssignments(payload.organizationRoleAssignments),
    ])

    if (globalRoles.globalRoleIds.length === 0 && organizationRoles.organizationRoleAssignments.length === 0) {
      throw new UserAccountValidationError('Пользователю нужно назначить хотя бы одну роль')
    }

    const organizationIds = [...new Set([
      ...organizations.organizationIds,
      ...organizationRoles.organizationRoleAssignments.map((assignment) => assignment.organizationId),
    ])]

    return {
      globalRoleIds: globalRoles.globalRoleIds,
      organizationIds,
      organizationRoleAssignments: organizationRoles.organizationRoleAssignments,
    }
  }

  const createUser = async (payload: CreateUserAccountDto, actorUserId?: string | null) => {
    const email = normalizeEmail(payload.email)
    const existingUser = await options.queries.users.findUserByEmail(email)

    if (existingUser) {
      throw new UserAccountConflictError('Пользователь с таким email уже существует')
    }

    const assignments = await resolveAssignments(payload)
    const userId = randomUUID()

    await options.queries.users.createManaged({
      user: {
        id: userId,
        email,
        password_hash: bcryptjs.hashSync(payload.password, 10),
        full_name: normalizeFullName(payload.fullName),
        is_active: payload.isActive ?? true,
      },
      globalRoleIds: assignments.globalRoleIds,
      organizationIds: assignments.organizationIds,
      organizationRoleAssignments: assignments.organizationRoleAssignments,
    })

    const createdUser = await getUserById(userId)

    if (!createdUser) {
      throw new Error('User was not found after creation')
    }

    await options.audit.log({
      userId: actorUserId,
      entityType: 'user',
      entityId: userId,
      action: 'create',
      after: createdUser,
    })

    return createdUser
  }

  const updateUser = async (id: string, payload: UpdateUserAccountDto, actorUserId?: string | null) => {
    const before = await getUserById(id)

    if (!before) {
      return null
    }

    const email = payload.email ? normalizeEmail(payload.email) : before.email
    const existingUser = await options.queries.users.findUserByEmail(email)

    if (existingUser && existingUser.id !== id) {
      throw new UserAccountConflictError('Пользователь с таким email уже существует')
    }

    const assignments = await resolveAssignments({
      globalRoleIds: payload.globalRoleIds ?? before.globalRoles.map((role) => role.id),
      organizationIds: payload.organizationIds ?? before.organizations.map((organization) => organization.id),
      organizationRoleAssignments: payload.organizationRoleAssignments ?? before.organizationRoleAssignments.map((assignment) => ({
        organizationId: assignment.organization.id,
        roleId: assignment.role.id,
      })),
    })

    await options.queries.users.updateManaged(id, {
      user: {
        email,
        full_name: payload.fullName ? normalizeFullName(payload.fullName) : before.fullName,
        is_active: payload.isActive ?? before.isActive,
        password_hash: payload.password ? bcryptjs.hashSync(payload.password, 10) : undefined,
        updated_at: new Date(),
      },
      globalRoleIds: assignments.globalRoleIds,
      organizationIds: assignments.organizationIds,
      organizationRoleAssignments: assignments.organizationRoleAssignments,
    })

    const after = await getUserById(id)

    if (!after) {
      throw new Error('User was not found after update')
    }

    await options.audit.log({
      userId: actorUserId,
      entityType: 'user',
      entityId: id,
      action: 'update',
      before,
      after,
    })

    return after
  }

  return {
    listUsers,
    getUserById,
    createUser,
    updateUser,
  }
}
