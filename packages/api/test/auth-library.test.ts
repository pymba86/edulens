import assert from 'node:assert/strict'
import test from 'node:test'

import { createAuthLibrary } from '../src/libraries/auth.js'

const operatorOrganizations = [
  {
    id: 'org-1',
    name: 'Org 1',
    shortName: 'O1',
    isActive: true,
  },
  {
    id: 'org-2',
    name: 'Org 2',
    shortName: 'O2',
    isActive: true,
  },
]

const operatorPermissions = [
  'monitoring_read_current',
] as const

test('login creates a db-backed session without default active organization for base user', async () => {
  let createdSession:
    | {
      id: string
      userId: string
      activeOrganizationId: string | null
      currentUser: Record<string, unknown>
      expiresAt: Date
    }
    | undefined

  const library = createAuthLibrary({
    queries: {
      users: {
        findById: async () => ({
          id: 'user-1',
          email: 'operator@edulens.local',
          fullName: 'Operator',
          isActive: true,
        }),
        findByEmail: async () => ({
          id: 'user-1',
          email: 'operator@edulens.local',
          passwordHash: 'plain:secret',
          fullName: 'Operator',
          isActive: true,
        }),
        listOrganizationsByUserId: async () => operatorOrganizations,
        listAllPermissionCodesByUserId: async () => [],
        listOrganizationPermissionCodesByUserAndOrganizationId: async () => [operatorPermissions[0]],
      },
      sessions: {
        create: async (session: {
          id: string
          userId: string
          activeOrganizationId: string | null
          currentUser: Record<string, unknown>
          expiresAt: Date
        }) => {
          createdSession = session
        },
        findById: async (id: string) => (
          createdSession && createdSession.id === id
            ? {
              ...createdSession,
              createdAt: new Date(),
            }
            : undefined
        ),
        deleteById: async (id: string) => {
          if (createdSession?.id === id) {
            createdSession = undefined
          }
        },
        replaceCurrentUser: async () => undefined,
        touch: async (_id: string, expiresAt: Date) => {
          if (createdSession) {
            createdSession.expiresAt = expiresAt
          }
        },
      },
    } as any,
    sessionTtlMs: 60_000,
  })

  const authResult = await library.login({
    email: 'operator@edulens.local',
    password: 'secret',
  })

  assert.ok(authResult)
  assert.equal(authResult.user.contextType, 'base')
  assert.equal(authResult.user.activeOrganizationId, null)
  assert.equal(createdSession?.userId, 'user-1')
  assert.equal(createdSession?.activeOrganizationId, null)
  assert.equal(createdSession?.currentUser.contextType, 'base')
  assert.ok(createdSession?.expiresAt instanceof Date)

  await library.logout(authResult.sessionId)

  assert.equal(createdSession, undefined)
})

test('login succeeds for a user without organizations when role also has global permissions', async () => {
  const library = createAuthLibrary({
    queries: {
      users: {
        findById: async () => ({
          id: 'user-1',
          email: 'admin@edulens.local',
          fullName: 'Admin',
          isActive: true,
        }),
        findByEmail: async () => ({
          id: 'user-1',
          email: 'admin@edulens.local',
          passwordHash: 'plain:admin123',
          fullName: 'Admin',
          isActive: true,
        }),
        listOrganizationsByUserId: async () => [],
        listAllPermissionCodesByUserId: async () => ['monitoring_read_all'],
        listOrganizationPermissionCodesByUserAndOrganizationId: async () => [],
      },
      sessions: {
        create: async () => undefined,
        findById: async () => undefined,
        deleteById: async () => undefined,
        replaceCurrentUser: async () => undefined,
        touch: async () => undefined,
      },
    } as any,
    sessionTtlMs: 60_000,
  })

  const authResult = await library.login({
    email: 'admin@edulens.local',
    password: 'admin123',
  })

  assert.ok(authResult)
  assert.equal(authResult.user.contextType, 'base')
  assert.equal(authResult.user.activeOrganizationId, null)
  assert.deepEqual(authResult.user.organizations, [])
})

