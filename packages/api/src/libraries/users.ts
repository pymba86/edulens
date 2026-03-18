import { randomUUID } from 'node:crypto'

import bcryptjs from 'bcryptjs'

import type {
  AuthOrganizationDto,
  CreateUserAccountDto,
  SelectOptionDto,
  UpdateUserAccountDto,
  UserAccountDto,
} from '@edulens/shared'

import type { Queries } from '../deps.js'

import type { AuditLibrary } from './audit.js'

type ManagedUser = Awaited<ReturnType<Queries['users']['findManagedById']>>
type ManagedUserListItem = Awaited<ReturnType<Queries['users']['listManaged']>>[number]
type ManagedOrganization = Awaited<ReturnType<Queries['users']['listOrganizationsByUserId']>>[number]

const mapOrganization = (organization: ManagedOrganization): AuthOrganizationDto => ({
  id: organization.id,
  name: organization.name,
  shortName: organization.shortName,
  isActive: organization.isActive,
})

const mapUserAccount = (
  user: Exclude<ManagedUser | ManagedUserListItem, undefined>,
  organizations: AuthOrganizationDto[],
): UserAccountDto => ({
  id: user.id,
  email: user.email,
  fullName: user.fullName,
  roleCode: user.roleCode,
  roleName: user.roleName,
  isActive: user.isActive,
  organizationId: user.organizationId,
  organizations,
  createdAt: user.createdAt.toISOString(),
  updatedAt: user.updatedAt.toISOString(),
})

const normalizeEmail = (email: string) => email.trim().toLowerCase()
const normalizeFullName = (fullName: string) => fullName.trim()
const normalizeOrganizationIds = (organizationIds?: string[]) =>
  [...new Set((organizationIds ?? []).filter(Boolean))]

export class UserAccountConflictError extends Error {}

export class UserAccountValidationError extends Error {}

export type UserLibrary = ReturnType<typeof createUserLibrary>

export const createUserLibrary = (options: { queries: Queries; audit: AuditLibrary }) => {
  const listUsers = async () => {
    const users = await options.queries.users.listManaged()
    const organizationRows = await options.queries.users.listOrganizationsByUserIds(
      users.map((user) => user.id),
    )

    const organizationsByUserId = new Map<string, AuthOrganizationDto[]>()

    for (const organization of organizationRows) {
      const items = organizationsByUserId.get(organization.userId) ?? []
      items.push({
        id: organization.id,
        name: organization.name,
        shortName: organization.shortName,
        isActive: organization.isActive,
      })
      organizationsByUserId.set(organization.userId, items)
    }

    return users.map((user) => mapUserAccount(user, organizationsByUserId.get(user.id) ?? []))
  }

  const getUserById = async (id: string) => {
    const user = await options.queries.users.findManagedById(id)

    if (!user) {
      return null
    }

    const organizations = (await options.queries.users.listOrganizationsByUserId(id)).map(mapOrganization)
    return mapUserAccount(user, organizations)
  }

  const listRoles = async (): Promise<SelectOptionDto[]> =>
    (await options.queries.users.listRoles()).map((role) => ({
      value: role.code,
      label: role.name,
    }))

  const resolveRole = async (roleCode: CreateUserAccountDto['roleCode']) => {
    const role = await options.queries.users.findRoleByCode(roleCode)

    if (!role) {
      throw new UserAccountValidationError('Выбранная роль не найдена')
    }

    return role
  }

  const resolveOrganizationAssignments = async (payload: {
    roleCode: CreateUserAccountDto['roleCode']
    organizationIds?: string[]
    organizationId?: string | null
  }) => {
    if (payload.roleCode !== 'organization_operator') {
      return {
        organizationIds: [] as string[],
        organizationId: null,
      }
    }

    const organizationIds = normalizeOrganizationIds(payload.organizationIds)

    if (organizationIds.length === 0) {
      throw new UserAccountValidationError('Оператор должен быть привязан хотя бы к одной организации')
    }

    const availableOrganizations = await options.queries.organizations.list()
    const availableOrganizationIds = new Set(availableOrganizations.map((organization) => organization.id))

    if (organizationIds.some((organizationId) => !availableOrganizationIds.has(organizationId))) {
      throw new UserAccountValidationError('Одна или несколько выбранных организаций не существуют')
    }

    if (payload.organizationId && !organizationIds.includes(payload.organizationId)) {
      throw new UserAccountValidationError('Активная организация должна входить в список назначенных')
    }

    return {
      organizationIds,
      organizationId: payload.organizationId ?? organizationIds[0] ?? null,
    }
  }

  const createUser = async (payload: CreateUserAccountDto, actorUserId?: string | null) => {
    const email = normalizeEmail(payload.email)
    const existingUser = await options.queries.users.findUserByEmail(email)

    if (existingUser) {
      throw new UserAccountConflictError('Пользователь с таким email уже существует')
    }

    const role = await resolveRole(payload.roleCode)
    const organizationAssignment = await resolveOrganizationAssignments(payload)
    const userId = randomUUID()

    await options.queries.users.createManaged({
      user: {
        id: userId,
        email,
        password_hash: bcryptjs.hashSync(payload.password, 10),
        full_name: normalizeFullName(payload.fullName),
        organization_id: organizationAssignment.organizationId,
        is_active: payload.isActive ?? true,
      },
      roleId: role.id,
      organizationIds: organizationAssignment.organizationIds,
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

    const roleCode = payload.roleCode ?? before.roleCode
    const role = await resolveRole(roleCode)
    const organizationAssignment = await resolveOrganizationAssignments({
      roleCode,
      organizationIds: payload.organizationIds ?? before.organizations.map((organization) => organization.id),
      organizationId: payload.organizationId === undefined ? before.organizationId : payload.organizationId,
    })

    await options.queries.users.updateManaged(id, {
      user: {
        email,
        full_name: payload.fullName ? normalizeFullName(payload.fullName) : before.fullName,
        organization_id: organizationAssignment.organizationId,
        is_active: payload.isActive ?? before.isActive,
        password_hash: payload.password ? bcryptjs.hashSync(payload.password, 10) : undefined,
        updated_at: new Date(),
      },
      roleId: role.id,
      organizationIds: organizationAssignment.organizationIds,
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
    listRoles,
    createUser,
    updateUser,
  }
}
