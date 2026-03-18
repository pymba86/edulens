<script setup lang="ts">
import { computed, onMounted, reactive } from 'vue'

import type { RoleCode, UserAccountDto } from '@edulens/shared'

import { useOrganizations } from '@/composables/useOrganizations'
import { useUsers } from '@/composables/useUsers'

const usersState = useUsers()
const organizationsState = useOrganizations()

const feedback = reactive<{
  type: 'success' | 'error' | ''
  message: string
}>({
  type: '',
  message: '',
})

const form = reactive({
  id: '',
  fullName: '',
  email: '',
  password: '',
  roleCode: 'organization_operator' as RoleCode,
  isActive: true,
  organizationId: '',
  organizationIds: [] as string[],
})

const isEditing = computed(() => Boolean(form.id))
const isOperator = computed(() => form.roleCode === 'organization_operator')
const assignedOrganizations = computed(() =>
  organizationsState.organizations.value.filter((organization) => form.organizationIds.includes(organization.id)),
)

const getDefaultRoleCode = (): RoleCode => {
  const preferredRole = usersState.roles.value.find((role) => role.value === 'organization_operator')

  if (preferredRole) {
    return preferredRole.value as RoleCode
  }

  return (usersState.roles.value[0]?.value as RoleCode | undefined) ?? 'organization_operator'
}

const clearFeedback = () => {
  feedback.type = ''
  feedback.message = ''
}

const setFeedback = (type: 'success' | 'error', message: string) => {
  feedback.type = type
  feedback.message = message
}

const syncActiveOrganization = () => {
  if (!isOperator.value) {
    form.organizationId = ''
    form.organizationIds = []
    return
  }

  if (form.organizationIds.length === 0) {
    form.organizationId = ''
    return
  }

  if (!form.organizationIds.includes(form.organizationId)) {
    form.organizationId = form.organizationIds[0] ?? ''
  }
}

const resetForm = () => {
  form.id = ''
  form.fullName = ''
  form.email = ''
  form.password = ''
  form.roleCode = getDefaultRoleCode()
  form.isActive = true
  form.organizationId = ''
  form.organizationIds = []
}

const applyUserToForm = (user: UserAccountDto) => {
  form.id = user.id
  form.fullName = user.fullName
  form.email = user.email
  form.password = ''
  form.roleCode = user.roleCode
  form.isActive = user.isActive
  form.organizationId = user.organizationId ?? ''
  form.organizationIds = user.organizations.map((organization) => organization.id)
  syncActiveOrganization()
}

const handleRoleChange = () => {
  syncActiveOrganization()
}

const handleOrganizationSelectionChange = () => {
  syncActiveOrganization()
}

const loadPage = async () => {
  clearFeedback()

  try {
    await Promise.all([
      usersState.loadUsers(),
      usersState.loadRoles(),
      organizationsState.loadOrganizations(),
    ])

    if (!form.id) {
      form.roleCode = getDefaultRoleCode()
    }
  } catch (error) {
    setFeedback('error', error instanceof Error ? error.message : 'Не удалось загрузить пользователей')
  }
}

const buildPayload = () => ({
  email: form.email.trim(),
  fullName: form.fullName.trim(),
  roleCode: form.roleCode,
  isActive: form.isActive,
  organizationId: isOperator.value ? (form.organizationId || null) : null,
  organizationIds: isOperator.value ? [...form.organizationIds] : [],
})

const handleSubmit = async () => {
  clearFeedback()

  if (!isEditing.value && !form.password.trim()) {
    setFeedback('error', 'Для нового пользователя нужно указать пароль')
    return
  }

  if (isOperator.value && form.organizationIds.length === 0) {
    setFeedback('error', 'Для оператора нужно выбрать хотя бы одну организацию')
    return
  }

  try {
    if (isEditing.value) {
      await usersState.updateUser(form.id, {
        ...buildPayload(),
        password: form.password.trim() ? form.password.trim() : null,
      })
      setFeedback('success', 'Учетная запись обновлена')
    } else {
      await usersState.createUser({
        ...buildPayload(),
        password: form.password.trim(),
      })
      setFeedback('success', 'Учетная запись создана')
    }

    await usersState.loadUsers()
    resetForm()
  } catch (error) {
    setFeedback('error', error instanceof Error ? error.message : 'Не удалось сохранить учетную запись')
  }
}

