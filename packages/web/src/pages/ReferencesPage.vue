<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'

import type {
  OrganizationTypeReferenceDto,
  PositionReferenceDto,
  SpecialtyReferenceDto,
} from '@edulens/shared'

import { useReferences } from '@/composables/useReferences'

const references = useReferences()

const feedbackType = ref<'success' | 'error' | ''>('')
const feedbackMessage = ref('')

const organizationTypeForm = reactive({
  id: '',
  code: '',
  name: '',
})

const positionForm = reactive({
  id: '',
  code: '',
  name: '',
  isPedagogical: false,
})

const specialtyForm = reactive({
  id: '',
  code: '',
  name: '',
})

const setFeedback = (type: 'success' | 'error', message: string) => {
  feedbackType.value = type
  feedbackMessage.value = message
}

const clearFeedback = () => {
  feedbackType.value = ''
  feedbackMessage.value = ''
}

const runAction = async (action: () => Promise<void>, successMessage: string) => {
  clearFeedback()

  try {
    await action()
    setFeedback('success', successMessage)
  } catch (error) {
    setFeedback('error', error instanceof Error ? error.message : 'Не удалось выполнить операцию')
  }
}

const resetOrganizationTypeForm = () => {
  organizationTypeForm.id = ''
  organizationTypeForm.code = ''
  organizationTypeForm.name = ''
}

const resetPositionForm = () => {
  positionForm.id = ''
  positionForm.code = ''
  positionForm.name = ''
  positionForm.isPedagogical = false
}

const resetSpecialtyForm = () => {
  specialtyForm.id = ''
  specialtyForm.code = ''
  specialtyForm.name = ''
}

const startOrganizationTypeEdit = (item: OrganizationTypeReferenceDto) => {
  organizationTypeForm.id = item.id
  organizationTypeForm.code = item.code
  organizationTypeForm.name = item.name
  clearFeedback()
}

const startPositionEdit = (item: PositionReferenceDto) => {
  positionForm.id = item.id
  positionForm.code = item.code
  positionForm.name = item.name
  positionForm.isPedagogical = item.isPedagogical
  clearFeedback()
}

const startSpecialtyEdit = (item: SpecialtyReferenceDto) => {
  specialtyForm.id = item.id
  specialtyForm.code = item.code
  specialtyForm.name = item.name
  clearFeedback()
}

const handleOrganizationTypeSubmit = async () => {
  const isEditMode = Boolean(organizationTypeForm.id)

  await runAction(async () => {
    if (organizationTypeForm.id) {
      await references.updateOrganizationType(organizationTypeForm.id, {
        code: organizationTypeForm.code,
        name: organizationTypeForm.name,
      })
    } else {
      await references.createOrganizationType({
        code: organizationTypeForm.code,
        name: organizationTypeForm.name,
      })
    }

    resetOrganizationTypeForm()
  }, isEditMode ? 'Тип организации обновлен' : 'Тип организации добавлен')
}

const handlePositionSubmit = async () => {
  const isEditMode = Boolean(positionForm.id)

  await runAction(async () => {
    if (positionForm.id) {
      await references.updatePosition(positionForm.id, {
        code: positionForm.code,
        name: positionForm.name,
        isPedagogical: positionForm.isPedagogical,
      })
    } else {
      await references.createPosition({
        code: positionForm.code,
        name: positionForm.name,
        isPedagogical: positionForm.isPedagogical,
      })
    }

    resetPositionForm()
  }, isEditMode ? 'Должность обновлена' : 'Должность добавлена')
}

const handleSpecialtySubmit = async () => {
  const isEditMode = Boolean(specialtyForm.id)

  await runAction(async () => {
    if (specialtyForm.id) {
      await references.updateSpecialty(specialtyForm.id, {
        code: specialtyForm.code,
        name: specialtyForm.name,
      })
    } else {
      await references.createSpecialty({
        code: specialtyForm.code,
        name: specialtyForm.name,
      })
    }

    resetSpecialtyForm()
  }, isEditMode ? 'Специальность обновлена' : 'Специальность добавлена')
}

