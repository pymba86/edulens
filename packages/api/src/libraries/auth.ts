import bcryptjs from 'bcryptjs'
import { sign } from 'hono/jwt'

import type { CurrentUserDto, LoginRequestDto } from '@edulens/shared'
import { Queries } from "../deps.js";

type AuthUser = Awaited<ReturnType<Queries['users']['findById']>>
type AuthUserWithPassword = Awaited<ReturnType<Queries['users']['findByEmail']>>

const verifyPassword = (password: string, passwordHash: string) => {
  if (passwordHash.startsWith('plain:')) {
    return passwordHash.slice(6) === password
  }

  return bcryptjs.compareSync(password, passwordHash)
}

const mapUser = (user: AuthUser): CurrentUserDto | null => {
  if (!user || !user.isActive) {
    return null
  }

  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    roleCode: user.roleCode,
    organizationId: user.organizationId,
  }
}

const isActiveUser = (user: AuthUserWithPassword): user is NonNullable<AuthUserWithPassword> => Boolean(user?.isActive)

export const createAuthLibrary = (options: { queries: Queries; jwtSecret: string }) => {
  const login = async (payload: LoginRequestDto) => {
    const user = await options.queries.users.findByEmail(payload.email)

    if (!isActiveUser(user)) {
      return null
    }

    const isPasswordValid = verifyPassword(payload.password, user.passwordHash)

    if (!isPasswordValid) {
      return null
    }

    const profile = mapUser(user)

    if (!profile) {
      return null
    }

    const token = await sign(
      {
        sub: profile.id,
        roleCode: profile.roleCode,
        organizationId: profile.organizationId,
        exp: Math.floor(Date.now() / 1000) + 60 * 60 * 12,
      },
      options.jwtSecret,
    )

    return {
      token,
      user: profile,
    }
  }

  const getCurrentUserById = async (id: string) => {
    const user = await options.queries.users.findById(id)
    return mapUser(user)
  }

  return {
    login,
    getCurrentUserById,
  }
}
