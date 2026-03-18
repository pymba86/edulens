<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'

import { referenceApi } from '@/api/references'
import { useEmployees } from '@/composables/useEmployees'

const router = useRouter()
const route = useRoute()
const employeesState = useEmployees()
const organizationId = computed(() => route.params.organizationId as string)

const positions = ref<Array<{ label: string; value: string }>>([])
const specialties = ref<Array<{ label: string; value: string }>>([])

const form = reactive({
  organizationId: organizationId.value,
  firstName: '',
  lastName: '',
  middleName: '',
  birthDate: '',
  employmentDate: new Date().toISOString().slice(0, 10),
  dismissalDate: '',
  positionId: '',
  specialtyId: '',
  rate: 1,
  workloadHours: 18,
  isPartTime: false,
})

const submitError = ref('')

onMounted(async () => {
  const [loadedPositions, loadedSpecialties] = await Promise.all([
    referenceApi.listPositions(),
    referenceApi.listSpecialties(),
  ])

  positions.value = loadedPositions
  specialties.value = loadedSpecialties

  form.positionId = loadedPositions[0]?.value ?? ''
  form.specialtyId = loadedSpecialties[0]?.value ?? ''
})

const handleSubmit = async () => {
  submitError.value = ''

  try {
    await employeesState.createEmployee({
      organizationId: form.organizationId,
      firstName: form.firstName,
      lastName: form.lastName,
      middleName: form.middleName || null,
      birthDate: form.birthDate || null,
      employmentDate: form.employmentDate,
      dismissalDate: form.dismissalDate || null,
      positionId: form.positionId,
      specialtyId: form.specialtyId || null,
      rate: Number(form.rate),
      workloadHours: Number(form.workloadHours),
      isPartTime: form.isPartTime,
    })

    await router.push(`/organizations/${organizationId.value}/employees`)
  } catch (error) {
    submitError.value = error instanceof Error ? error.message : 'Не удалось сохранить сотрудника'
  }
}
</script>

<template>
  <section class="page">
    <header class="page__header">
      <div>
        <h1>Новый сотрудник</h1>
        <p>Создание кадровой карточки организации</p>
      </div>
    </header>

    <form class="form-card" @submit.prevent="handleSubmit">
      <div class="grid">
        <label class="field">
          <span>Фамилия</span>
          <input v-model="form.lastName" required />
        </label>

        <label class="field">
          <span>Имя</span>
          <input v-model="form.firstName" required />
        </label>

        <label class="field">
          <span>Отчество</span>
          <input v-model="form.middleName" />
        </label>

        <label class="field">
          <span>Дата рождения</span>
          <input v-model="form.birthDate" type="date" />
        </label>

        <label class="field">
          <span>Дата приема</span>
          <input v-model="form.employmentDate" type="date" required />
        </label>

        <label class="field">
          <span>Должность</span>
          <select v-model="form.positionId" required>
            <option v-for="position in positions" :key="position.value" :value="position.value">
              {{ position.label }}
            </option>
          </select>
        </label>

        <label class="field">
          <span>Специальность</span>
          <select v-model="form.specialtyId">
            <option value="">Не указана</option>
            <option v-for="specialty in specialties" :key="specialty.value" :value="specialty.value">
              {{ specialty.label }}
            </option>
          </select>
        </label>

        <label class="field">
          <span>Ставка</span>
          <input v-model.number="form.rate" type="number" min="0" step="0.25" />
        </label>

        <label class="field">
          <span>Нагрузка</span>
          <input v-model.number="form.workloadHours" type="number" min="0" step="1" />
        </label>

        <label class="checkbox">
          <input v-model="form.isPartTime" type="checkbox" />
          <span>Совместительство</span>
        </label>
      </div>

      <p v-if="submitError" class="error">{{ submitError }}</p>

      <div class="actions">
        <button class="button" type="submit">Сохранить</button>
      </div>
    </form>
  </section>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.page__header p {
  margin: 6px 0 0;
  color: #64748b;
}

.form-card {
  padding: 24px;
  background: #ffffff;
  border: 1px solid #dbe4ee;
  border-radius: 18px;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field input,
.field select {
  padding: 12px 14px;
  border: 1px solid #cbd5e1;
  border-radius: 12px;
}

.checkbox {
  display: flex;
  align-items: center;
  gap: 10px;
  padding-top: 28px;
}

.actions {
  margin-top: 20px;
}

.button {
  padding: 12px 16px;
  border: 0;
  border-radius: 12px;
  background: #0f172a;
  color: #ffffff;
  cursor: pointer;
}

.error {
  margin-top: 16px;
  color: #b91c1c;
}
</style>