const handleDeleteOrganizationType = async (item: OrganizationTypeReferenceDto) => {
  if (!window.confirm(`Удалить тип организации "${item.name}"?`)) {
    return
  }

  await runAction(async () => {
    await references.deleteOrganizationType(item.id)

    if (organizationTypeForm.id === item.id) {
      resetOrganizationTypeForm()
    }
  }, 'Тип организации удален')
}

const handleDeletePosition = async (item: PositionReferenceDto) => {
  if (!window.confirm(`Удалить должность "${item.name}"?`)) {
    return
  }

  await runAction(async () => {
    await references.deletePosition(item.id)

    if (positionForm.id === item.id) {
      resetPositionForm()
    }
  }, 'Должность удалена')
}

const handleDeleteSpecialty = async (item: SpecialtyReferenceDto) => {
  if (!window.confirm(`Удалить специальность "${item.name}"?`)) {
    return
  }

  await runAction(async () => {
    await references.deleteSpecialty(item.id)

    if (specialtyForm.id === item.id) {
      resetSpecialtyForm()
    }
  }, 'Специальность удалена')
}

onMounted(async () => {
  try {
    await references.loadAll()
  } catch (error) {
    setFeedback('error', error instanceof Error ? error.message : 'Не удалось загрузить справочники')
  }
})
</script>

