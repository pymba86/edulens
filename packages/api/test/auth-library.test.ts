import assert from 'node:assert/strict'
import test from 'node:test'

import { verify } from 'hono/jwt'

import { createAuthLibrary } from '../src/libraries/auth.js'

test('switchOrganization updates active organization and issues token with new context', async () => {
  let activeOrganizationId: string | null = 'org-1'

  const queries = {
    users: {
      findById: async () => ({
        id: 'user-1',
        email: 'operator@edulens.local',
        fullName: 'Operator',
        organizationId: activeOrganizationId,
        isActive: true,
        roleCode: 'organization_operator' as const,
      }),
      findByEmail: async () => undefined,
      listOrganizationsByUserId: async () => [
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
      ],
      updateActiveOrganization: async (_userId: string, organizationId: string | null) => {
        activeOrganizationId = organizationId
      },
    },
  } as any

  const library = createAuthLibrary({
    queries,
    jwtSecret: 'test-secret',
  })

  const authResult = await library.switchOrganization('user-1', 'org-2')

  assert.ok(authResult)
  assert.equal(activeOrganizationId, 'org-2')
  assert.equal(authResult.user.organizationId, 'org-2')
  assert.deepEqual(
    authResult.user.organizations.map((organization) => organization.id),
    ['org-1', 'org-2'],
  )

  const payload = await verify(authResult.token, 'test-secret', 'HS256') as {
    organizationId: string | null
  }

  assert.equal(payload.organizationId, 'org-2')
})

test('switchOrganization rejects organizations that are not assigned to operator', async () => {
  let updateCalls = 0

  const library = createAuthLibrary({
    queries: {
      users: {
        findById: async () => ({
          id: 'user-1',
          email: 'operator@edulens.local',
          fullName: 'Operator',
          organizationId: 'org-1',
          isActive: true,
          roleCode: 'organization_operator' as const,
        }),
        findByEmail: async () => undefined,
        listOrganizationsByUserId: async () => [
          {
            id: 'org-1',
            name: 'Org 1',
            shortName: 'O1',
            isActive: true,
          },
        ],
        updateActiveOrganization: async () => {
          updateCalls += 1
        },
      },
    } as any,
    jwtSecret: 'test-secret',
  })

  const authResult = await library.switchOrganization('user-1', 'org-2')

  assert.equal(authResult, null)
  assert.equal(updateCalls, 0)
})
