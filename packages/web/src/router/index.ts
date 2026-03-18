import { createRouter, createWebHistory } from 'vue-router'

import { useAuth } from '@/composables/useAuth'
import DashboardPage from '@/pages/DashboardPage.vue'
import EmployeeFormPage from '@/pages/EmployeeFormPage.vue'
import EmployeesPage from '@/pages/EmployeesPage.vue'
import LoginPage from '@/pages/LoginPage.vue'
import MonitoringPage from '@/pages/MonitoringPage.vue'
import OrganizationPage from '@/pages/OrganizationPage.vue'
import OrganizationsPage from '@/pages/OrganizationsPage.vue'
import ReferencesPage from '@/pages/ReferencesPage.vue'
import ReportingPeriodsPage from '@/pages/ReportingPeriodsPage.vue'
import ReportsPage from '@/pages/ReportsPage.vue'
import UsersPage from '@/pages/UsersPage.vue'

const getDefaultAuthorizedRoute = () => {
  const auth = useAuth()
  const user = auth.currentUser.value
  const organizationId = user?.organizationId ?? user?.organizations[0]?.id

  if (user?.roleCode === 'organization_operator' && organizationId) {
    return {
      name: 'organization',
      params: {
        id: organizationId,
      },
    }
  }

  return {
    name: 'dashboard',
  }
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
  },
  {
    path: '/organizations',
    name: 'organizations',
    component: OrganizationsPage,
    meta: {
      roles: ['admin', 'committee_specialist'],
    },
  },
  {
    path: '/organizations/:id',
    name: 'organization',
    component: OrganizationPage,
  },
  {
    path: '/references',
    name: 'references',
    component: ReferencesPage,
    meta: {
      roles: ['admin'],
    },
  },
  {
    path: '/users',
    name: 'users',
    component: UsersPage,
    meta: {
      roles: ['admin'],
    },
  },
  {
    path: '/organizations/:organizationId/employees',
    name: 'employees',
    component: EmployeesPage,
  },
  {
    path: '/organizations/:organizationId/employees/new',
    name: 'employee-new',
    component: EmployeeFormPage,
  },
  {
    path: '/organizations/:organizationId/employees/:employeeId',
    name: 'employee-edit',
    component: EmployeeFormPage,
  },
  {
    path: '/monitoring',
    name: 'monitoring',
    component: MonitoringPage,
  },
  {
    path: '/reports',
    name: 'reports',
    component: ReportsPage,
  },
  {
    path: '/periods',
    name: 'periods',
    component: ReportingPeriodsPage,
    meta: {
      roles: ['admin', 'committee_specialist'],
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

  const requiredRoles = Array.isArray(to.meta.roles) ? to.meta.roles as string[] : []

  if (requiredRoles.length && !requiredRoles.includes(auth.currentUser.value?.roleCode ?? '')) {
    return getDefaultAuthorizedRoute()
  }

  return true
})
