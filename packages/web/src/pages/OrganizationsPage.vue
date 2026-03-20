<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { useAuth } from '@/composables/useAuth'
import { useOrganizations } from '@/composables/useOrganizations'

const router = useRouter()
const route = useRoute()
const auth = useAuth()
const organizationsState = useOrganizations(route.name === 'admin-organizations' ? 'admin' : 'organization')
const canManageOrganizations = computed(() => auth.hasAllPermission('organizations_manage_all'))
const canSelectOrganizations = computed(() => auth.canSelectOrganizations.value)
const isAdminOrganizationsPage = computed(() => route.name === 'admin-organizations')
const canChooseOrganization = computed(() => !isAdminOrganizationsPage.value && canSelectOrganizations.value)
const feedbackType = ref<'success' | 'error' | ''>('')
const feedbackMessage = ref('')
const selectingOrganizationId = ref('')

const form = reactive({
  id: '',
  name: '',
  shortName: '',
  organizationTypeId: '',
  locality: '',
  address: '',
  isActive: true,
})

const clearFeedback = () => {
  feedbackType.value = ''
  feedbackMessage.value = ''
}

const setFeedback = (type: 'success' | 'error', message: string) => {
  feedbackType.value = type
  feedbackMessage.value = message
}

const resetForm = () => {
  form.id = ''
  form.name = ''
  form.shortName = ''
  form.organizationTypeId = organizationsState.organizationTypes.value[0]?.value ?? ''
  form.locality = ''
  form.address = ''
  form.isActive = true
}

const loadPage = async () => {
  await organizationsState.loadOrganizations()

  if (isAdminOrganizationsPage.value && canManageOrganizations.value) {
    await organizationsState.loadOrganizationTypes()

    if (!form.organizationTypeId) {
      form.organizationTypeId = organizationsState.organizationTypes.value[0]?.value ?? ''
    }
  }
}

const handleSubmit = async () => {
  clearFeedback()

  try {
    if (form.id) {
      await organizationsState.updateOrganization(form.id, {
        name: form.name,
        shortName: form.shortName || null,
        organizationTypeId: form.organizationTypeId,
        locality: form.locality || null,
        address: form.address || null,
        isActive: form.isActive,
      })
      setFeedback('success', 'Организация обновлена')
    } else {
      await organizationsState.createOrganization({
        name: form.name,
        shortName: form.shortName || null,
        organizationTypeId: form.organizationTypeId,
        locality: form.locality || null,
        address: form.address || null,
        isActive: form.isActive,
      })
      setFeedback('success', 'Организация создана')
    }

    await organizationsState.loadOrganizations()
    resetForm()
  } catch (error) {
    setFeedback('error', error instanceof Error ? error.message : 'Не удалось сохранить организацию')
  }
}

const handleEdit = async (organizationId: string) => {
  clearFeedback()
  await organizationsState.loadOrganization(organizationId)

  if (!organizationsState.organization.value) {
    return
  }

  form.id = organizationsState.organization.value.id
  form.name = organizationsState.organization.value.name
  form.shortName = organizationsState.organization.value.shortName ?? ''
  form.organizationTypeId = organizationsState.organization.value.organizationTypeId
  form.locality = organizationsState.organization.value.locality ?? ''
  form.address = organizationsState.organization.value.address ?? ''
  form.isActive = organizationsState.organization.value.isActive
}

const handleSelectOrganization = async (organizationId: string) => {
  clearFeedback()
  selectingOrganizationId.value = organizationId

  try {
    const user = await auth.switchOrganization(organizationId)
    const activeOrganizationId = user.activeOrganizationId

    if (!activeOrganizationId) {
      throw new Error('Не удалось активировать организацию')
    }

    await router.push(`/organizations/${activeOrganizationId}`)
  } catch (error) {
    setFeedback('error', error instanceof Error ? error.message : 'Не удалось выбрать организацию')
  } finally {
    selectingOrganizationId.value = ''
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
        <h1>Организации</h1>
        <p>{{ isAdminOrganizationsPage ? 'Список образовательных организаций района' : 'Выберите организацию для продолжения работы' }}</p>
      </div>
    </header>

    <div v-if="feedbackMessage" :class="['feedback', `feedback--${feedbackType}`]">
      {{ feedbackMessage }}
    </div>

    <section v-if="isAdminOrganizationsPage && canManageOrganizations" class="panel">
      <h2>{{ form.id ? 'Редактирование организации' : 'Новая организация' }}</h2>

      <form class="form-grid" @submit.prevent="handleSubmit">
        <label class="field">
          <span>Полное наименование</span>
          <input v-model="form.name" required />
        </label>
        <label class="field">
          <span>Краткое наименование</span>
          <input v-model="form.shortName" />
        </label>
        <label class="field">
          <span>Тип организации</span>
          <select v-model="form.organizationTypeId" required>
            <option v-for="item in organizationsState.organizationTypes.value" :key="item.value" :value="item.value">
              {{ item.label }}
            </option>
          </select>
        </label>
        <label class="field">
          <span>Населенный пункт</span>
          <input v-model="form.locality" />
        </label>
        <label class="field field--wide">
          <span>Адрес</span>
          <input v-model="form.address" />
        </label>
        <label class="checkbox">
          <div class="checkbox__control">
            <input v-model="form.isActive" type="checkbox" />
            <span>Организация активна</span>
          </div>
        </label>
        <div class="actions">
          <button class="button" type="submit">{{ form.id ? 'Сохранить' : 'Создать' }}</button>
          <button v-if="form.id" class="button button--secondary" type="button" @click="resetForm">
            Отмена
          </button>
        </div>
      </form>
    </section>

    <div class="list">
      <article
        v-for="organization in organizationsState.organizations.value"
        :key="organization.id"
        class="list__item"
      >
        <div>
          <strong>{{ organization.name }}</strong>
          <p>{{ organization.typeName }} · {{ organization.locality ?? 'Без населенного пункта' }}</p>
          <small>{{ organization.isActive ? 'Активна' : 'Неактивна' }}</small>
        </div>
        <div class="list__actions">
          <button
            v-if="canChooseOrganization"
            class="button"
            type="button"
            :disabled="selectingOrganizationId === organization.id"
            @click="handleSelectOrganization(organization.id)"
          >
            {{ selectingOrganizationId === organization.id ? 'Подключаем...' : 'Выбрать' }}
          </button>
          <RouterLink v-else-if="!isAdminOrganizationsPage" class="button" :to="`/organizations/${organization.id}`">
            Открыть
          </RouterLink>
          <RouterLink
            v-else
            class="button"
            :to="`/admin/organizations/${organization.id}`"
          >
            Открыть
          </RouterLink>
          <button
            v-if="isAdminOrganizationsPage && canManageOrganizations"
            class="button button--secondary"
            type="button"
            @click="handleEdit(organization.id)"
          >
            Изменить
          </button>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.page__header h1 {
  margin: 0;
}

.page__header p,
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
}

.list__item {
  display: flex;
  justify-content: space-between;
  gap: 18px;
  padding: 18px 20px;
  background: #ffffff;
  border: 1px solid #dbe4ee;
  border-radius: 16px;
}

.list__item small {
  display: block;
  margin-top: 8px;
  color: #475569;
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

@media (max-width: 720px) {
  .list__item {
    flex-direction: column;
  }
}
</style>