test('current user includes derived read permissions from manage permissions', async () => {
  const library = createAuthLibrary({
    queries: {
      users: {
        findById: async () => ({
          id: 'user-1',
          email: 'manager@edulens.local',
          fullName: 'Manager',
          isActive: true,
        }),
        findByEmail: async () => undefined,
        listOrganizationsByUserId: async () => [operatorOrganizations[0]],
        listAllPermissionCodesByUserId: async () => ['employees_manage_all'],
        listOrganizationPermissionCodesByUserAndOrganizationId: async () => ['staffing_manage_current'],
      },
      sessions: {
        create: async () => undefined,
        findById: async () => undefined,
        deleteById: async () => undefined,
        replaceCurrentUser: async () => undefined,
        touch: async () => undefined,
      },
    } as any,
    sessionTtlMs: 60_000,
  })

  const currentUser = await library.getCurrentUserById('user-1')

  assert.ok(currentUser)
  assert.equal(currentUser.contextType, 'organization')
  assert.equal(currentUser.activeOrganizationId, 'org-1')
  assert.equal(currentUser.allPermissionCodes.includes('employees_read_all'), true)
  assert.equal(currentUser.allPermissionCodes.includes('references_read_all'), true)
  assert.equal(currentUser.activeOrganizationPermissionCodes.includes('staffing_read_current'), true)
  assert.equal(currentUser.activeOrganizationPermissionCodes.includes('references_read_current'), true)
})

test('getCurrentUserBySessionId refreshes expiration when sliding expiration is enabled', async () => {
  const initialExpiration = new Date(Date.now() + 5_000)
  let touchedExpiration: Date | null = null

  const library = createAuthLibrary({
    queries: {
      users: {
        findById: async () => ({
          id: 'user-1',
          email: 'operator@edulens.local',
          fullName: 'Operator',
          isActive: true,
        }),
        findByEmail: async () => undefined,
        listOrganizationsByUserId: async () => operatorOrganizations,
        listAllPermissionCodesByUserId: async () => [],
        listOrganizationPermissionCodesByUserAndOrganizationId: async () => [operatorPermissions[0]],
      },
      sessions: {
        create: async () => undefined,
        findById: async () => ({
          id: 'session-1',
          userId: 'user-1',
          activeOrganizationId: 'org-1',
          currentUser: null,
          expiresAt: initialExpiration,
          createdAt: new Date(),
        }),
        deleteById: async () => undefined,
        replaceCurrentUser: async () => undefined,
        touch: async (_id: string, expiresAt: Date) => {
          touchedExpiration = expiresAt
        },
      },
    } as any,
    sessionTtlMs: 60_000,
  })

  const currentUser = await library.getCurrentUserBySessionId('session-1', {
    refresh: true,
  })

  assert.equal(currentUser?.activeOrganizationId, 'org-1')
  assert.equal(currentUser?.contextType, 'organization')
  assert.notEqual(touchedExpiration, null)
  const refreshedExpiration = touchedExpiration ?? new Date(0)
  assert.ok(refreshedExpiration.getTime() > initialExpiration.getTime())
})

test('expired session is rejected and deleted', async () => {
  const deletedSessions: string[] = []

  const library = createAuthLibrary({
    queries: {
      users: {
        findById: async () => undefined,
        findByEmail: async () => undefined,
        listOrganizationsByUserId: async () => [],
        listAllPermissionCodesByUserId: async () => [],
        listOrganizationPermissionCodesByUserAndOrganizationId: async () => [],
      },
      sessions: {
        create: async () => undefined,
        findById: async () => ({
          id: 'session-1',
          userId: 'user-1',
          activeOrganizationId: null,
          currentUser: null,
          expiresAt: new Date(Date.now() - 1_000),
          createdAt: new Date(),
        }),
        deleteById: async (id: string) => {
          deletedSessions.push(id)
        },
        replaceCurrentUser: async () => undefined,
        touch: async () => undefined,
      },
    } as any,
    sessionTtlMs: 60_000,
  })

  const currentUser = await library.getCurrentUserBySessionId('session-1')

  assert.equal(currentUser, null)
  assert.deepEqual(deletedSessions, ['session-1'])
})

