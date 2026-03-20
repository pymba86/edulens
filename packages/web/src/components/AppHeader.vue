<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'

import { useAuth } from '@/composables/useAuth'

const router = useRouter()
const auth = useAuth()
const currentUser = computed(() => auth.currentUser.value)
const selectedOrganizationId = ref('')
const isSwitchingOrganization = ref(false)

const availableOrganizations = computed(() => currentUser.value?.organizations ?? [])
const activeOrganizationId = computed(
  () => currentUser.value?.activeOrganizationId ?? '',
)
const activeOrganization = computed(
  () => availableOrganizations.value.find((organization) => organization.id === activeOrganizationId.value) ?? null,
)

watch(
  activeOrganizationId,
  (organizationId) => {
    selectedOrganizationId.value = organizationId
  },
  {
    immediate: true,
  },
)

const handleLogout = async () => {
  await auth.logout()
  await router.push({
    name: 'login',
  })
}

const handleOrganizationSwitch = async () => {
  if (!selectedOrganizationId.value || selectedOrganizationId.value === activeOrganizationId.value) {
    return
  }

  isSwitchingOrganization.value = true

  try {
    const user = await auth.switchOrganization(selectedOrganizationId.value)
    const organizationId = user.activeOrganizationId

    if (organizationId) {
      await router.push({
        name: 'organization',
        params: {
          id: organizationId,
        },
      })
    }
  } catch {
    selectedOrganizationId.value = activeOrganizationId.value
  } finally {
    isSwitchingOrganization.value = false
  }
}

const navItems = computed(() => {
  if (!currentUser.value || !activeOrganizationId.value) {
    return []
  }

  return [
    auth.hasCurrentOrganizationAccess(activeOrganizationId.value, [
      'organizations_read_current',
      'organizations_manage_current',
    ])
      ? { to: `/organizations/${activeOrganizationId.value}`, label: 'Моя организация' }
      : null,
    auth.hasCurrentOrganizationAccess(activeOrganizationId.value, [
      'employees_read_current',
      'employees_manage_current',
    ])
      ? { to: `/organizations/${activeOrganizationId.value}/employees`, label: 'Сотрудники' }
      : null,
    auth.hasCurrentOrganizationAccess(activeOrganizationId.value, ['references_read_current'])
      ? { to: '/organization-references', label: 'Справочники' }
      : null,
    auth.hasCurrentOrganizationAccess(activeOrganizationId.value, ['monitoring_read_current'])
      ? { to: '/monitoring', label: 'Мониторинг' }
      : null,
    auth.hasCurrentOrganizationAccess(activeOrganizationId.value, [
      'reports_read_current',
      'reports_export_current',
    ])
      ? { to: '/reports', label: 'Отчеты' }
      : null,
    auth.hasCurrentOrganizationAccess(activeOrganizationId.value, [
      'reporting_periods_read_current',
      'reporting_periods_submit_current',
    ])
      ? { to: '/periods', label: 'Периоды' }
      : null,
  ].filter((item): item is { to: string; label: string } => Boolean(item))
})

const allNavItems = computed(() => {
  if (!currentUser.value) {
    return []
  }

  return [
    auth.hasAllPermission('monitoring_read_all') ? { to: '/', label: 'Дашборд' } : null,
    auth.hasAnyAllPermission(['reports_read_all', 'reports_export_all'])
      ? { to: '/admin/reports', label: 'Отчеты района' }
      : null,
    auth.hasAnyAllPermission([
      'reporting_periods_read_all',
      'reporting_periods_manage_all',
      'reporting_periods_review_all',
    ]) ? { to: '/admin/periods', label: 'Периоды' } : null,
    auth.hasAnyAllPermission(['organizations_read_all', 'organizations_manage_all'])
      ? { to: '/admin/organizations', label: 'Организации' }
      : null,
    auth.hasAnyAllPermission(['users_read_all', 'users_manage_all']) ? { to: '/users', label: 'Пользователи' } : null,
    auth.hasAnyAllPermission(['roles_read_all', 'roles_manage_all']) ? { to: '/roles', label: 'Роли' } : null,
    auth.hasAnyAllPermission(['references_read_all', 'references_manage_all']) ? { to: '/references', label: 'Справочники' } : null,
  ].filter((item): item is { to: string; label: string } => Boolean(item))
})
</script>

