import assert from 'node:assert/strict'
import test from 'node:test'

import { Hono } from 'hono'

import type { CurrentUserDto } from '@edulens/shared'

import { createAuthRoutes } from '../src/routes/auth.js'
import type { AppBindings } from '../src/types/app.js'

const organization = {
  id: '11111111-1111-1111-1111-111111111111',
  name: 'Org 1',
  shortName: 'O1',
  isActive: true,
}

const operatorWithoutOrganization: CurrentUserDto = {
  id: 'user-1',
  email: 'operator@edulens.local',
  fullName: 'Operator',
  contextType: 'base',
  allPermissionCodes: [],
  activeOrganizationPermissionCodes: [],
  activeOrganizationId: null,
  organizations: [organization],
}

const operatorWithOrganization: CurrentUserDto = {
  id: 'user-1',
  email: 'operator@edulens.local',
  fullName: 'Operator',
  contextType: 'organization',
  allPermissionCodes: [],
  activeOrganizationPermissionCodes: ['monitoring_read_current'],
  activeOrganizationId: '11111111-1111-1111-1111-111111111111',
  organizations: [organization],
}

const createAuthApp = (deps: any) => {
  const app = new Hono<AppBindings>()
  app.route('/api/auth', createAuthRoutes(deps))
  return app
}

test('login sets session cookie and returns current user without active organization', async () => {
  const app = createAuthApp({
    authConfig: {
      sessionCookieName: 'edulens_session',
      sessionCookieSecure: false,
      sessionTtlHours: 12,
      sessionTtlMs: 43_200_000,
      sessionTtlSeconds: 43_200,
    },
    libraries: {
      auth: {
        login: async () => ({
          sessionId: 'session-1',
          user: operatorWithoutOrganization,
        }),
        logout: async () => undefined,
        getCurrentUserBySessionId: async () => null,
        switchOrganization: async () => null,
      },
    },
  })

  const response = await app.request('/api/auth/login', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      email: 'operator@edulens.local',
      password: 'secret',
    }),
  })

  assert.equal(response.status, 200)
  assert.match(response.headers.get('set-cookie') ?? '', /edulens_session=session-1/)

  const body = await response.json() as {
    success: boolean
    data: {
      user: CurrentUserDto
    }
  }

  assert.equal(body.success, true)
  assert.equal(body.data.user.activeOrganizationId, null)
})

test('me resolves current user from session cookie and refreshes cookie ttl', async () => {
  const refreshCalls: Array<{ sessionId: string; refresh?: boolean }> = []

  const app = createAuthApp({
    authConfig: {
      sessionCookieName: 'edulens_session',
      sessionCookieSecure: false,
      sessionTtlHours: 12,
      sessionTtlMs: 43_200_000,
      sessionTtlSeconds: 43_200,
    },
    libraries: {
      auth: {
        login: async () => null,
        logout: async () => undefined,
        getCurrentUserBySessionId: async (sessionId: string, options?: { refresh?: boolean }) => {
          refreshCalls.push({
            sessionId,
            refresh: options?.refresh,
          })

          return sessionId === 'session-1' ? operatorWithOrganization : null
        },
        switchOrganization: async () => null,
      },
    },
  })

  const response = await app.request('/api/auth/me', {
    headers: {
      cookie: 'edulens_session=session-1',
    },
  })

  assert.equal(response.status, 200)
  assert.deepEqual(refreshCalls, [
    {
      sessionId: 'session-1',
      refresh: true,
    },
  ])
  assert.match(response.headers.get('set-cookie') ?? '', /edulens_session=session-1/)
})

test('switchOrganization uses the current session to activate organization', async () => {
  const switchCalls: Array<{ sessionId: string; userId: string; organizationId: string }> = []

  const app = createAuthApp({
    authConfig: {
      sessionCookieName: 'edulens_session',
      sessionCookieSecure: false,
      sessionTtlHours: 12,
      sessionTtlMs: 43_200_000,
      sessionTtlSeconds: 43_200,
    },
    libraries: {
      auth: {
        login: async () => null,
        logout: async () => undefined,
        getCurrentUserBySessionId: async () => operatorWithoutOrganization,
        switchOrganization: async (sessionId: string, userId: string, organizationId: string) => {
          switchCalls.push({
            sessionId,
            userId,
            organizationId,
          })

          return {
            ...operatorWithOrganization,
            activeOrganizationId: organizationId,
          }
        },
      },
    },
  })

  const response = await app.request('/api/auth/switch-organization', {
    method: 'POST',
    headers: {
      cookie: 'edulens_session=session-1',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      organizationId: '11111111-1111-1111-1111-111111111111',
    }),
  })

  assert.equal(response.status, 200)
  assert.deepEqual(switchCalls, [
    {
      sessionId: 'session-1',
      userId: 'user-1',
      organizationId: '11111111-1111-1111-1111-111111111111',
    },
  ])
})

test('logout clears session cookie and invalidates current session', async () => {
  const logoutCalls: string[] = []

  const app = createAuthApp({
    authConfig: {
      sessionCookieName: 'edulens_session',
      sessionCookieSecure: false,
      sessionTtlHours: 12,
      sessionTtlMs: 43_200_000,
      sessionTtlSeconds: 43_200,
    },
    libraries: {
      auth: {
        login: async () => null,
        logout: async (sessionId: string) => {
          logoutCalls.push(sessionId)
        },
        getCurrentUserBySessionId: async () => null,
        switchOrganization: async () => null,
      },
    },
  })

  const response = await app.request('/api/auth/logout', {
    method: 'POST',
    headers: {
      cookie: 'edulens_session=session-1',
    },
  })

  assert.equal(response.status, 200)
  assert.deepEqual(logoutCalls, ['session-1'])
  assert.match(response.headers.get('set-cookie') ?? '', /edulens_session=/)
})
