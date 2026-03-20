<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'

import type {
  EducationTypeReferenceDto,
  OrganizationTypeReferenceDto,
  PositionReferenceDto,
  QualificationCategoryReferenceDto,
  RiskRuleOperator,
  RiskRuleReferenceDto,
  SpecialtyReferenceDto,
} from '@edulens/shared'

import ReferenceCard from '@/components/references/ReferenceCard.vue'
import ReferenceSection from '@/components/references/ReferenceSection.vue'
import { useAuth } from '@/composables/useAuth'
import { useReferences } from '@/composables/useReferences'
import { getRiskLevelLabel, getRiskOperatorLabel, riskLevelLabels, riskOperatorLabels } from '@/utils/labels'

const auth = useAuth()
const references = useReferences()
const canManageReferences = computed(() => auth.hasAllPermission('references_manage_all'))

const feedbackType = ref<'success' | 'error' | ''>('')
const feedbackMessage = ref('')

const riskMetricOptions = [
  { value: 'staffing_rate', label: 'Укомплектованность, %' },
  { value: 'vacancy_rate', label: 'Доля вакансий, %' },
  { value: 'young_teachers_rate', label: 'Молодые педагоги, %' },
  { value: 'senior_teachers_rate', label: 'Старшая возрастная группа, %' },
  { value: 'overdue_attestations', label: 'Просроченные аттестации' },
  { value: 'overdue_trainings', label: 'Просроченное повышение квалификации' },
  { value: 'total_employees', label: 'Всего сотрудников' },
  { value: 'pedagogical_employees', label: 'Педагогические сотрудники' },
] as const

const riskOperatorOptions: Array<{ value: RiskRuleOperator; label: string }> = [
  { value: '<', label: riskOperatorLabels['<'] },
  { value: '<=', label: riskOperatorLabels['<='] },
  { value: '>', label: riskOperatorLabels['>'] },
  { value: '>=', label: riskOperatorLabels['>='] },
  { value: '=', label: riskOperatorLabels['='] },
  { value: '!=', label: riskOperatorLabels['!='] },
]

const riskMetricLabels = Object.fromEntries(
  riskMetricOptions.map((item) => [item.value, item.label]),
) as Record<string, string>

const organizationTypeForm = reactive({
  id: '',
  name: '',
})

const positionForm = reactive({
  id: '',
  name: '',
  isPedagogical: false,
})

const specialtyForm = reactive({
  id: '',
  name: '',
})

const qualificationCategoryForm = reactive({
  id: '',
  name: '',
})

const educationTypeForm = reactive({
  id: '',
  name: '',
})

const riskRuleForm = reactive({
  id: '',
  name: '',
  description: '',
  metricCode: riskMetricOptions[0].value as string,
  operator: '>' as RiskRuleOperator,
  threshold: 0,
  severity: 'warning' as RiskRuleReferenceDto['severity'],
  isActive: true,
})

const setFeedback = (type: 'success' | 'error', message: string) => {
  feedbackType.value = type
  feedbackMessage.value = message
}

const clearFeedback = () => {
  feedbackType.value = ''
  feedbackMessage.value = ''
}

const getRiskMetricLabel = (metricCode: string) => riskMetricLabels[metricCode] ?? metricCode
const getRiskSeverityLabel = (severity: RiskRuleReferenceDto['severity']) =>
  getRiskLevelLabel(severity)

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
  organizationTypeForm.name = ''
}

const resetPositionForm = () => {
  positionForm.id = ''
  positionForm.name = ''
  positionForm.isPedagogical = false
}

const resetSpecialtyForm = () => {
  specialtyForm.id = ''
  specialtyForm.name = ''
}

const resetQualificationCategoryForm = () => {
  qualificationCategoryForm.id = ''
  qualificationCategoryForm.name = ''
}

const resetEducationTypeForm = () => {
  educationTypeForm.id = ''
  educationTypeForm.name = ''
}

