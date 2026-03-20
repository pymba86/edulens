import type { Context } from 'hono'
import { deleteCookie, getCookie, setCookie } from 'hono/cookie'

import type { AuthConfig } from '../env/auth.js'

const getSessionCookieOptions = (config: AuthConfig) => ({
  path: '/',
  httpOnly: true,
  sameSite: 'Lax' as const,
  secure: config.sessionCookieSecure,
})

export const getSessionId = (c: Context, config: AuthConfig) =>
  getCookie(c, config.sessionCookieName) ?? null

export const setSessionCookie = (c: Context, config: AuthConfig, sessionId: string) => {
  setCookie(c, config.sessionCookieName, sessionId, {
    ...getSessionCookieOptions(config),
    maxAge: config.sessionTtlSeconds,
  })
}

export const clearSessionCookie = (c: Context, config: AuthConfig) => {
  deleteCookie(c, config.sessionCookieName, getSessionCookieOptions(config))
}
