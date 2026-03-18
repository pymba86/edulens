import { createRouter, createWebHistory } from 'vue-router'

import { useAuth } from '@/composables/useAuth'
import DashboardPage from '@/pages/DashboardPage.vue'
import EmployeeFormPage from '@/pages/EmployeeFormPage.vue'
import EmployeesPage from '@/pages/EmployeesPage.vue'
import LoginPage from '@/pages/LoginPage.vue'
import MonitoringPage from '@/pages/MonitoringPage.vue'
import OrganizationPage from '@/pages/OrganizationPage.vue'
import OrganizationsPage from '@/pages/OrganizationsPage.vue'
import ReportsPage from '@/pages/ReportsPage.vue'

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
  },
  {
    path: '/organizations/:id',
    name: 'organization',
    component: OrganizationPage,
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
    path: '/monitoring',
    name: 'monitoring',
    component: MonitoringPage,
  },
  {
    path: '/reports',
    name: 'reports',
    component: ReportsPage,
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
      return {
        name: 'dashboard',
      }
    }

    return true
  }

  if (!auth.isAuthenticated.value) {
    return {
      name: 'login',
    }
  }

  return true
})

