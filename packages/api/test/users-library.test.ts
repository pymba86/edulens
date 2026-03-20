import assert from 'node:assert/strict'
import test from 'node:test'

import { createUserLibrary, UserAccountValidationError } from '../src/libraries/users.js'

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

const operatorRole = {
  id: 'role-1',
  code: 'organization_operator',
  name: 'Оператор организации',
  description: null,
  isSystem: false,
  roleType: 'organization' as const,
  createdAt: new Date('2026-03-18T10:00:00.000Z'),
  updatedAt: new Date('2026-03-18T10:00:00.000Z'),
}

test('createUser hashes password, normalizes email, and stores organization role assignments', async () => {
  const auditEvents: Array<Record<string, unknown>> = []
  let createPayload: Record<string, unknown> | null = null
  let storedOrganizationIds: string[] = []
  let storedAssignments: Array<{ organizationId: string; roleId: string }> = []
  let storedUser:
    | {
      id: string
      email: string
      fullName: string
      isActive: boolean
      createdAt: Date
      updatedAt: Date
    }
    | undefined

  const library = createUserLibrary({
    queries: {
      users: {
        findUserByEmail: async () => undefined,
        createManaged: async (payload: {
          user: {
            id: string
            email: string
            password_hash: string
            full_name: string
            is_active: boolean
          }
          globalRoleIds: string[]
          organizationIds: string[]
          organizationRoleAssignments: Array<{ organizationId: string; roleId: string }>
        }) => {
          createPayload = payload as unknown as Record<string, unknown>
          storedOrganizationIds = payload.organizationIds
          storedAssignments = payload.organizationRoleAssignments
          storedUser = {
            id: payload.user.id,
            email: payload.user.email,
            fullName: payload.user.full_name,
            isActive: payload.user.is_active,
            createdAt: new Date('2026-03-18T10:00:00.000Z'),
            updatedAt: new Date('2026-03-18T10:00:00.000Z'),
          }

          return payload.user
        },
        findManagedById: async (id: string) =>
          storedUser?.id === id ? storedUser : undefined,
        listGlobalRolesByUserId: async () => [],
        listOrganizationsByUserId: async (userId: string) =>
          storedUser?.id === userId
            ? storedOrganizationIds
              .map((organizationId) => assignedOrganizations.find((item) => item.id === organizationId))
              .filter((organization): organization is (typeof assignedOrganizations)[number] => Boolean(organization))
            : [],
        listOrganizationRoleAssignmentsByUserId: async (userId: string) =>
          storedUser?.id === userId
            ? storedAssignments.map((assignment) => {
              const organization = assignedOrganizations.find((item) => item.id === assignment.organizationId)

              return {
                userId,
                organizationId: assignment.organizationId,
                organizationName: organization?.name ?? assignment.organizationId,
                organizationShortName: organization?.shortName ?? null,
                organizationIsActive: organization?.isActive ?? true,
                roleId: operatorRole.id,
                roleCode: operatorRole.code,
                roleName: operatorRole.name,
                roleDescription: operatorRole.description,
                roleIsSystem: operatorRole.isSystem,
                roleType: operatorRole.roleType,
              }
            })
            : [],
        listAllPermissionCodesByUserId: async () => [],
        listPermissionCodesByUserId: async () => ['employees_manage_current'],
        listManaged: async () => [],
        listOrganizationsByUserIds: async () => [],
        listGlobalRolesByUserIds: async () => [],
        listOrganizationRoleAssignmentsByUserIds: async () => [],
        listPermissionCodesByUserIds: async () => [],
      },
      rbac: {
        findRolesByIds: async () => [operatorRole],
        listPermissionCodesByRoleIds: async () => [
          {
            roleId: operatorRole.id,
            code: 'employees_manage_current',
          },
        ],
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
    globalRoleIds: [],
    organizationIds: ['org-1'],
    organizationRoleAssignments: [
      {
        organizationId: 'org-1',
        roleId: 'role-1',
      },
      {
        organizationId: 'org-2',
        roleId: 'role-1',
      },
    ],
  }, 'admin-1')

  assert.ok(createPayload)
  const capturedPayload = createPayload as {
    user: {
      email: string
      password_hash: string
    }
    globalRoleIds: string[]
    organizationIds: string[]
    organizationRoleAssignments: Array<{ organizationId: string; roleId: string }>
  }

  assert.equal(capturedPayload.user.email, 'newuser@edulens.local')
  assert.notEqual(capturedPayload.user.password_hash, 'secret123')
  assert.deepEqual(capturedPayload.globalRoleIds, [])
  assert.deepEqual(capturedPayload.organizationIds, ['org-1', 'org-2'])
  assert.deepEqual(capturedPayload.organizationRoleAssignments, [
    {
      organizationId: 'org-1',
      roleId: 'role-1',
    },
    {
      organizationId: 'org-2',
      roleId: 'role-1',
    },
  ])
  assert.deepEqual(
    created.organizations.map((organization) => organization.id),
    ['org-1', 'org-2'],
  )
  assert.deepEqual(created.globalRoles, [])
  assert.equal(created.organizationRoleAssignments.length, 2)
  assert.deepEqual(created.roles.map((role) => role.id), ['role-1'])
  assert.equal(auditEvents.length, 1)
  assert.equal(auditEvents[0]?.action, 'create')
})

test('updateUser rejects empty assignments when user would end up without any roles', async () => {
  let updateCalled = false
  let auditCalled = false

  const library = createUserLibrary({
    queries: {
      users: {
        findManagedById: async () => ({
          id: 'user-1',
          email: 'operator@edulens.local',
          fullName: 'Оператор',
          isActive: true,
          createdAt: new Date('2026-03-18T10:00:00.000Z'),
          updatedAt: new Date('2026-03-18T10:00:00.000Z'),
        }),
        listGlobalRolesByUserId: async () => [],
        listOrganizationsByUserId: async () => [assignedOrganizations[0]],
        listOrganizationRoleAssignmentsByUserId: async () => [
          {
            userId: 'user-1',
            organizationId: assignedOrganizations[0].id,
            organizationName: assignedOrganizations[0].name,
            organizationShortName: assignedOrganizations[0].shortName,
            organizationIsActive: assignedOrganizations[0].isActive,
            roleId: operatorRole.id,
            roleCode: operatorRole.code,
            roleName: operatorRole.name,
            roleDescription: operatorRole.description,
            roleIsSystem: operatorRole.isSystem,
            roleType: operatorRole.roleType,
          },
        ],
        listAllPermissionCodesByUserId: async () => [],
        listPermissionCodesByUserId: async () => ['employees_manage_current'],
        findUserByEmail: async () => ({
          id: 'user-1',
          email: 'operator@edulens.local',
        }),
        updateManaged: async () => {
          updateCalled = true
          return undefined
        },
        listManaged: async () => [],
        listOrganizationsByUserIds: async () => [],
        listGlobalRolesByUserIds: async () => [],
        listOrganizationRoleAssignmentsByUserIds: async () => [],
        listPermissionCodesByUserIds: async () => [],
      },
      rbac: {
        findRolesByIds: async () => [operatorRole],
        listPermissionCodesByRoleIds: async () => [
          {
            roleId: operatorRole.id,
            code: 'employees_manage_current',
          },
        ],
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
      organizationRoleAssignments: [],
    }, 'admin-1'),
    UserAccountValidationError,
  )

  assert.equal(updateCalled, false)
  assert.equal(auditCalled, false)
})
