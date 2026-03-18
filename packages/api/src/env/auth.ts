import { tryThat } from '../utils/function.js'
import { assertEnv } from './utils.js'

export type AuthConfig = ReturnType<typeof loadAuthConfig>

export const loadAuthConfig = () => {
  const jwtSecret = tryThat(
    () => assertEnv('JWT_SECRET'),
    () => new Error(`No JWT secret found in env key 'JWT_SECRET'`),
  )

  return {
    jwtSecret,
  }
}
