<script setup lang="ts">
import { computed, onMounted, reactive } from 'vue'

import type { UserAccountDto } from '@edulens/shared'

import { useAuth } from '@/composables/useAuth'
import { useOrganizations } from '@/composables/useOrganizations'
import { useRbac } from '@/composables/useRbac'
import { useUsers } from '@/composables/useUsers'

const auth = useAuth()
const usersState = useUsers()
const organizationsState = useOrganizations('admin')
const rbacState = useRbac()
const canManageUsers = computed(() => auth.hasAllPermission('users_manage_all'))

const feedback = reactive<{
  type: 'success' | 'error' | ''
  message: string
}>({
  type: '',
  message: '',
})

let assignmentCounter = 0

const createEmptyAssignment = (payload: { organizationId?: string; roleId?: string } = {}) => ({
  key: `assignment-${assignmentCounter += 1}`,
  organizationId: payload.organizationId ?? '',
  roleId: payload.roleId ?? '',
})

const form = reactive({
  id: '',
  fullName: '',
  email: '',
  password: '',
  globalRoleIds: [] as string[],
  organizationIds: [] as string[],
  organizationRoleAssignments: [] as Array<{
    key: string
    organizationId: string
    roleId: string
  }>,
  isActive: true,
})

const isEditing = computed(() => Boolean(form.id))
const globalRoles = computed(() => rbacState.roles.value.filter((role) => role.roleType === 'global'))
const organizationRoles = computed(() => rbacState.roles.value.filter((role) => role.roleType === 'organization'))

const selectedPermissionCodes = computed(() => {
  const selectedRoleIds = new Set([
    ...form.globalRoleIds,
    ...form.organizationRoleAssignments.map((assignment) => assignment.roleId).filter(Boolean),
  ])

  return [...new Set(
    rbacState.roles.value
      .filter((role) => selectedRoleIds.has(role.id))
      .flatMap((role) => role.permissionCodes),
  )]
})

const normalizedOrganizationRoleAssignments = computed(() =>
  form.organizationRoleAssignments
    .filter((assignment) => assignment.organizationId && assignment.roleId)
    .map((assignment) => ({
      organizationId: assignment.organizationId,
      roleId: assignment.roleId,
    })),
)

const clearFeedback = () => {
  feedback.type = ''
  feedback.message = ''
}

const setFeedback = (type: 'success' | 'error', message: string) => {
  feedback.type = type
  feedback.message = message
}

const resetForm = () => {
  form.id = ''
  form.fullName = ''
  form.email = ''
  form.password = ''
  form.globalRoleIds = []
  form.organizationIds = []
  form.organizationRoleAssignments = []
  form.isActive = true
}

const applyUserToForm = (user: UserAccountDto) => {
  form.id = user.id
  form.fullName = user.fullName
  form.email = user.email
  form.password = ''
  form.globalRoleIds = user.globalRoles.map((role) => role.id)
  form.organizationIds = user.organizations.map((organization) => organization.id)
  form.organizationRoleAssignments = user.organizationRoleAssignments.map((assignment) => createEmptyAssignment({
    organizationId: assignment.organization.id,
    roleId: assignment.role.id,
  }))
  form.isActive = user.isActive
}

const addOrganizationRoleAssignment = () => {
  form.organizationRoleAssignments.push(createEmptyAssignment())
}

const removeOrganizationRoleAssignment = (key: string) => {
  form.organizationRoleAssignments = form.organizationRoleAssignments.filter((assignment) => assignment.key !== key)
}

const loadPage = async () => {
  clearFeedback()

  try {
    await Promise.all([
      usersState.loadUsers(),
      rbacState.loadRoles(),
      organizationsState.loadOrganizations(),
    ])
  } catch (error) {
    setFeedback('error', error instanceof Error ? error.message : 'Не удалось загрузить пользователей')
  }
}

const buildPayload = () => ({
  email: form.email.trim(),
  fullName: form.fullName.trim(),
  globalRoleIds: [...form.globalRoleIds],
  organizationIds: [...new Set([
    ...form.organizationIds,
    ...normalizedOrganizationRoleAssignments.value.map((assignment) => assignment.organizationId),
  ])],
  organizationRoleAssignments: [...normalizedOrganizationRoleAssignments.value],
  isActive: form.isActive,
})

const handleSubmit = async () => {
  clearFeedback()

  if (form.globalRoleIds.length === 0 && normalizedOrganizationRoleAssignments.value.length === 0) {
    setFeedback('error', 'Нужно назначить хотя бы одну роль')
    return
  }

  if (!isEditing.value && !form.password.trim()) {
    setFeedback('error', 'Для нового пользователя нужно указать пароль')
    return
  }

  if (form.organizationRoleAssignments.some((assignment) => !assignment.organizationId || !assignment.roleId)) {
    setFeedback('error', 'Все строки организационных назначений должны быть заполнены полностью')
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
})
</script>

