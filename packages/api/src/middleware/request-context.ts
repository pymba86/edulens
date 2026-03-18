import { randomUUID } from 'node:crypto'

import { createMiddleware } from 'hono/factory'

import type { AppBindings } from '../types/app.js'

export const createRequestContextMiddleware = () =>
  createMiddleware<AppBindings>(async (c, next) => {
    const requestId = randomUUID()

    c.set('requestId', requestId)
    c.header('x-request-id', requestId)

    await next()
  })