const resetRiskRuleForm = () => {
  riskRuleForm.id = ''
  riskRuleForm.name = ''
  riskRuleForm.description = ''
  riskRuleForm.metricCode = riskMetricOptions[0].value
  riskRuleForm.operator = '>'
  riskRuleForm.threshold = 0
  riskRuleForm.severity = 'warning'
  riskRuleForm.isActive = true
}

const startOrganizationTypeEdit = (item: OrganizationTypeReferenceDto) => {
  organizationTypeForm.id = item.id
  organizationTypeForm.name = item.name
  clearFeedback()
}

const startPositionEdit = (item: PositionReferenceDto) => {
  positionForm.id = item.id
  positionForm.name = item.name
  positionForm.isPedagogical = item.isPedagogical
  clearFeedback()
}

const startSpecialtyEdit = (item: SpecialtyReferenceDto) => {
  specialtyForm.id = item.id
  specialtyForm.name = item.name
  clearFeedback()
}

const startQualificationCategoryEdit = (item: QualificationCategoryReferenceDto) => {
  qualificationCategoryForm.id = item.id
  qualificationCategoryForm.name = item.name
  clearFeedback()
}

const startEducationTypeEdit = (item: EducationTypeReferenceDto) => {
  educationTypeForm.id = item.id
  educationTypeForm.name = item.name
  clearFeedback()
}

const startRiskRuleEdit = (item: RiskRuleReferenceDto) => {
  riskRuleForm.id = item.id
  riskRuleForm.name = item.name
  riskRuleForm.description = item.description ?? ''
  riskRuleForm.metricCode = item.metricCode
  riskRuleForm.operator = item.operator
  riskRuleForm.threshold = item.threshold
  riskRuleForm.severity = item.severity
  riskRuleForm.isActive = item.isActive
  clearFeedback()
}

const handleOrganizationTypeSubmit = async () => {
  const isEditMode = Boolean(organizationTypeForm.id)

  await runAction(async () => {
    if (organizationTypeForm.id) {
      await references.updateOrganizationType(organizationTypeForm.id, {
        name: organizationTypeForm.name,
      })
    } else {
      await references.createOrganizationType({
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
        name: positionForm.name,
        isPedagogical: positionForm.isPedagogical,
      })
    } else {
      await references.createPosition({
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
        name: specialtyForm.name,
      })
    } else {
      await references.createSpecialty({
        name: specialtyForm.name,
      })
    }

    resetSpecialtyForm()
  }, isEditMode ? 'Специальность обновлена' : 'Специальность добавлена')
}

const handleQualificationCategorySubmit = async () => {
  const isEditMode = Boolean(qualificationCategoryForm.id)

  await runAction(async () => {
    if (qualificationCategoryForm.id) {
      await references.updateQualificationCategory(qualificationCategoryForm.id, {
        name: qualificationCategoryForm.name,
      })
    } else {
      await references.createQualificationCategory({
        name: qualificationCategoryForm.name,
      })
    }

    resetQualificationCategoryForm()
  }, isEditMode ? 'Квалификационная категория обновлена' : 'Квалификационная категория добавлена')
}

const handleEducationTypeSubmit = async () => {
  const isEditMode = Boolean(educationTypeForm.id)

  await runAction(async () => {
    if (educationTypeForm.id) {
      await references.updateEducationType(educationTypeForm.id, {
        name: educationTypeForm.name,
      })
    } else {
      await references.createEducationType({
        name: educationTypeForm.name,
      })
    }

    resetEducationTypeForm()
  }, isEditMode ? 'Тип образования обновлен' : 'Тип образования добавлен')
}

