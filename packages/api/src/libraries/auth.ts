import bcryptjs from 'bcryptjs'
import { randomUUID } from 'node:crypto'

import type {
  AllPermissionCode,
  AuthOrganizationDto,
  CurrentUserDto,
  LoginRequestDto,
  OrganizationPermissionCode,
} from '@edulens/shared'
import {
  resolveAllPermissionCodes,
  resolveOrganizationPermissionCodes,
} from '@edulens/shared'

import { Queries } from '../deps.js'

type AuthUser = Awaited<ReturnType<Queries['users']['findById']>>
type AuthUserWithPassword = Awaited<ReturnType<Queries['users']['findByEmail']>>
type AuthOrganizationMembership = Awaited<ReturnType<Queries['users']['listOrganizationsByUserId']>>[number]

const verifyPassword = (password: string, passwordHash: string) => {
  if (passwordHash.startsWith('plain:')) {
    return passwordHash.slice(6) === password
  }

  return bcryptjs.compareSync(password, passwordHash)
}

const mapOrganization = (
  organization: Pick<AuthOrganizationMembership, 'id' | 'name' | 'shortName' | 'isActive'>,
): AuthOrganizationDto => ({
  id: organization.id,
  name: organization.name,
  shortName: organization.shortName,
  isActive: organization.isActive,
})

const buildOrganizations = (memberships: AuthOrganizationMembership[]) => {
  const organizationsById = new Map<string, AuthOrganizationDto>()

  for (const organization of memberships) {
    organizationsById.set(organization.id, mapOrganization(organization))
  }

  return Array.from(organizationsById.values()).sort((left, right) => left.name.localeCompare(right.name))
}

const resolveActiveOrganizationId = (params: {
  activeOrganizationId: string | null
  organizations: AuthOrganizationDto[]
}) => {
  const organizationIds = new Set(params.organizations.map((organization) => organization.id))

  if (params.activeOrganizationId && organizationIds.has(params.activeOrganizationId)) {
    return params.activeOrganizationId
  }

  if (params.organizations.length === 1) {
    return params.organizations[0]?.id ?? null
  }

  return null
}

const buildCurrentUser = (params: {
  user: Exclude<AuthUser, undefined>
  organizations: AuthOrganizationDto[]
  allPermissionCodes: AllPermissionCode[]
  activeOrganizationId: string | null
  activeOrganizationPermissionCodes: OrganizationPermissionCode[]
}): CurrentUserDto => {
  const resolvedActiveOrganizationId = resolveActiveOrganizationId({
    activeOrganizationId: params.activeOrganizationId,
    organizations: params.organizations,
  })

  if (resolvedActiveOrganizationId) {
    return {
      id: params.user.id,
      email: params.user.email,
      fullName: params.user.fullName,
      contextType: 'organization',
      allPermissionCodes: resolveAllPermissionCodes(params.allPermissionCodes),
      activeOrganizationId: resolvedActiveOrganizationId,
      activeOrganizationPermissionCodes: resolveOrganizationPermissionCodes(
        params.activeOrganizationPermissionCodes,
      ),
      organizations: params.organizations,
    }
  }

  return {
    id: params.user.id,
    email: params.user.email,
    fullName: params.user.fullName,
    contextType: 'base',
    allPermissionCodes: resolveAllPermissionCodes(params.allPermissionCodes),
    activeOrganizationId: null,
    activeOrganizationPermissionCodes: [],
    organizations: params.organizations,
  }
}

const isActiveUser = (user: AuthUserWithPassword): user is NonNullable<AuthUserWithPassword> => Boolean(user?.isActive)