const handleEdit = async (userId: string) => {
  clearFeedback()

  try {
    const user = await usersState.loadUser(userId)

    if (!user) {
      setFeedback('error', 'Пользователь не найден')
      return
    }

    applyUserToForm(user)
  } catch (error) {
    setFeedback('error', error instanceof Error ? error.message : 'Не удалось открыть пользователя')
  }
}

onMounted(async () => {
  await loadPage()
  syncActiveOrganization()
})
</script>

<template>
  <section class="page">
    <header class="page__header">
      <div>
        <h1>Пользователи</h1>
        <p>Управление учетными записями, ролями и привязкой операторов к организациям</p>
      </div>
    </header>

    <div v-if="feedback.message" :class="['feedback', `feedback--${feedback.type}`]">
      {{ feedback.message }}
    </div>

    <section class="panel">
      <div class="panel__header">
        <div>
          <h2>{{ isEditing ? 'Редактирование учетной записи' : 'Новая учетная запись' }}</h2>
          <p>Для операторов можно назначить несколько организаций и выбрать активную по умолчанию.</p>
        </div>
        <button v-if="isEditing" class="button button--secondary" type="button" @click="resetForm">
          Новая запись
        </button>
      </div>

      <form class="form-grid" @submit.prevent="handleSubmit">
        <label class="field">
          <span>ФИО</span>
          <input v-model="form.fullName" required />
        </label>

        <label class="field">
          <span>Email</span>
          <input v-model="form.email" type="email" required />
        </label>

        <label class="field">
          <span>Роль</span>
          <select v-model="form.roleCode" required @change="handleRoleChange">
            <option v-for="role in usersState.roles.value" :key="role.value" :value="role.value">
              {{ role.label }}
            </option>
          </select>
        </label>

        <label class="field">
          <span>{{ isEditing ? 'Новый пароль' : 'Пароль' }}</span>
          <input
            v-model="form.password"
            type="password"
            :required="!isEditing"
            :placeholder="isEditing ? 'Оставьте пустым, чтобы не менять' : ''"
          />
        </label>

        <label class="checkbox">
          <div class="checkbox__control">
            <input v-model="form.isActive" type="checkbox" />
            <span>Учетная запись активна</span>
          </div>
        </label>

        <div v-if="isOperator" class="field field--wide">
          <span>Доступные организации</span>
          <div class="selection-grid">
            <label
              v-for="organization in organizationsState.organizations.value"
              :key="organization.id"
              class="selection-card"
            >
              <input
                v-model="form.organizationIds"
                type="checkbox"
                :value="organization.id"
                @change="handleOrganizationSelectionChange"
              />
              <div>
                <strong>{{ organization.shortName ?? organization.name }}</strong>
                <small>{{ organization.typeName }} · {{ organization.locality ?? 'Без населенного пункта' }}</small>
              </div>
            </label>
          </div>
        </div>

        <label v-if="isOperator && assignedOrganizations.length" class="field">
          <span>Активная организация</span>
          <select v-model="form.organizationId" required>
            <option v-for="organization in assignedOrganizations" :key="organization.id" :value="organization.id">
              {{ organization.shortName ?? organization.name }}
            </option>
          </select>
        </label>

        <div class="actions field--wide">
          <button class="button" type="submit">
            {{ isEditing ? 'Сохранить изменения' : 'Создать пользователя' }}
          </button>
          <button class="button button--ghost" type="button" @click="resetForm">
            Очистить форму
          </button>
        </div>
      </form>
    </section>

    <section class="panel">
      <div class="panel__header">
        <div>
          <h2>Учетные записи</h2>
          <p>{{ usersState.users.value.length }} пользователей в системе</p>
        </div>
      </div>

      <div v-if="usersState.users.value.length" class="list">
        <article v-for="user in usersState.users.value" :key="user.id" class="list__item">
          <div class="list__content">
            <div class="list__title">
              <strong>{{ user.fullName }}</strong>
              <span :class="['status-pill', user.isActive ? 'status-pill--active' : 'status-pill--inactive']">
                {{ user.isActive ? 'Активен' : 'Отключен' }}
              </span>
            </div>
            <p>{{ user.email }}</p>
            <div class="meta-list">
              <span>Роль: {{ user.roleName }}</span>
              <span>
                Организации:
                {{ user.organizations.length
                  ? user.organizations.map((organization) => organization.shortName ?? organization.name).join(', ')
                  : 'не назначены' }}
              </span>
              <span>
                Активная:
                {{
                  user.organizations.find((organization) => organization.id === user.organizationId)?.shortName
                    ?? user.organizations.find((organization) => organization.id === user.organizationId)?.name
                    ?? 'не выбрана'
                }}
              </span>
            </div>
          </div>
          <div class="list__actions">
            <button class="button button--secondary" type="button" @click="handleEdit(user.id)">
              Изменить
            </button>
          </div>
        </article>
      </div>

      <p v-else class="empty-state">Пользователи пока не созданы.</p>
    </section>
  </section>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.page__header h1,
