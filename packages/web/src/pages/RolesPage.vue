<script setup lang="ts">
import { computed, onMounted, reactive } from 'vue'

import {
  isAllPermissionCode,
  isOrganizationPermissionCode,
  permissionGroupLabels,
  roleTypeLabels,
  type RoleType,
  type PermissionCode,
  type PermissionDefinitionDto,
  type PermissionGroupCode,
  type RoleDto,
} from '@edulens/shared'

import { useAuth } from '@/composables/useAuth'
import { useRbac } from '@/composables/useRbac'

const auth = useAuth()
const rbacState = useRbac()
const canManageRoles = computed(() => auth.hasAllPermission('roles_manage_all'))

const feedback = reactive<{
  type: 'success' | 'error' | ''
  message: string
}>({
  type: '',
  message: '',
})

const form = reactive({
  id: '',
  code: '',
  name: '',
  description: '',
  roleType: 'organization' as RoleType,
})

const permissionForm = reactive({
  permissionCodes: [] as PermissionCode[],
})

const isEditing = computed(() => Boolean(form.id))
const groupedPermissions = computed(() => {
  const groups = new Map<PermissionGroupCode, PermissionDefinitionDto[]>()

  const filteredPermissions = rbacState.permissions.value.filter((permission) =>
    form.roleType === 'global'
      ? isAllPermissionCode(permission.code)
      : isOrganizationPermissionCode(permission.code))

  for (const permission of filteredPermissions) {
    const items = groups.get(permission.group) ?? []
    items.push(permission)
    groups.set(permission.group, items)
  }

  return Array.from(groups.entries()).map(([group, permissions]) => ({
    group,
    label: permissionGroupLabels[group],
    permissions,
  }))
})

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
  form.code = ''
  form.name = ''
  form.description = ''
  form.roleType = 'organization'
  permissionForm.permissionCodes = []
}

const resetRoleForm = () => {
  form.id = ''
  form.code = ''
  form.name = ''
  form.description = ''
  form.roleType = 'organization'
}

const resetPermissionForm = () => {
  permissionForm.permissionCodes = []
}

const applyRoleToForm = (role: RoleDto) => {
  form.id = role.id
  form.code = role.code
  form.name = role.name
  form.description = role.description ?? ''
  form.roleType = role.roleType
  permissionForm.permissionCodes = [...role.permissionCodes]
}

const loadPage = async () => {
  clearFeedback()

  try {
    await Promise.all([
      rbacState.loadRoles(),
      rbacState.loadPermissions(),
    ])
  } catch (error) {
    setFeedback('error', error instanceof Error ? error.message : 'Не удалось загрузить роли')
  }
}

const handleRoleSubmit = async () => {
  clearFeedback()

  try {
    if (isEditing.value) {
      const updatedRole = await rbacState.updateRole(form.id, {
        code: form.code.trim(),
        name: form.name.trim(),
        description: form.description.trim() || null,
      })

      applyRoleToForm(updatedRole)
      setFeedback('success', 'Роль обновлена')
    } else {
      const createdRole = await rbacState.createRole({
        code: form.code.trim(),
        name: form.name.trim(),
        description: form.description.trim() || null,
        roleType: form.roleType,
      })

      applyRoleToForm(createdRole)
      setFeedback('success', 'Роль создана. Теперь назначьте разрешения.')
    }

    await rbacState.loadRoles()
  } catch (error) {
    setFeedback('error', error instanceof Error ? error.message : 'Не удалось сохранить роль')
  }
}

const handlePermissionsSubmit = async () => {
  if (!form.id) {
    return
  }

  clearFeedback()

  try {
    const updatedRole = await rbacState.assignRolePermissions(form.id, {
      permissionCodes: [...permissionForm.permissionCodes],
    })

    applyRoleToForm(updatedRole)
    await rbacState.loadRoles()
    setFeedback('success', 'Разрешения роли сохранены')
  } catch (error) {
    setFeedback('error', error instanceof Error ? error.message : 'Не удалось сохранить разрешения роли')
  }
}

const handleEdit = async (roleId: string) => {
  clearFeedback()

  try {
    const role = await rbacState.loadRole(roleId)

    if (!role) {
      setFeedback('error', 'Роль не найдена')
      return
    }

    applyRoleToForm(role)
  } catch (error) {
    setFeedback('error', error instanceof Error ? error.message : 'Не удалось открыть роль')
  }
}

