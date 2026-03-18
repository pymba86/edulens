<script setup lang="ts">
import { useRouter } from 'vue-router'

import { useAuth } from '@/composables/useAuth'

const router = useRouter()
const auth = useAuth()

const handleLogout = async () => {
  await auth.logout()
  await router.push({
    name: 'login',
  })
}
</script>

<template>
  <header class="header">
    <div class="brand">
      <span class="brand__mark">EduLens</span>
      <span class="brand__text">Кадровый мониторинг</span>
    </div>

    <nav class="nav">
      <RouterLink to="/">Дашборд</RouterLink>
      <RouterLink to="/organizations">Организации</RouterLink>
      <RouterLink to="/monitoring">Мониторинг</RouterLink>
      <RouterLink to="/reports">Отчеты</RouterLink>
    </nav>

    <div class="user-block">
      <span v-if="auth.currentUser.value">{{ auth.currentUser.value.fullName }}</span>
      <button class="button button--ghost" type="button" @click="handleLogout">
        Выйти
      </button>
    </div>
  </header>
</template>

<style scoped>
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 20px 28px;
  background: #0f172a;
  color: #f8fafc;
}

.brand {
  display: flex;
  flex-direction: column;
}

.brand__mark {
  font-size: 1.1rem;
  font-weight: 700;
}

.brand__text {
  font-size: 0.85rem;
  color: #cbd5e1;
}

.nav {
  display: flex;
  flex-wrap: wrap;
  gap: 18px;
}

.nav a {
  color: #e2e8f0;
  text-decoration: none;
}

.nav a.router-link-active {
  color: #fbbf24;
}

.user-block {
  display: flex;
  align-items: center;
  gap: 12px;
}

.button {
  border: 1px solid #334155;
  background: transparent;
  color: inherit;
  padding: 8px 12px;
  border-radius: 10px;
  cursor: pointer;
}
</style>

