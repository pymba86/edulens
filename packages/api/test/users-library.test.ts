import assert from 'node:assert/strict'
import test from 'node:test'

import { createUserLibrary, UserAccountValidationError } from '../src/libraries/users.js'

test('createUser hashes password, normalizes email, and assigns first organization by default', async () => {
  const auditEvents: Array<Record<string, unknown>> = []
  const assignedOrganizations = [
    {
      id: 'org-1',
      name: 'Организация 1',
      shortName: 'О1',
      isActive: true,
    },
    {
      id: 'org-2',
      name: 'Организация 2',
      shortName: 'О2',
      isActive: true,
    },
  ]

  const role = {
    id: 'role-1',
    code: 'organization_operator' as const,
    name: 'Оператор организации',
  }

  let createPayload: Record<string, unknown> | null = null
  let storedUser:
    | {
      id: string
      email: string
      fullName: string
      organizationId: string | null
      isActive: boolean
      roleCode: 'organization_operator'
      roleName: string
      createdAt: Date
      updatedAt: Date
    }
    | undefined

  const library = createUserLibrary({
    queries: {
      users: {
        findUserByEmail: async () => undefined,
        findRoleByCode: async () => role,
        createManaged: async (payload: {
          user: {
            id: string
            email: string
            password_hash: string
            full_name: string
            organization_id: string | null
            is_active: boolean
          }
          organizationIds: string[]
        }) => {
          createPayload = payload as unknown as Record<string, unknown>
          storedUser = {
            id: payload.user.id,
            email: payload.user.email,
            fullName: payload.user.full_name,
            organizationId: payload.user.organization_id,
            isActive: payload.user.is_active,
            roleCode: role.code,
            roleName: role.name,
            createdAt: new Date('2026-03-18T10:00:00.000Z'),
            updatedAt: new Date('2026-03-18T10:00:00.000Z'),
          }

          return payload.user
        },
        findManagedById: async (id: string) =>
          storedUser?.id === id ? storedUser : undefined,
        listOrganizationsByUserId: async () => assignedOrganizations,
        listManaged: async () => [],
        listOrganizationsByUserIds: async () => [],
        listRoles: async () => [],
      },
      organizations: {
        list: async () => assignedOrganizations.map((organization) => ({
          ...organization,
          typeName: 'Школа',
          locality: null,
          address: null,
          organizationTypeId: 'type-1',
          createdAt: new Date('2026-03-18T10:00:00.000Z'),
          updatedAt: new Date('2026-03-18T10:00:00.000Z'),
        })),
      },
    } as any,
    audit: {
      log: async (payload: Record<string, unknown>) => {
        auditEvents.push(payload)
      },
    } as any,
  })

  const created = await library.createUser({
    email: ' NewUser@EduLens.Local ',
    fullName: 'Новый пользователь',
    password: 'secret123',
    roleCode: 'organization_operator',
    organizationIds: ['org-1', 'org-2'],
  }, 'admin-1')

  assert.ok(createPayload)
  const capturedPayload = createPayload as {
    user: {
      email: string
      organization_id: string | null
      password_hash: string
    }
  }

  assert.equal(capturedPayload.user.email, 'newuser@edulens.local')
  assert.equal(capturedPayload.user.organization_id, 'org-1')
  assert.notEqual(capturedPayload.user.password_hash, 'secret123')
  assert.equal(created.organizationId, 'org-1')
  assert.deepEqual(
    created.organizations.map((organization) => organization.id),
    ['org-1', 'org-2'],
  )
  assert.equal(auditEvents.length, 1)
  assert.equal(auditEvents[0]?.action, 'create')
})

test('updateUser rejects active organization outside assigned organizations', async () => {
  let updateCalled = false
  let auditCalled = false

  const library = createUserLibrary({
    queries: {
      users: {
        findManagedById: async () => ({
          id: 'user-1',
          email: 'operator@edulens.local',
          fullName: 'Оператор',
          organizationId: 'org-1',
          isActive: true,
          roleCode: 'organization_operator' as const,
          roleName: 'Оператор организации',
          createdAt: new Date('2026-03-18T10:00:00.000Z'),
          updatedAt: new Date('2026-03-18T10:00:00.000Z'),
        }),
        listOrganizationsByUserId: async () => [
          {
            id: 'org-1',
            name: 'Организация 1',
            shortName: 'О1',
            isActive: true,
          },
        ],
        findUserByEmail: async () => ({
          id: 'user-1',
          email: 'operator@edulens.local',
        }),
        findRoleByCode: async (code: 'organization_operator') => ({
          id: 'role-1',
          code,
          name: 'Оператор организации',
        }),
        updateManaged: async () => {
          updateCalled = true
          return undefined
        },
        listManaged: async () => [],
        listOrganizationsByUserIds: async () => [],
        listRoles: async () => [],
      },
      organizations: {
        list: async () => [
          { id: 'org-1' },
          { id: 'org-2' },
        ],
      },
    } as any,
    audit: {
      log: async () => {
        auditCalled = true
      },
    } as any,
  })

  await assert.rejects(
    () => library.updateUser('user-1', {
      organizationIds: ['org-1'],
      organizationId: 'org-2',
    }, 'admin-1'),
    UserAccountValidationError,
  )

  assert.equal(updateCalled, false)
  assert.equal(auditCalled, false)
})
