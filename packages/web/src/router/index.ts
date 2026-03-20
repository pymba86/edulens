import { createRouter, createWebHistory } from 'vue-router'

import type { AllPermissionCode, OrganizationPermissionCode } from '@edulens/shared'

import { useAuth } from '@/composables/useAuth'
import AdminEmployeeDetailsPage from '@/pages/AdminEmployeeDetailsPage.vue'
import AdminEmployeeFormPage from '@/pages/AdminEmployeeFormPage.vue'
import AdminEmployeesPage from '@/pages/AdminEmployeesPage.vue'
import AdminOrganizationPage from '@/pages/AdminOrganizationPage.vue'
import DashboardPage from '@/pages/DashboardPage.vue'
import EmployeeDetailsPage from '@/pages/EmployeeDetailsPage.vue'
import EmployeeFormPage from '@/pages/EmployeeFormPage.vue'
import EmployeesPage from '@/pages/EmployeesPage.vue'
import LoginPage from '@/pages/LoginPage.vue'
import MonitoringPage from '@/pages/MonitoringPage.vue'
import OrganizationPage from '@/pages/OrganizationPage.vue'
import OrganizationReferencesPage from '@/pages/OrganizationReferencesPage.vue'
import OrganizationsPage from '@/pages/OrganizationsPage.vue'
import ReferencesPage from '@/pages/ReferencesPage.vue'
import ReportingPeriodsPage from '@/pages/ReportingPeriodsPage.vue'
import ReportsPage from '@/pages/ReportsPage.vue'
import RolesPage from '@/pages/RolesPage.vue'
import UsersPage from '@/pages/UsersPage.vue'

const resolveRouteOrganizationId = (to: {
  params: Record<string, unknown>
}, fallbackOrganizationId?: string | null) => {
  const routeOrganizationId = typeof to.params.organizationId === 'string'
    ? to.params.organizationId
    : typeof to.params.id === 'string'
      ? to.params.id
      : null

  return routeOrganizationId ?? fallbackOrganizationId ?? null
}

const getDefaultAuthorizedRoute = () => {
  const auth = useAuth()
  const user = auth.currentUser.value
  const organizationId = user?.activeOrganizationId

  if (!user) {
    return {
      name: 'login',
    }
  }

  if (!organizationId && auth.canSelectOrganizations.value) {
    return {
      name: 'organizations',
    }
  }

  const organizationCandidates = organizationId
    ? [
      {
        allowed: auth.hasCurrentOrganizationAccess(organizationId, [
          'organizations_read_current',
          'organizations_manage_current',
        ]),
        route: {
          name: 'organization',
          params: {
            id: organizationId,
          },
        },
      },
      {
        allowed: auth.hasCurrentOrganizationAccess(organizationId, ['references_read_current']),
        route: {
          name: 'organization-references',
        },
      },
      {
        allowed: auth.hasCurrentOrganizationAccess(organizationId, ['monitoring_read_current']),
        route: {
          name: 'monitoring',
        },
      },
      {
        allowed: auth.hasCurrentOrganizationAccess(organizationId, [
          'reports_read_current',
          'reports_export_current',
        ]),
        route: {
          name: 'reports',
        },
      },
      {
        allowed: auth.hasCurrentOrganizationAccess(organizationId, [
          'reporting_periods_read_current',
          'reporting_periods_submit_current',
        ]),
        route: {
          name: 'periods',
        },
      },
    ]
    : []

  const organizationRoute = organizationCandidates.find((candidate) => candidate.allowed)?.route

  if (organizationRoute) {
    return organizationRoute
  }

  const allRoute = [
    {
      allowed: auth.hasAllPermission('monitoring_read_all'),
      route: {
        name: 'dashboard',
      },
    },
    {
      allowed: auth.hasAnyAllPermission(['reports_read_all', 'reports_export_all']),
      route: {
        name: 'admin-reports',
      },
    },
    {
      allowed: auth.hasAnyAllPermission([
        'reporting_periods_read_all',
        'reporting_periods_manage_all',
        'reporting_periods_review_all',
      ]),
      route: {
        name: 'admin-periods',
      },
    },
    {
      allowed: auth.hasAnyAllPermission(['organizations_read_all', 'organizations_manage_all']),
      route: {
        name: 'admin-organizations',
      },
    },
    {
      allowed: auth.hasAnyAllPermission(['users_read_all', 'users_manage_all']),
      route: {
        name: 'users',
      },
    },
    {
      allowed: auth.hasAnyAllPermission(['roles_read_all', 'roles_manage_all']),
      route: {
        name: 'roles',
      },
    },
    {
      allowed: auth.hasAnyAllPermission(['references_read_all', 'references_manage_all']),
      route: {
        name: 'references',
      },
    },
  ].find((candidate) => candidate.allowed)?.route

  return allRoute ?? { name: 'login' }
}

