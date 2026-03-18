import { tryThat } from '../utils/function.js'
import { assertEnv, getEnv } from './utils.js'

export type DatabaseConfig = ReturnType<typeof loadDatabaseConfig>

export const loadDatabaseConfig = () => {
  const host = tryThat(
    () => assertEnv('DB_HOST'),
    () => new Error(`No Postgres host found in env key 'DB_HOST'`),
  )

  const port = Number(getEnv('DB_PORT', '5432'))

  const user = tryThat(
    () => assertEnv('DB_USER'),
    () => new Error(`No Postgres user found in env key 'DB_USER'`),
  )

  const database = tryThat(
    () => assertEnv('DB_NAME'),
    () => new Error(`No Postgres database found in env key 'DB_NAME'`),
  )

  const password = tryThat(
    () => assertEnv('DB_PASS'),
    () => new Error(`No Postgres password found in env key 'DB_PASS'`),
  )

  const poolSize = Number(getEnv('DB_POOL_SIZE', '20'))

  return {
    host,
    port,
    user,
    database,
    password,
    poolSize,
  }
}