test('switchOrganization stores active organization in session and returns user with new context', async () => {
  let activeOrganizationId: string | null = null

  const queries = {
    users: {
      findById: async () => ({
        id: 'user-1',
        email: 'operator@edulens.local',
        fullName: 'Operator',
        isActive: true,
      }),
      findByEmail: async () => undefined,
      listOrganizationsByUserId: async () => operatorOrganizations,
      listAllPermissionCodesByUserId: async () => [],
      listOrganizationPermissionCodesByUserAndOrganizationId: async () => [operatorPermissions[0]],
    },
    sessions: {
      create: async () => undefined,
      findById: async () => ({
        id: 'session-1',
        userId: 'user-1',
        activeOrganizationId: null,
        currentUser: {
          id: 'user-1',
          email: 'operator@edulens.local',
          fullName: 'Operator',
          contextType: 'base',
          allPermissionCodes: [],
          activeOrganizationId: null,
          activeOrganizationPermissionCodes: [],
          organizations: operatorOrganizations,
        },
        expiresAt: new Date(Date.now() + 60_000),
        createdAt: new Date(),
      }),
      deleteById: async () => undefined,
      replaceCurrentUser: async (payload: { activeOrganizationId: string | null }) => {
        activeOrganizationId = payload.activeOrganizationId
      },
      touch: async () => undefined,
    },
  } as any

  const library = createAuthLibrary({
    queries,
    sessionTtlMs: 60_000,
  })

  const authResult = await library.switchOrganization('session-1', 'user-1', 'org-2')

  assert.ok(authResult)
  assert.equal(activeOrganizationId, 'org-2')
  assert.equal(authResult.contextType, 'organization')
  assert.equal(authResult.activeOrganizationId, 'org-2')
  assert.deepEqual(
    authResult.organizations.map((organization) => organization.id),
    ['org-1', 'org-2'],
  )
})

test('switchOrganization rejects organizations that are not assigned to user', async () => {
  let updateCalls = 0

  const library = createAuthLibrary({
    queries: {
      users: {
        findById: async () => ({
          id: 'user-1',
          email: 'operator@edulens.local',
          fullName: 'Operator',
          isActive: true,
        }),
        findByEmail: async () => undefined,
        listOrganizationsByUserId: async () => [operatorOrganizations[0]],
        listAllPermissionCodesByUserId: async () => [],
        listOrganizationPermissionCodesByUserAndOrganizationId: async () => [operatorPermissions[0]],
      },
      sessions: {
        create: async () => undefined,
        findById: async () => ({
          id: 'session-1',
          userId: 'user-1',
          activeOrganizationId: null,
          currentUser: {
            id: 'user-1',
            email: 'operator@edulens.local',
            fullName: 'Operator',
            contextType: 'base',
            allPermissionCodes: [],
            activeOrganizationId: null,
            activeOrganizationPermissionCodes: [],
            organizations: [operatorOrganizations[0]],
          },
          expiresAt: new Date(Date.now() + 60_000),
          createdAt: new Date(),
        }),
        deleteById: async () => undefined,
        replaceCurrentUser: async () => {
          updateCalls += 1
        },
        touch: async () => undefined,
      },
    } as any,
    sessionTtlMs: 60_000,
  })

  const authResult = await library.switchOrganization('session-1', 'user-1', 'org-2')

  assert.equal(authResult, null)
  assert.equal(updateCalls, 0)
})