const routes = [
  {
    path: '/login',
    name: 'login',
    component: LoginPage,
    meta: {
      public: true,
    },
  },
  {
    path: '/',
    name: 'dashboard',
    component: DashboardPage,
    meta: {
      allPermissions: ['monitoring_read_all'] as AllPermissionCode[],
    },
  },
  {
    path: '/organizations',
    name: 'organizations',
    component: OrganizationsPage,
    meta: {
      allowOrganizationSelection: true,
    },
  },
  {
    path: '/admin/organizations',
    name: 'admin-organizations',
    component: OrganizationsPage,
    meta: {
      allPermissions: ['organizations_read_all', 'organizations_manage_all'] as AllPermissionCode[],
    },
  },
  {
    path: '/admin/organizations/:id',
    name: 'admin-organization',
    component: AdminOrganizationPage,
    meta: {
      allPermissions: ['organizations_read_all', 'organizations_manage_all'] as AllPermissionCode[],
    },
  },
  {
    path: '/admin/organizations/:organizationId/employees',
    name: 'admin-employees',
    component: AdminEmployeesPage,
    meta: {
      allPermissions: ['employees_read_all', 'employees_manage_all'] as AllPermissionCode[],
    },
  },
  {
    path: '/admin/organizations/:organizationId/employees/new',
    name: 'admin-employee-new',
    component: AdminEmployeeFormPage,
    meta: {
      allPermissions: ['employees_manage_all'] as AllPermissionCode[],
    },
  },
  {
    path: '/admin/organizations/:organizationId/employees/:employeeId',
    name: 'admin-employee-details',
    component: AdminEmployeeDetailsPage,
    meta: {
      allPermissions: ['employees_read_all', 'employees_manage_all'] as AllPermissionCode[],
    },
  },
  {
    path: '/admin/organizations/:organizationId/employees/:employeeId/edit',
    name: 'admin-employee-edit',
    component: AdminEmployeeFormPage,
    meta: {
      allPermissions: ['employees_manage_all'] as AllPermissionCode[],
    },
  },
  {
    path: '/organizations/:id',
    name: 'organization',
    component: OrganizationPage,
    meta: {
      organizationPermissions: [
        'organizations_read_current',
        'organizations_manage_current',
      ] as OrganizationPermissionCode[],
    },
  },
  {
    path: '/references',
    name: 'references',
    component: ReferencesPage,
    meta: {
      allPermissions: ['references_read_all', 'references_manage_all'] as AllPermissionCode[],
    },
  },
  {
    path: '/users',
    name: 'users',
    component: UsersPage,
    meta: {
      allPermissions: ['users_read_all', 'users_manage_all'] as AllPermissionCode[],
    },
  },
  {
    path: '/roles',
    name: 'roles',
    component: RolesPage,
    meta: {
      allPermissions: ['roles_read_all', 'roles_manage_all'] as AllPermissionCode[],
    },
  },
  {
    path: '/organization-references',
    name: 'organization-references',
    component: OrganizationReferencesPage,
    meta: {
      organizationPermissions: ['references_read_current'] as OrganizationPermissionCode[],
      requiresOrganizationContext: true,
    },
  },
  {
    path: '/organizations/:organizationId/employees',
    name: 'employees',
    component: EmployeesPage,
    meta: {
      organizationPermissions: ['employees_read_current', 'employees_manage_current'] as OrganizationPermissionCode[],
    },
  },
  {
    path: '/organizations/:organizationId/employees/new',
    name: 'employee-new',
    component: EmployeeFormPage,
    meta: {
      organizationPermissions: ['employees_manage_current'] as OrganizationPermissionCode[],
    },
  },
  {
    path: '/organizations/:organizationId/employees/:employeeId',
    name: 'employee-details',
    component: EmployeeDetailsPage,
    meta: {
      organizationPermissions: ['employees_read_current', 'employees_manage_current'] as OrganizationPermissionCode[],
    },
  },
  {
    path: '/organizations/:organizationId/employees/:employeeId/edit',
    name: 'employee-edit',
    component: EmployeeFormPage,
    meta: {
      organizationPermissions: ['employees_manage_current'] as OrganizationPermissionCode[],
    },
  },
  {
    path: '/monitoring',
    name: 'monitoring',
    component: MonitoringPage,
    meta: {
      organizationPermissions: ['monitoring_read_current'] as OrganizationPermissionCode[],
      requiresOrganizationContext: true,
    },
  },
  {
    path: '/reports',
    name: 'reports',
    component: ReportsPage,
    meta: {
      organizationPermissions: [
        'reports_read_current',
        'reports_export_current',
      ] as OrganizationPermissionCode[],
      requiresOrganizationContext: true,
    },
  },
  {
    path: '/admin/reports',
    name: 'admin-reports',
    component: ReportsPage,
    meta: {
      allPermissions: ['reports_read_all', 'reports_export_all'] as AllPermissionCode[],
    },
  },
  {
    path: '/periods',
    name: 'periods',
    component: ReportingPeriodsPage,
    meta: {
      organizationPermissions: [
        'reporting_periods_read_current',
        'reporting_periods_submit_current',
      ] as OrganizationPermissionCode[],
      requiresOrganizationContext: true,
    },
  },
  {
    path: '/admin/periods',
    name: 'admin-periods',
    component: ReportingPeriodsPage,
    meta: {
      allPermissions: [
        'reporting_periods_read_all',
        'reporting_periods_manage_all',
        'reporting_periods_review_all',
      ] as AllPermissionCode[],
    },
  },
]