<template>
  <section class="page">
    <header class="page__header">
      <div>
        <h1>Пользователи</h1>
        <p>Управление глобальными ролями и ролями на конкретных организациях</p>
      </div>
    </header>

    <div v-if="feedback.message" :class="['feedback', `feedback--${feedback.type}`]">
      {{ feedback.message }}
    </div>

    <section v-if="canManageUsers" class="panel">
      <div class="panel__header">
        <div>
          <h2>{{ isEditing ? 'Редактирование учетной записи' : 'Новая учетная запись' }}</h2>
          <p>Глобальные роли действуют на весь район. Организационные роли назначаются отдельно по каждой организации.</p>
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

        <div class="field field--wide">
          <span>Глобальные роли</span>
          <div v-if="globalRoles.length" class="selection-grid">
            <label
              v-for="role in globalRoles"
              :key="role.id"
              class="selection-card"
            >
              <input
                v-model="form.globalRoleIds"
                type="checkbox"
                :value="role.id"
              />
              <div>
                <strong>{{ role.name }}</strong>
                <small>{{ role.code }} · {{ role.permissionCodes.length }} разрешений</small>
              </div>
            </label>
          </div>
          <p v-else class="empty-state">Глобальные роли пока не созданы.</p>
        </div>

        <div class="field field--wide">
          <span>Привязанные организации</span>
          <div v-if="organizationsState.organizations.value.length" class="selection-grid">
            <label
              v-for="organization in organizationsState.organizations.value"
              :key="organization.id"
              class="selection-card"
            >
              <input
                v-model="form.organizationIds"
                type="checkbox"
                :value="organization.id"
              />
              <div>
                <strong>{{ organization.shortName ?? organization.name }}</strong>
                <small>{{ organization.typeName }}</small>
              </div>
            </label>
          </div>
          <p v-else class="empty-state">Организации пока не созданы.</p>
        </div>

        <div class="field field--wide">
          <div class="field-row">
            <span>Организационные назначения</span>
            <button class="button button--secondary" type="button" @click="addOrganizationRoleAssignment">
              Добавить назначение
            </button>
          </div>

          <div v-if="form.organizationRoleAssignments.length" class="assignment-list">
            <div
              v-for="assignment in form.organizationRoleAssignments"
              :key="assignment.key"
              class="assignment-row"
            >
              <select v-model="assignment.organizationId">
                <option value="">Выберите организацию</option>
                <option
                  v-for="organization in organizationsState.organizations.value"
                  :key="organization.id"
                  :value="organization.id"
                >
                  {{ organization.shortName ?? organization.name }}
                </option>
              </select>

              <select v-model="assignment.roleId">
                <option value="">Выберите роль</option>
                <option v-for="role in organizationRoles" :key="role.id" :value="role.id">
                  {{ role.name }}
                </option>
              </select>

              <button
                class="button button--ghost"
                type="button"
                @click="removeOrganizationRoleAssignment(assignment.key)"
              >
                Удалить
              </button>
            </div>
          </div>
          <p v-else class="empty-state">Организационные роли еще не назначены.</p>
        </div>

        <div v-if="selectedPermissionCodes.length" class="field field--wide">
          <span>Итоговые разрешения</span>
          <p class="permission-preview">
            {{ selectedPermissionCodes.join(', ') }}
          </p>
        </div>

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
              <span>
                Глобальные роли:
                {{ user.globalRoles.length
                  ? user.globalRoles.map((role) => role.name).join(', ')
                  : 'не назначены' }}
              </span>
              <span>
                Привязанные организации:
                {{ user.organizations.length
                  ? user.organizations
                    .map((organization) => organization.shortName ?? organization.name)
                    .join(', ')
                  : 'не назначены' }}
              </span>
              <span>
                Организационные роли:
                {{ user.organizationRoleAssignments.length
                  ? user.organizationRoleAssignments
                    .map((assignment) => `${assignment.organization.shortName ?? assignment.organization.name}: ${assignment.role.name}`)
                    .join(', ')
                  : 'не назначены' }}
              </span>
            </div>
          </div>
          <div v-if="canManageUsers" class="list__actions">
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
  margin-bottom: 16px;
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
}

.field {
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
}

.field-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
}

.checkbox {
  display: flex;
  align-items: end;
}

.checkbox__control {
  display: flex;
  align-items: center;
  gap: 10px;
}

.selection-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 12px;
}

.selection-card {
  display: flex;
  gap: 12px;
  padding: 14px;
  border: 1px solid #dbe4ee;
  border-radius: 14px;
  background: #f8fafc;
}

.selection-card small {
  display: block;
  margin-top: 4px;
  color: #64748b;
}

.assignment-list {
  display: grid;
  gap: 12px;
}

.assignment-row {
  display: grid;
  grid-template-columns: minmax(220px, 1fr) minmax(220px, 1fr) auto;
  gap: 12px;
  align-items: center;
}

.permission-preview {
  margin: 0;
  padding: 14px;
  border: 1px dashed #cbd5e1;
  border-radius: 14px;
  background: #f8fafc;
  color: #475569;
  word-break: break-word;
}

.actions,
.list__actions,
.meta-list {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.button {
  padding: 12px 16px;
  border: 0;
  border-radius: 12px;
  background: #0f172a;
  color: #ffffff;
  cursor: pointer;
}

.button--secondary {
  background: #475569;
}

.button--ghost {
  background: #e2e8f0;
  color: #0f172a;
}

.list {
  display: grid;
  gap: 14px;
}

.list__item {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: start;
  padding: 16px;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  background: #f8fafc;
}

.list__content {
  display: grid;
  gap: 8px;
}

.list__title {
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
}

.status-pill {
  padding: 6px 10px;
  border-radius: 999px;
  font-size: 0.85rem;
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
  margin: 0;
  color: #64748b;
}

@media (max-width: 720px) {
  .assignment-row {
    grid-template-columns: 1fr;
  }
}
</style>
