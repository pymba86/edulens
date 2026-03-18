import type { Context } from 'hono'

import { jsonError } from '../utils/response.js'

export const handleAppError = (error: Error, c: Context) => {
  console.error(error)
  return jsonError(c, 500, 'INTERNAL_ERROR', 'Unexpected server error')
}