const mapUser = async (
  user: AuthUser,
  queries: Queries,
  activeOrganizationId: string | null = null,
): Promise<CurrentUserDto | null> => {
  if (!user || !user.isActive) {
    return null
  }

  const [organizationMemberships, allPermissionCodes] = await Promise.all([
    queries.users.listOrganizationsByUserId(user.id),
    queries.users.listAllPermissionCodesByUserId(user.id),
  ])
  const organizations = buildOrganizations(organizationMemberships)
  const resolvedActiveOrganizationId = resolveActiveOrganizationId({
    activeOrganizationId,
    organizations,
  })
  const activeOrganizationPermissionCodes = resolvedActiveOrganizationId
    ? await queries.users.listOrganizationPermissionCodesByUserAndOrganizationId(
      user.id,
      resolvedActiveOrganizationId,
    )
    : []

  if (allPermissionCodes.length === 0 && organizations.length === 0) {
    return null
  }

  return buildCurrentUser({
    user,
    organizations,
    allPermissionCodes,
    activeOrganizationId: resolvedActiveOrganizationId,
    activeOrganizationPermissionCodes,
  })
}

export const createAuthLibrary = (options: {
  queries: Queries
  sessionTtlMs: number
}) => {
  const getNextExpirationDate = () =>
    new Date(Date.now() + options.sessionTtlMs)

  const createSession = async (user: CurrentUserDto) => {
    const sessionId = randomUUID()

    await options.queries.sessions.create({
      id: sessionId,
      userId: user.id,
      activeOrganizationId: user.activeOrganizationId,
      currentUser: user,
      expiresAt: getNextExpirationDate(),
    })

    return {
      sessionId,
      user,
    }
  }

  const login = async (payload: LoginRequestDto) => {
    const user = await options.queries.users.findByEmail(payload.email)

    if (!isActiveUser(user)) {
      return null
    }

    const isPasswordValid = verifyPassword(payload.password, user.passwordHash)

    if (!isPasswordValid) {
      return null
    }

    const profile = await mapUser(user, options.queries, null)

    if (!profile) {
      return null
    }

    return createSession(profile)
  }

  const getCurrentUserById = async (id: string) => {
    const user = await options.queries.users.findById(id)
    return mapUser(user, options.queries)
  }

  const getCurrentUserBySessionId = async (
    sessionId: string,
    options_: { refresh?: boolean } = {},
  ) => {
    const session = await options.queries.sessions.findById(sessionId)

    if (!session) {
      return null
    }

    if (session.expiresAt.getTime() <= Date.now()) {
      await options.queries.sessions.deleteById(sessionId)
      return null
    }

    if (options_.refresh) {
      await options.queries.sessions.touch(sessionId, getNextExpirationDate())
    }

    if (session.currentUser) {
      return session.currentUser
    }

    const user = await options.queries.users.findById(session.userId)
    const currentUser = await mapUser(user, options.queries, session.activeOrganizationId)

    if (!currentUser) {
      await options.queries.sessions.deleteById(sessionId)
      return null
    }

    await options.queries.sessions.replaceCurrentUser({
      id: sessionId,
      activeOrganizationId: currentUser.activeOrganizationId,
      currentUser,
    })

    return currentUser
  }

  const logout = async (sessionId: string) => {
    await options.queries.sessions.deleteById(sessionId)
  }

  const switchOrganization = async (
    sessionId: string,
    userId: string,
    organizationId: string,
  ) => {
    const session = await options.queries.sessions.findById(sessionId)

    if (!session || session.userId !== userId) {
      return null
    }

    const availableOrganizations = session.currentUser?.organizations
      ?? await options.queries.users.listOrganizationsByUserId(userId)

    if (!availableOrganizations.some((organization) => organization.id === organizationId)) {
      return null
    }

    const user = await options.queries.users.findById(userId)
    const updatedProfile = await mapUser(user, options.queries, organizationId)

    if (!updatedProfile || updatedProfile.activeOrganizationId !== organizationId) {
      return null
    }

    await options.queries.sessions.replaceCurrentUser({
      id: sessionId,
      activeOrganizationId: organizationId,
      currentUser: updatedProfile,
    })

    return updatedProfile
  }

  return {
    login,
    getCurrentUserById,
    getCurrentUserBySessionId,
    logout,
    switchOrganization,
  }
}