<template>
  <aside class="sidebar">
    <div class="sidebar__top">
      <div class="brand">
        <span class="brand__mark">EduLens</span>
        <span class="brand__text">Кадровый мониторинг</span>
      </div>

      <nav class="nav" aria-label="Основная навигация">
        <div v-if="navItems.length" class="nav__section">
          <span class="nav__section-label">Организация</span>
          <RouterLink v-for="item in navItems" :key="item.to" :to="item.to" class="nav__link">
            {{ item.label }}
          </RouterLink>
        </div>
        <div v-if="allNavItems.length" class="nav__section">
          <span class="nav__section-label">Администрирование</span>
          <RouterLink v-for="item in allNavItems" :key="item.to" :to="item.to" class="nav__link">
            {{ item.label }}
          </RouterLink>
        </div>
      </nav>
    </div>

    <div class="sidebar__footer">
      <div v-if="currentUser" class="user-block">
        <strong>{{ currentUser.fullName }}</strong>
        <span v-if="activeOrganization">{{ activeOrganization.shortName ?? activeOrganization.name }}</span>
      </div>
      <label
        v-if="auth.canSelectOrganizations.value && availableOrganizations.length > 0"
        class="organization-switcher"
      >
        <span>Активная организация</span>
        <select
          v-model="selectedOrganizationId"
          :disabled="isSwitchingOrganization"
          @change="handleOrganizationSwitch"
        >
          <option value="" disabled>
            Выберите организацию
          </option>
          <option
            v-for="organization in availableOrganizations"
            :key="organization.id"
            :value="organization.id"
          >
            {{ organization.shortName ?? organization.name }}
          </option>
        </select>
      </label>
      <button class="button button--ghost" type="button" @click="handleLogout">
        Выйти
      </button>
    </div>
  </aside>
</template>

<style scoped>
.sidebar {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 28px;
  align-self: start;
  height: 100vh;
  padding: 28px 20px 24px;
  background: #0f172a;
  color: #f8fafc;
  border-right: 1px solid #1e293b;
  position: sticky;
  top: 0;
  overflow: hidden;
}

.sidebar__top,
.sidebar__footer {
  display: flex;
  flex-direction: column;
}

.sidebar__top {
  min-height: 0;
  gap: 28px;
}

.sidebar__footer {
  gap: 16px;
}

.brand {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.brand__mark {
  font-size: 1.2rem;
  font-weight: 700;
  letter-spacing: 0.02em;
}

.brand__text {
  font-size: 0.85rem;
  color: #cbd5e1;
}

.nav {
  display: flex;
  flex-direction: column;
  gap: 10px;
  overflow-y: auto;
}

.nav__section {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.nav__section-label {
  padding: 0 4px;
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #94a3b8;
}

.nav__link {
  padding: 12px 14px;
  border-radius: 14px;
  color: #cbd5e1;
  text-decoration: none;
  transition: background-color 0.2s ease, color 0.2s ease;
}

.nav__link:hover {
  background: rgba(148, 163, 184, 0.12);
  color: #f8fafc;
}

.nav__link.router-link-active {
  background: #f8fafc;
  color: #0f172a;
  font-weight: 600;
}

.user-block {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.user-block span {
  color: #94a3b8;
  font-size: 0.95rem;
}

.organization-switcher {
  display: flex;
  flex-direction: column;
  gap: 8px;
  color: #cbd5e1;
}

.organization-switcher select {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #334155;
  border-radius: 10px;
  background: rgba(15, 23, 42, 0.8);
  color: #f8fafc;
}

.button {
  border: 1px solid #334155;
  background: transparent;
  color: inherit;
  width: 100%;
  padding: 10px 14px;
  border-radius: 10px;
  cursor: pointer;
}

.button:hover {
  background: rgba(148, 163, 184, 0.08);
}

@media (max-width: 960px) {
  .sidebar {
    height: auto;
    padding: 20px;
    position: static;
    border-right: 0;
    border-bottom: 1px solid #1e293b;
    overflow: visible;
  }

  .sidebar__top {
    gap: 20px;
  }

  .nav {
    flex-direction: row;
    flex-wrap: wrap;
    overflow-y: visible;
  }

  .nav__link {
    flex: 1 1 180px;
  }
}
</style>
