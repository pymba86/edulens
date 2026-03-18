import test from 'node:test'
import assert from 'node:assert/strict'

import type { CurrentUserDto } from '@edulens/shared'

import { canAccessOrganization, hasRole } from '../src/utils/auth.js'

const adminUser: CurrentUserDto = {
  id: '1',
  email: 'admin@edulens.local',
  fullName: 'Admin',
  roleCode: 'admin',
  organizationId: null,
}

const operatorUser: CurrentUserDto = {
  id: '2',
  email: 'operator@edulens.local',
  fullName: 'Operator',
  roleCode: 'organization_operator',
  organizationId: 'org-1',
}

test('hasRole returns true for allowed admin role', () => {
  assert.equal(hasRole(adminUser, ['admin']), true)
})

test('operator can access only own organization', () => {
  assert.equal(canAccessOrganization(operatorUser, 'org-1'), true)
  assert.equal(canAccessOrganization(operatorUser, 'org-2'), false)
})