const handleRiskRuleSubmit = async () => {
  const isEditMode = Boolean(riskRuleForm.id)

  await runAction(async () => {
    if (riskRuleForm.id) {
      await references.updateRiskRule(riskRuleForm.id, {
        name: riskRuleForm.name,
        description: riskRuleForm.description || null,
        metricCode: riskRuleForm.metricCode,
        operator: riskRuleForm.operator,
        threshold: Number(riskRuleForm.threshold),
        severity: riskRuleForm.severity,
        isActive: riskRuleForm.isActive,
      })
    } else {
      await references.createRiskRule({
        name: riskRuleForm.name,
        description: riskRuleForm.description || null,
        metricCode: riskRuleForm.metricCode,
        operator: riskRuleForm.operator,
        threshold: Number(riskRuleForm.threshold),
        severity: riskRuleForm.severity,
        isActive: riskRuleForm.isActive,
      })
    }

    resetRiskRuleForm()
  }, isEditMode ? 'Правило риска обновлено' : 'Правило риска добавлено')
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

const handleDeleteQualificationCategory = async (item: QualificationCategoryReferenceDto) => {
  if (!window.confirm(`Удалить категорию "${item.name}"?`)) {
    return
  }

  await runAction(async () => {
    await references.deleteQualificationCategory(item.id)

    if (qualificationCategoryForm.id === item.id) {
      resetQualificationCategoryForm()
    }
  }, 'Квалификационная категория удалена')
}

const handleDeleteEducationType = async (item: EducationTypeReferenceDto) => {
  if (!window.confirm(`Удалить тип образования "${item.name}"?`)) {
    return
  }

  await runAction(async () => {
    await references.deleteEducationType(item.id)

    if (educationTypeForm.id === item.id) {
      resetEducationTypeForm()
    }
  }, 'Тип образования удален')
}

const handleDeleteRiskRule = async (item: RiskRuleReferenceDto) => {
  if (!window.confirm(`Удалить правило риска "${item.name}"?`)) {
    return
  }

  await runAction(async () => {
    await references.deleteRiskRule(item.id)

    if (riskRuleForm.id === item.id) {
      resetRiskRuleForm()
    }
  }, 'Правило риска удалено')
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
        <p>Управление классификаторами, кадровыми значениями и правилами риска</p>
      </div>
    </header>

    <div v-if="feedbackMessage" :class="['feedback', `feedback--${feedbackType}`]">
      {{ feedbackMessage }}
    </div>

    <p v-if="!canManageReferences" class="hint">
      Доступен только просмотр справочников.
    </p>

    <ReferenceSection
      title="Типы организаций"
      description="Используются в карточках образовательных организаций"
      empty-text="Типы организаций пока не добавлены."
      :has-items="Boolean(references.organizationTypes.value.length)"
    >
      <template #form>
        <form v-if="canManageReferences" class="form-grid" @submit.prevent="handleOrganizationTypeSubmit">
          <label class="field">
            <span>Наименование</span>
            <input v-model="organizationTypeForm.name" required placeholder="Школа" />
          </label>
          <div class="actions">
            <button class="button" type="submit">{{ organizationTypeForm.id ? 'Сохранить' : 'Добавить' }}</button>
            <button v-if="organizationTypeForm.id" class="button button--secondary" type="button" @click="resetOrganizationTypeForm">
              Отмена
            </button>
          </div>
        </form>
      </template>

      <ReferenceCard v-for="item in references.organizationTypes.value" :key="item.id">
        <strong>{{ item.name }}</strong>
        <template v-if="canManageReferences" #actions>
          <button class="button button--secondary" type="button" @click="startOrganizationTypeEdit(item)">Изменить</button>
          <button class="button button--danger" type="button" @click="handleDeleteOrganizationType(item)">Удалить</button>
        </template>
      </ReferenceCard>
    </ReferenceSection>

    <ReferenceSection
      title="Должности"
      description="Используются в карточках сотрудников и штатных единицах"
      empty-text="Должности пока не добавлены."
      :has-items="Boolean(references.positions.value.length)"
    >
      <template #form>
        <form v-if="canManageReferences" class="form-grid" @submit.prevent="handlePositionSubmit">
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
            <button class="button" type="submit">{{ positionForm.id ? 'Сохранить' : 'Добавить' }}</button>
            <button v-if="positionForm.id" class="button button--secondary" type="button" @click="resetPositionForm">
              Отмена
            </button>
          </div>
        </form>
      </template>

      <ReferenceCard v-for="item in references.positions.value" :key="item.id">
        <strong>{{ item.name }}</strong>
        <small>{{ item.isPedagogical ? 'Педагогическая' : 'Непедагогическая' }}</small>
        <template v-if="canManageReferences" #actions>
          <button class="button button--secondary" type="button" @click="startPositionEdit(item)">Изменить</button>
          <button class="button button--danger" type="button" @click="handleDeletePosition(item)">Удалить</button>
        </template>
      </ReferenceCard>
    </ReferenceSection>

    <ReferenceSection
      title="Специальности"
      description="Используются в кадровых карточках сотрудников"
      empty-text="Специальности пока не добавлены."
      :has-items="Boolean(references.specialties.value.length)"
    >
      <template #form>
        <form v-if="canManageReferences" class="form-grid" @submit.prevent="handleSpecialtySubmit">
          <label class="field">
            <span>Наименование</span>
            <input v-model="specialtyForm.name" required placeholder="Математика" />
          </label>
          <div class="actions">
            <button class="button" type="submit">{{ specialtyForm.id ? 'Сохранить' : 'Добавить' }}</button>
            <button v-if="specialtyForm.id" class="button button--secondary" type="button" @click="resetSpecialtyForm">
              Отмена
            </button>
          </div>
        </form>
      </template>

      <ReferenceCard v-for="item in references.specialties.value" :key="item.id">
        <strong>{{ item.name }}</strong>
        <template v-if="canManageReferences" #actions>
          <button class="button button--secondary" type="button" @click="startSpecialtyEdit(item)">Изменить</button>
          <button class="button button--danger" type="button" @click="handleDeleteSpecialty(item)">Удалить</button>
        </template>
      </ReferenceCard>
    </ReferenceSection>

    <ReferenceSection
      title="Квалификационные категории"
      description="Используются в аттестациях сотрудников"
      empty-text="Квалификационные категории пока не добавлены."
      :has-items="Boolean(references.qualificationCategories.value.length)"
    >
      <template #form>
        <form v-if="canManageReferences" class="form-grid" @submit.prevent="handleQualificationCategorySubmit">
          <label class="field">
            <span>Наименование</span>
            <input v-model="qualificationCategoryForm.name" required placeholder="Высшая категория" />
          </label>
          <div class="actions">
            <button class="button" type="submit">{{ qualificationCategoryForm.id ? 'Сохранить' : 'Добавить' }}</button>
            <button
              v-if="qualificationCategoryForm.id"
              class="button button--secondary"
              type="button"
              @click="resetQualificationCategoryForm"
            >
              Отмена
            </button>
          </div>
        </form>
      </template>

      <ReferenceCard v-for="item in references.qualificationCategories.value" :key="item.id">
        <strong>{{ item.name }}</strong>
        <template v-if="canManageReferences" #actions>
          <button class="button button--secondary" type="button" @click="startQualificationCategoryEdit(item)">Изменить</button>
          <button class="button button--danger" type="button" @click="handleDeleteQualificationCategory(item)">Удалить</button>
        </template>
      </ReferenceCard>
    </ReferenceSection>

    <ReferenceSection
      title="Типы образования"
      description="Используются в сведениях об образовании сотрудников"
      empty-text="Типы образования пока не добавлены."
      :has-items="Boolean(references.educationTypes.value.length)"
    >
      <template #form>
        <form v-if="canManageReferences" class="form-grid" @submit.prevent="handleEducationTypeSubmit">
          <label class="field">
            <span>Наименование</span>
            <input v-model="educationTypeForm.name" required placeholder="Высшее образование" />
          </label>
          <div class="actions">
            <button class="button" type="submit">{{ educationTypeForm.id ? 'Сохранить' : 'Добавить' }}</button>
            <button v-if="educationTypeForm.id" class="button button--secondary" type="button" @click="resetEducationTypeForm">
              Отмена
            </button>
          </div>
        </form>
      </template>

      <ReferenceCard v-for="item in references.educationTypes.value" :key="item.id">
        <strong>{{ item.name }}</strong>
        <template v-if="canManageReferences" #actions>
          <button class="button button--secondary" type="button" @click="startEducationTypeEdit(item)">Изменить</button>
          <button class="button button--danger" type="button" @click="handleDeleteEducationType(item)">Удалить</button>
        </template>
      </ReferenceCard>
    </ReferenceSection>

    <ReferenceSection
      title="Правила расчета рисков"
      description="Определяют, какие показатели и пороги формируют предупреждения на дашборде"
      empty-text="Правила риска пока не добавлены."
      :has-items="Boolean(references.riskRules.value.length)"
    >
      <template #form>
        <form v-if="canManageReferences" class="form-grid form-grid--risk" @submit.prevent="handleRiskRuleSubmit">
          <label class="field">
            <span>Наименование</span>
            <input v-model="riskRuleForm.name" required placeholder="Низкая укомплектованность" />
          </label>
          <label class="field">
            <span>Метрика</span>
            <select v-model="riskRuleForm.metricCode">
              <option v-for="item in riskMetricOptions" :key="item.value" :value="item.value">
                {{ item.label }}
              </option>
            </select>
          </label>
          <label class="field">
            <span>Оператор</span>
            <select v-model="riskRuleForm.operator">
              <option v-for="item in riskOperatorOptions" :key="item.value" :value="item.value">
                {{ item.label }}
              </option>
            </select>
          </label>
          <label class="field">
            <span>Порог</span>
            <input v-model.number="riskRuleForm.threshold" type="number" step="0.01" required />
          </label>
          <label class="field">
            <span>Уровень</span>
            <select v-model="riskRuleForm.severity">
              <option value="warning">{{ riskLevelLabels.warning }}</option>
              <option value="critical">{{ riskLevelLabels.critical }}</option>
            </select>
          </label>
          <label class="field field--wide">
            <span>Описание</span>
            <textarea v-model="riskRuleForm.description" rows="3" placeholder="Пояснение для пользователя" />
          </label>
          <label class="checkbox">
            <div class="checkbox__control">
              <input v-model="riskRuleForm.isActive" type="checkbox" />
              <span>Правило активно</span>
            </div>
          </label>
          <div class="actions">
            <button class="button" type="submit">{{ riskRuleForm.id ? 'Сохранить' : 'Добавить' }}</button>
            <button v-if="riskRuleForm.id" class="button button--secondary" type="button" @click="resetRiskRuleForm">
              Отмена
            </button>
          </div>
        </form>
      </template>

      <ReferenceCard v-for="item in references.riskRules.value" :key="item.id">
        <strong>{{ item.name }}</strong>
        <small>
          {{ getRiskMetricLabel(item.metricCode) }} {{ getRiskOperatorLabel(item.operator) }} {{ item.threshold }}
          · {{ getRiskSeverityLabel(item.severity) }}
          · {{ item.isActive ? 'Активно' : 'Выключено' }}
        </small>
        <template v-if="canManageReferences" #actions>
          <button class="button button--secondary" type="button" @click="startRiskRuleEdit(item)">Изменить</button>
          <button class="button button--danger" type="button" @click="handleDeleteRiskRule(item)">Удалить</button>
        </template>
      </ReferenceCard>
    </ReferenceSection>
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

.hint {
  margin: 0;
  color: #64748b;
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
  margin-bottom: 20px;
}

.form-grid--risk {
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
}

.field,
.checkbox {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field input,
.field select,
.field textarea {
  padding: 12px 14px;
  border: 1px solid #cbd5e1;
  border-radius: 12px;
}

.field textarea {
  resize: vertical;
}

.field--wide {
  grid-column: 1 / -1;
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
</style>
