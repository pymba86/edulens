<script setup lang="ts">
import { reactive } from 'vue'
import { useRouter } from 'vue-router'

import { useAuth } from '@/composables/useAuth'

const router = useRouter()
const auth = useAuth()

const form = reactive({
  email: 'admin@edulens.local',
  password: 'admin123',
})

const handleSubmit = async () => {
  const user = await auth.login(form)
  const organizationId = user.organizationId ?? user.organizations[0]?.id

  if (user.roleCode === 'organization_operator' && organizationId) {
    await router.push(`/organizations/${organizationId}`)
    return
  }

  await router.push('/')
}
</script>

<template>
  <main class="auth-page">
    <form class="auth-card" @submit.prevent="handleSubmit">
      <h1>EduLens</h1>
      <p>Вход в систему кадрового мониторинга</p>

      <label class="field">
        <span>Email</span>
        <input v-model="form.email" type="email" autocomplete="username" />
      </label>

      <label class="field">
        <span>Пароль</span>
        <input v-model="form.password" type="password" autocomplete="current-password" />
      </label>

      <p v-if="auth.errorMessage.value" class="error">
        {{ auth.errorMessage.value }}
      </p>

      <button class="submit" type="submit" :disabled="auth.isLoading.value">
        {{ auth.isLoading.value ? 'Входим...' : 'Войти' }}
      </button>
    </form>
  </main>
</template>

<style scoped>
.auth-page {
  min-height: 100vh;
  display: grid;
  place-items: center;
  background:
    radial-gradient(circle at top left, rgba(251, 191, 36, 0.35), transparent 36%),
    radial-gradient(circle at bottom right, rgba(14, 165, 233, 0.22), transparent 34%),
    #e2e8f0;
}

.auth-card {
  width: min(420px, calc(100vw - 32px));
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 28px;
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid rgba(148, 163, 184, 0.35);
  border-radius: 24px;
  box-shadow: 0 20px 50px rgba(15, 23, 42, 0.12);
}

.field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field input {
  padding: 12px 14px;
  border: 1px solid #cbd5e1;
  border-radius: 12px;
}

.submit {
  padding: 12px 16px;
  border: 0;
  border-radius: 14px;
  background: #0f172a;
  color: #ffffff;
  cursor: pointer;
}

.error {
  color: #b91c1c;
}
</style>
