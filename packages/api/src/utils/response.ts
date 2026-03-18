import type { Context } from 'hono'
import type { ContentfulStatusCode } from 'hono/utils/http-status'

import type { ApiError, ApiSuccess } from '@edulens/shared'

export const jsonOk = <T>(c: Context, data: T, status: ContentfulStatusCode = 200) => {
  const body: ApiSuccess<T> = {
    success: true,
    data,
  }

  return c.json(body, status)
}

export const jsonError = (
  c: Context,
  status: ContentfulStatusCode,
  code: string,
  message: string,
  details?: unknown,
) => {
  const body: ApiError = {
    success: false,
    error: {
      code,
      message,
      details,
    },
  }

  return c.json(body, status)
}
