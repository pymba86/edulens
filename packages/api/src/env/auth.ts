import { getEnv } from './utils.js'

export type AuthConfig = ReturnType<typeof loadAuthConfig>

export const loadAuthConfig = () => {
  const sessionCookieName = getEnv('SESSION_COOKIE_NAME', 'edulens_session').trim() || 'edulens_session'
  const sessionTtlHours = Number(getEnv('SESSION_TTL_HOURS', '12'))
  const sessionCookieSecure = /^(1|true|yes)$/i.test(getEnv('SESSION_COOKIE_SECURE', 'false'))

  if (!Number.isFinite(sessionTtlHours) || sessionTtlHours <= 0) {
    throw new Error(`Invalid SESSION_TTL_HOURS value: ${sessionTtlHours}`)
  }

  return {
    sessionCookieName,
    sessionCookieSecure,
    sessionTtlHours,
    sessionTtlMs: sessionTtlHours * 60 * 60 * 1000,
    sessionTtlSeconds: sessionTtlHours * 60 * 60,
  }
}
