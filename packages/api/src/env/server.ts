import { getEnv } from './utils.js'

export type ServerConfig = ReturnType<typeof loadServerConfig>

export const loadServerConfig = () => {
  const host = getEnv('API_HOST', '0.0.0.0')
  const port = Number(getEnv('API_PORT', '3000'))

  return {
    host,
    port,
  }
}
