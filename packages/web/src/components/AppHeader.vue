<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'

import type { RoleCode } from '@edulens/shared'

import { useAuth } from '@/composables/useAuth'

const router = useRouter()
const auth = useAuth()
const currentUser = computed(() => auth.currentUser.value)

const roleLabels: Record<RoleCode, string> = {
  admin: 'Администратор',
  organization_operator: 'Оператор организации',
  committee_specialist: 'Специалист комитета',
}

const roleLabel = computed(() => {
  const roleCode = currentUser.value?.roleCode

  return roleCode ? roleLabels[roleCode] : ''
})

const handleLogout = async () => {
  await auth.logout()
  await router.push({
    name: 'login',
  })
}

const navItems = computed(() => {
  const user = currentUser.value

  if (!user) {
    return []
  }

  const commonItems = [
    { to: '/', label: 'Дашборд' },
    { to: '/monitoring', label: 'Мониторинг' },
    { to: '/reports', label: 'Отчеты' },
  ]

  if (user.roleCode === 'organization_operator') {
    return user.organizationId
      ? [
          { to: `/organizations/${user.organizationId}`, label: 'Моя организация' },
          ...commonItems,
        ]
      : commonItems
  }

  if (user.roleCode === 'admin') {
    return [
      ...commonItems,
      { to: '/references', label: 'Справочники' },
      { to: '/organizations', label: 'Организации' },
      { to: '/periods', label: 'Периоды' },
    ]
  }

  return [
    ...commonItems,
    { to: '/organizations', label: 'Организации' },
    { to: '/periods', label: 'Периоды' },
  ]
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
        <RouterLink v-for="item in navItems" :key="item.to" :to="item.to" class="nav__link">
          {{ item.label }}
        </RouterLink>
      </nav>
    </div>

    <div class="sidebar__footer">
      <div v-if="currentUser" class="user-block">
        <strong>{{ currentUser.fullName }}</strong>
        <span>{{ roleLabel }}</span>
      </div>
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