<template>
  <section class="page">
    <header class="page__header">
      <div>
        <h1>Справочники</h1>
        <p>Управление типами организаций, должностями и специальностями</p>
      </div>
    </header>

    <div v-if="feedbackMessage" :class="['feedback', `feedback--${feedbackType}`]">
      {{ feedbackMessage }}
    </div>

    <section class="panel">
      <div class="panel__header">
        <div>
          <h2>Типы организаций</h2>
          <p>Используются в карточках образовательных организаций</p>
        </div>
      </div>

      <form class="form-grid" @submit.prevent="handleOrganizationTypeSubmit">
        <label class="field">
          <span>Код</span>
          <input v-model="organizationTypeForm.code" required placeholder="school" />
        </label>
        <label class="field">
          <span>Наименование</span>
          <input v-model="organizationTypeForm.name" required placeholder="Школа" />
        </label>
        <div class="actions">
          <button class="button" type="submit">
            {{ organizationTypeForm.id ? 'Сохранить' : 'Добавить' }}
          </button>
          <button
            v-if="organizationTypeForm.id"
            class="button button--secondary"
            type="button"
            @click="resetOrganizationTypeForm"
          >
            Отмена
          </button>
        </div>
      </form>

      <div v-if="references.organizationTypes.value.length" class="reference-list">
        <article
          v-for="item in references.organizationTypes.value"
          :key="item.id"
          class="reference-card"
        >
          <div>
            <strong>{{ item.name }}</strong>
            <p>Код: {{ item.code }}</p>
          </div>
          <div class="reference-actions">
            <button class="button button--secondary" type="button" @click="startOrganizationTypeEdit(item)">
              Изменить
            </button>
            <button class="button button--danger" type="button" @click="handleDeleteOrganizationType(item)">
              Удалить
            </button>
          </div>
        </article>
      </div>
      <p v-else class="empty">Типы организаций пока не добавлены.</p>
    </section>

    <section class="panel">
      <div class="panel__header">
        <div>
          <h2>Должности</h2>
          <p>Используются в карточках сотрудников и штатных единицах</p>
        </div>
      </div>

      <form class="form-grid" @submit.prevent="handlePositionSubmit">
        <label class="field">
          <span>Код</span>
          <input v-model="positionForm.code" required placeholder="teacher" />
        </label>
        <label class="field">
          <span>Наименование</span>
          <input v-model="positionForm.name" required placeholder="Учитель" />
        </label>
        <label class="checkbox">
          <div class="checkbox__control">
            <input v-model="positionForm.isPedagogical" type="checkbox" />
            <span>Педагогическая должность</span>
          </div>
        </label>
        <div class="actions">
          <button class="button" type="submit">
            {{ positionForm.id ? 'Сохранить' : 'Добавить' }}
          </button>
          <button
            v-if="positionForm.id"
            class="button button--secondary"
            type="button"
            @click="resetPositionForm"
          >
            Отмена
          </button>
        </div>
      </form>

      <div v-if="references.positions.value.length" class="reference-list">
        <article
          v-for="item in references.positions.value"
          :key="item.id"
          class="reference-card"
        >
          <div>
            <strong>{{ item.name }}</strong>
            <p>Код: {{ item.code }}</p>
            <small>{{ item.isPedagogical ? 'Педагогическая' : 'Непедагогическая' }}</small>
          </div>
          <div class="reference-actions">
            <button class="button button--secondary" type="button" @click="startPositionEdit(item)">
              Изменить
            </button>
            <button class="button button--danger" type="button" @click="handleDeletePosition(item)">
              Удалить
            </button>
          </div>
        </article>
      </div>
      <p v-else class="empty">Должности пока не добавлены.</p>
    </section>

    <section class="panel">
      <div class="panel__header">
        <div>
          <h2>Специальности</h2>
          <p>Используются в кадровых карточках сотрудников</p>
        </div>
      </div>

      <form class="form-grid" @submit.prevent="handleSpecialtySubmit">
        <label class="field">
          <span>Код</span>
          <input v-model="specialtyForm.code" required placeholder="math" />
        </label>
        <label class="field">
          <span>Наименование</span>
          <input v-model="specialtyForm.name" required placeholder="Математика" />
        </label>
        <div class="actions">
          <button class="button" type="submit">
            {{ specialtyForm.id ? 'Сохранить' : 'Добавить' }}
          </button>
          <button
            v-if="specialtyForm.id"
            class="button button--secondary"
            type="button"
            @click="resetSpecialtyForm"
          >
            Отмена
          </button>
        </div>
      </form>

      <div v-if="references.specialties.value.length" class="reference-list">
        <article
          v-for="item in references.specialties.value"
          :key="item.id"
          class="reference-card"
        >
          <div>
            <strong>{{ item.name }}</strong>
            <p>Код: {{ item.code }}</p>
          </div>
          <div class="reference-actions">
            <button class="button button--secondary" type="button" @click="startSpecialtyEdit(item)">
              Изменить
            </button>
            <button class="button button--danger" type="button" @click="handleDeleteSpecialty(item)">
              Удалить
            </button>
          </div>
        </article>
      </div>
      <p v-else class="empty">Специальности пока не добавлены.</p>
    </section>
  </section>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.page__header p,
.panel__header p,
.reference-card p,
.empty {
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
  align-items: center;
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

.form-grid,
.reference-list {
  display: grid;
  gap: 16px;
}

.form-grid {
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  margin-bottom: 20px;
}

.field,
.checkbox {
  display: flex;
  flex-direction: column;
  gap: 8px;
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

.checkbox input {
  width: 18px;
  height: 18px;
}

.field input {
  padding: 12px 14px;
  border: 1px solid #cbd5e1;
  border-radius: 12px;
}

.reference-list {
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
}

.reference-card {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 16px;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  background: #f8fafc;
}

.reference-card small {
  display: block;
  margin-top: 6px;
  color: #475569;
}

.reference-actions,
.actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  align-items: center;
}

.button {
  padding: 10px 14px;
  border: 0;
  border-radius: 12px;
  background: #0f172a;
  color: #ffffff;
  cursor: pointer;
}

.button--secondary {
  background: #475569;
}

.button--danger {
  background: #b91c1c;
}

@media (max-width: 720px) {
  .reference-card {
    flex-direction: column;
  }
}
</style>