const handleDelete = async (role: RoleDto) => {
  clearFeedback()

  if (!window.confirm(`Удалить роль "${role.name}"?`)) {
    return
  }

  try {
    await rbacState.deleteRole(role.id)
    await rbacState.loadRoles()

    if (form.id === role.id) {
      resetForm()
    }

    setFeedback('success', 'Роль удалена')
  } catch (error) {
    setFeedback('error', error instanceof Error ? error.message : 'Не удалось удалить роль')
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
        <h1>Роли</h1>
        <p>Создание ролей и назначение разрешений</p>
      </div>
    </header>

    <div v-if="feedback.message" :class="['feedback', `feedback--${feedback.type}`]">
      {{ feedback.message }}
    </div>

    <section v-if="canManageRoles" class="panel">
      <div class="panel__header">
        <div>
          <h2>{{ isEditing ? 'Редактирование роли' : 'Новая роль' }}</h2>
          <p>Сначала создайте роль или обновите ее свойства. Назначение разрешений выполняется отдельным шагом.</p>
        </div>
        <button v-if="isEditing" class="button button--secondary" type="button" @click="resetForm">
          Новая роль
        </button>
      </div>

      <form class="form-grid" @submit.prevent="handleRoleSubmit">
        <label class="field">
          <span>Код роли</span>
          <input v-model="form.code" required />
        </label>

        <label class="field">
          <span>Название</span>
          <input v-model="form.name" required />
        </label>

        <label class="field">
          <span>Тип роли</span>
          <select v-model="form.roleType" :disabled="isEditing">
            <option value="global">Глобальная роль</option>
            <option value="organization">Организационная роль</option>
          </select>
        </label>

        <label class="field field--wide">
          <span>Описание</span>
          <textarea v-model="form.description" rows="3" />
        </label>

        <div class="actions field--wide">
          <button class="button" type="submit">
            {{ isEditing ? 'Сохранить изменения' : 'Создать роль' }}
          </button>
          <button class="button button--ghost" type="button" @click="resetRoleForm">
            Очистить поля
          </button>
        </div>
      </form>
    </section>

    <section v-if="canManageRoles" class="panel">
      <div class="panel__header">
        <div>
          <h2>Разрешения роли</h2>
          <p v-if="isEditing">
            Выберите разрешения из каталога и сохраните их отдельно для роли
            <strong>{{ form.name }}</strong>.
          </p>
          <p v-else>Сначала создайте роль, затем назначьте ей разрешения из списка.</p>
        </div>
      </div>

      <form v-if="isEditing" class="form-grid" @submit.prevent="handlePermissionsSubmit">
        <div class="field field--wide">
          <span>Разрешения</span>
          <div class="permission-groups">
            <section v-for="group in groupedPermissions" :key="group.group" class="permission-group">
              <h3>{{ group.label }}</h3>
              <div class="selection-grid">
                <label
                  v-for="permission in group.permissions"
                  :key="permission.code"
                  class="selection-card"
                >
                  <input
                    v-model="permissionForm.permissionCodes"
                    type="checkbox"
                    :value="permission.code"
                  />
                  <div>
                    <strong>{{ permission.name }}</strong>
                    <small>{{ permission.code }}</small>
                    <p>{{ permission.description }}</p>
                  </div>
                </label>
              </div>
            </section>
          </div>
        </div>

        <p class="hint field--wide">
          Можно сохранить пустой набор разрешений, если роль пока только создана.
        </p>

        <div class="actions field--wide">
          <button class="button" type="submit">Сохранить разрешения</button>
          <button class="button button--ghost" type="button" @click="resetPermissionForm">
            Очистить выбор
          </button>
        </div>
      </form>

      <p v-else class="empty-state">Роль еще не создана.</p>
    </section>

    <section class="panel">
      <div class="panel__header">
        <div>
          <h2>Роли в системе</h2>
          <p>{{ rbacState.roles.value.length }} ролей</p>
        </div>
      </div>

      <div v-if="rbacState.roles.value.length" class="list">
        <article v-for="role in rbacState.roles.value" :key="role.id" class="list__item">
          <div class="list__content">
            <div class="list__title">
              <strong>{{ role.name }}</strong>
              <span :class="['status-pill', role.isSystem ? 'status-pill--active' : 'status-pill--inactive']">
                {{ role.isSystem ? 'Системная' : 'Пользовательская' }}
              </span>
            </div>
            <p>{{ role.code }}</p>
            <small>{{ role.description || 'Без описания' }}</small>
            <div class="meta-list">
              <span>Тип: {{ roleTypeLabels[role.roleType] }}</span>
              <span>{{ role.permissionCodes.length }} разрешений</span>
              <span>{{ role.permissionCodes.join(', ') || 'Разрешения не назначены' }}</span>
            </div>
          </div>
          <div class="list__actions">
            <button
              v-if="canManageRoles && !role.isSystem"
              class="button button--secondary"
              type="button"
              @click="handleEdit(role.id)"
            >
              Изменить
            </button>
            <button
              v-if="canManageRoles && !role.isSystem"
              class="button button--danger"
              type="button"
              @click="handleDelete(role)"
            >
              Удалить
            </button>
          </div>
        </article>
      </div>

      <p v-else class="empty-state">Роли пока не созданы.</p>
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
.panel__header h2,
.permission-group h3 {
  margin: 0;
}

.page__header p,
.panel__header p,
.list__item p,
.selection-card p {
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
.field select,
.field textarea {
  padding: 12px 14px;
  border: 1px solid #cbd5e1;
  border-radius: 12px;
}

.permission-groups {
  display: grid;
  gap: 20px;
}

.permission-group {
  display: grid;
  gap: 12px;
}

.selection-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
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

.actions,
.list__actions,
.meta-list {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.hint {
  margin: 0;
  padding: 14px;
  border: 1px dashed #cbd5e1;
  border-radius: 14px;
  background: #f8fafc;
  color: #475569;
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

.button--danger {
  background: #b91c1c;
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
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 0.85rem;
}

.status-pill--active {
  background: #dcfce7;
  color: #166534;
}

.status-pill--inactive {
  background: #e2e8f0;
  color: #334155;
}

.meta-list {
  color: #475569;
}

.empty-state {
  margin: 0;
  color: #64748b;
}
</style>
