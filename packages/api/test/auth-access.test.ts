import test from 'node:test'
import assert from 'node:assert/strict'

import type { CurrentUserDto } from '@edulens/shared'

import { hasAllPermission, hasCurrentOrganizationAccess } from '../src/utils/auth.js'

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

const adminUser: CurrentUserDto = {
  id: '1',
  email: 'admin@edulens.local',
  fullName: 'Admin',
  contextType: 'base',
  allPermissionCodes: ['organizations_read_all'],
  activeOrganizationPermissionCodes: [],
  activeOrganizationId: null,
  organizations: [],
}

const operatorUser: CurrentUserDto = {
  id: '2',
  email: 'operator@edulens.local',
  fullName: 'Operator',
  contextType: 'organization',
  allPermissionCodes: [],
  activeOrganizationPermissionCodes: ['organizations_read_current'],
  activeOrganizationId: 'org-1',
  organizations: operatorOrganizations,
}

const organizationManagerUser: CurrentUserDto = {
  id: '3',
  email: 'manager@edulens.local',
  fullName: 'Manager',
  contextType: 'organization',
  allPermissionCodes: [],
  activeOrganizationPermissionCodes: ['staffing_manage_current'],
  activeOrganizationId: 'org-1',
  organizations: operatorOrganizations,
}

test('hasAllPermission returns true for granted permission', () => {
  assert.equal(hasAllPermission(adminUser, 'organizations_read_all'), true)
})

test('assigned user can access only assigned organizations with current organization permission', () => {
  assert.equal(hasCurrentOrganizationAccess(operatorUser, 'org-1', ['organizations_read_current']), true)
  assert.equal(hasCurrentOrganizationAccess(operatorUser, 'org-2', ['organizations_read_current']), false)
  assert.equal(hasCurrentOrganizationAccess(operatorUser, 'org-3', ['organizations_read_current']), false)
})

test('manage permission includes required read permissions for current organization context', () => {
  assert.equal(hasCurrentOrganizationAccess(organizationManagerUser, 'org-1', ['staffing_read_current']), true)
  assert.equal(hasCurrentOrganizationAccess(organizationManagerUser, 'org-1', ['references_read_current']), true)
  assert.equal(hasCurrentOrganizationAccess(organizationManagerUser, 'org-2', ['references_read_current']), false)
})