.panel__header h2 {
  margin: 0;
}

.page__header p,
.panel__header p,
.list__item p {
  margin: 6px 0 0;
  color: #64748b;
}

.panel {
  padding: 20px;
  background: #ffffff;
  border: 1px solid #dbe4ee;
  border-radius: 18px;
}

.panel__header {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: start;
}

.feedback {
  padding: 14px 16px;
  border-radius: 14px;
  border: 1px solid transparent;
}

.feedback--success {
  background: #ecfdf5;
  border-color: #a7f3d0;
  color: #166534;
}

.feedback--error {
  background: #fef2f2;
  border-color: #fecaca;
  color: #991b1b;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
  margin-top: 16px;
}

.field,
.checkbox {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field--wide {
  grid-column: 1 / -1;
}

.field input,
.field select {
  padding: 12px 14px;
  border: 1px solid #cbd5e1;
  border-radius: 12px;
  background: #ffffff;
}

.checkbox {
  justify-content: end;
}

.checkbox__control {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 48px;
}

.selection-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 12px;
}

.selection-card {
  display: flex;
  gap: 12px;
  align-items: start;
  padding: 14px;
  border: 1px solid #dbe4ee;
  border-radius: 14px;
  background: #f8fafc;
}

.selection-card strong {
  display: block;
}

.selection-card small {
  display: block;
  margin-top: 4px;
  color: #64748b;
}

.actions,
.list__actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  align-items: center;
}

.list {
  display: grid;
  gap: 12px;
  margin-top: 18px;
}

.list__item {
  display: flex;
  justify-content: space-between;
  gap: 18px;
  padding: 18px 20px;
  background: #f8fafc;
  border: 1px solid #dbe4ee;
  border-radius: 16px;
}

.list__content {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.list__title {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.meta-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  color: #475569;
  font-size: 0.95rem;
}

.status-pill {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: 600;
}

.status-pill--active {
  background: #dcfce7;
  color: #166534;
}

.status-pill--inactive {
  background: #fee2e2;
  color: #991b1b;
}

.empty-state {
  margin: 18px 0 0;
  color: #64748b;
}

.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 10px 14px;
  border-radius: 12px;
  border: 0;
  background: #0f172a;
  color: #ffffff;
  text-decoration: none;
  cursor: pointer;
}

.button--secondary {
  background: #475569;
}

.button--ghost {
  background: #e2e8f0;
  color: #0f172a;
}

@media (max-width: 720px) {
  .panel__header,
  .list__item {
    flex-direction: column;
  }
}
</style>
