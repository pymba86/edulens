import assert from 'node:assert/strict'
import test from 'node:test'

import { createReferenceLibrary, ReferenceInUseError } from '../src/libraries/references.js'

test('createOrganizationType generates code and writes audit log', async () => {
  const auditEvents: Array<Record<string, unknown>> = []
  let createdCode = ''

  const library = createReferenceLibrary({
    queries: {
      references: {
        findOrganizationTypeByCode: async () => undefined,
        createOrganizationType: async (payload: { code?: string; id: string }) => {
          createdCode = payload.code ?? ''
          return payload
        },
        findOrganizationTypeById: async (id: string) => ({
          id,
          code: createdCode,
          name: 'Школа',
        }),
      },
    } as any,
    audit: {
      log: async (payload: Record<string, unknown>) => {
        auditEvents.push(payload)
      },
    } as any,
  })

  const created = await library.createOrganizationType({
    name: 'Школа',
  }, 'user-1')

  assert.match(created?.code ?? '', /^orgtype_[a-z0-9]{10}$/)
  assert.equal(createdCode, created?.code)
  assert.equal(auditEvents.length, 1)
  assert.equal(auditEvents[0]?.action, 'create')
  assert.equal(auditEvents[0]?.entityType, 'organization_type')
})

test('deletePosition rejects when reference is already used', async () => {
  let auditCalled = false

  const library = createReferenceLibrary({
    queries: {
      references: {
        findPositionById: async (id: string) => ({
          id,
          code: 'teacher',
          name: 'Учитель',
          isPedagogical: true,
        }),
        countEmployeesByPosition: async () => 2,
        countStaffingUnitsByPosition: async () => 1,
      },
    } as any,
    audit: {
      log: async () => {
        auditCalled = true
      },
    } as any,
  })

  await assert.rejects(
    () => library.deletePosition('position-1', 'user-1'),
    ReferenceInUseError,
  )
  assert.equal(auditCalled, false)
})

test('deleteEducationType writes audit log for uuid identifiers', async () => {
  const auditEvents: Array<Record<string, unknown>> = []

  const library = createReferenceLibrary({
    queries: {
      references: {
        findEducationTypeById: async (id: string) => ({
          id,
          code: 'secondary_professional',
          name: 'Среднее профессиональное образование',
        }),
        countEmployeeEducationsByTypeCode: async () => 0,
        deleteEducationType: async () => undefined,
      },
    } as any,
    audit: {
      log: async (payload: Record<string, unknown>) => {
        auditEvents.push(payload)
      },
    } as any,
  })

  const deleted = await library.deleteEducationType(
    'ed222222-2222-2222-2222-222222222222',
    'user-1',
  )

  assert.equal(deleted, true)
  assert.equal(auditEvents.length, 1)
  assert.equal(auditEvents[0]?.entityType, 'education_type')
  assert.equal(auditEvents[0]?.entityId, 'ed222222-2222-2222-2222-222222222222')
  assert.equal(auditEvents[0]?.action, 'delete')
})
