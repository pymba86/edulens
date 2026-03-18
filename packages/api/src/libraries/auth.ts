import bcryptjs from 'bcryptjs'
import { sign } from 'hono/jwt'

import type {
  AuthOrganizationDto,
  AuthResponseDto,
  CurrentUserDto,
  LoginRequestDto,
} from '@edulens/shared'
import { Queries } from "../deps.js";

type AuthUser = Awaited<ReturnType<Queries['users']['findById']>>
type AuthUserWithPassword = Awaited<ReturnType<Queries['users']['findByEmail']>>
type AuthOrganization = Awaited<ReturnType<Queries['users']['listOrganizationsByUserId']>>[number]

const verifyPassword = (password: string, passwordHash: string) => {
  if (passwordHash.startsWith('plain:')) {
    return passwordHash.slice(6) === password
  }

  return bcryptjs.compareSync(password, passwordHash)
}

const mapOrganization = (organization: AuthOrganization): AuthOrganizationDto => ({
  id: organization.id,
  name: organization.name,
  shortName: organization.shortName,
  isActive: organization.isActive,
})

const mapUser = async (
  user: AuthUser,
  queries: Queries,
): Promise<CurrentUserDto | null> => {
  if (!user || !user.isActive) {
    return null
  }

  const organizations = (await queries.users.listOrganizationsByUserId(user.id)).map(mapOrganization)

  if (user.roleCode === 'organization_operator' && organizations.length === 0) {
    return null
  }

  const activeOrganizationId = user.roleCode === 'organization_operator'
    ? organizations.find((organization) => organization.id === user.organizationId)?.id
      ?? organizations[0]?.id
      ?? null
    : user.organizationId

  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    roleCode: user.roleCode,
    organizationId: activeOrganizationId,
    organizations,
  }
}

const isActiveUser = (user: AuthUserWithPassword): user is NonNullable<AuthUserWithPassword> => Boolean(user?.isActive)

export const createAuthLibrary = (options: { queries: Queries; jwtSecret: string }) => {
  const createAuthResponse = async (user: CurrentUserDto): Promise<AuthResponseDto> => ({
    token: await sign(
      {
        sub: user.id,
        roleCode: user.roleCode,
        organizationId: user.organizationId,
        exp: Math.floor(Date.now() / 1000) + 60 * 60 * 12,
      },
      options.jwtSecret,
    ),
    user,
  })

  const login = async (payload: LoginRequestDto) => {
    const user = await options.queries.users.findByEmail(payload.email)

    if (!isActiveUser(user)) {
      return null
    }

    const isPasswordValid = verifyPassword(payload.password, user.passwordHash)

    if (!isPasswordValid) {
      return null
    }

    const profile = await mapUser(user, options.queries)

    if (!profile) {
      return null
    }

    return createAuthResponse(profile)
  }

  const getCurrentUserById = async (id: string) => {
    const user = await options.queries.users.findById(id)
    return mapUser(user, options.queries)
  }

  const switchOrganization = async (userId: string, organizationId: string) => {
    const user = await options.queries.users.findById(userId)
    const profile = await mapUser(user, options.queries)

    if (!profile || profile.roleCode !== 'organization_operator') {
      return null
    }

    const hasAccess = profile.organizations.some((organization) => organization.id === organizationId)

    if (!hasAccess) {
      return null
    }

    await options.queries.users.updateActiveOrganization(userId, organizationId)

    const updatedProfile = await getCurrentUserById(userId)

    if (!updatedProfile) {
      return null
    }

    return createAuthResponse(updatedProfile)
  }

  return {
    login,
    getCurrentUserById,
    switchOrganization,
  }
}