export const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach(async (to) => {
  const auth = useAuth()

  if (!auth.initialized.value) {
    await auth.initialize()
  }

  if (to.meta.public) {
    if (auth.isAuthenticated.value) {
      return getDefaultAuthorizedRoute()
    }

    return true
  }

  if (!auth.isAuthenticated.value) {
    return {
      name: 'login',
    }
  }

  const allPermissions = Array.isArray(to.meta.allPermissions)
    ? to.meta.allPermissions as AllPermissionCode[]
    : []
  const organizationPermissions = Array.isArray(to.meta.organizationPermissions)
    ? to.meta.organizationPermissions as OrganizationPermissionCode[]
    : []
  const activeOrganizationId = auth.currentUser.value?.activeOrganizationId ?? null
  const routeOrganizationId = resolveRouteOrganizationId(to, activeOrganizationId)

  if (to.meta.allowOrganizationSelection) {
    if (auth.canSelectOrganizations.value) {
      return true
    }

    return getDefaultAuthorizedRoute()
  }

  if (allPermissions.length && auth.hasAnyAllPermission(allPermissions)) {
    return true
  }

  if (
    organizationPermissions.length
    && routeOrganizationId
    && auth.hasCurrentOrganizationAccess(routeOrganizationId, organizationPermissions)
  ) {
    return true
  }

  if (
    to.meta.requiresOrganizationContext
    && auth.needsOrganizationContext({
      organizationPermissions,
    })
    && !activeOrganizationId
  ) {
    return {
      name: 'organizations',
    }
  }

  return getDefaultAuthorizedRoute()
})
