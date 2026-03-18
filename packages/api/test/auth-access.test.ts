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
  organizations: [],
}

const operatorUser: CurrentUserDto = {
  id: '2',
  email: 'operator@edulens.local',
  fullName: 'Operator',
  roleCode: 'organization_operator',
  organizationId: 'org-1',
  organizations: [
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
}

test('hasRole returns true for allowed admin role', () => {
  assert.equal(hasRole(adminUser, ['admin']), true)
})

test('operator can access assigned organizations only', () => {
  assert.equal(canAccessOrganization(operatorUser, 'org-1'), true)
  assert.equal(canAccessOrganization(operatorUser, 'org-2'), true)
  assert.equal(canAccessOrganization(operatorUser, 'org-3'), false)
})
