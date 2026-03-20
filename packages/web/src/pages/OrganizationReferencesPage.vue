<script setup lang="ts">
import { onMounted } from 'vue'

import ReferenceCard from '@/components/references/ReferenceCard.vue'
import ReferenceSection from '@/components/references/ReferenceSection.vue'
import { riskLevelLabels, riskOperatorLabels } from '@/utils/labels'
import { useOrganizationReferences } from '@/composables/useOrganizationReferences'

const references = useOrganizationReferences()

const riskMetricLabels: Record<string, string> = {
  staffing_rate: 'Укомплектованность, %',
  vacancy_rate: 'Доля вакансий, %',
  young_teachers_rate: 'Молодые педагоги, %',
  senior_teachers_rate: 'Старшая возрастная группа, %',
  overdue_attestations: 'Просроченные аттестации',
  overdue_trainings: 'Просроченное повышение квалификации',
  total_employees: 'Всего сотрудников',
  pedagogical_employees: 'Педагогические сотрудники',
}

const getRiskMetricLabel = (metricCode: string) => riskMetricLabels[metricCode] ?? metricCode
const getRiskOperatorLabel = (operator: string) => riskOperatorLabels[operator as keyof typeof riskOperatorLabels] ?? operator
const getRiskSeverityLabel = (severity: keyof typeof riskLevelLabels) => riskLevelLabels[severity] ?? severity

onMounted(async () => {
  await references.loadAll()
})
</script>

<template>
  <section class="page">
    <header class="page__header">
      <div>
        <h1>Справочники организации</h1>
        <p>Список значений, которые используются в кадровых формах и мониторинге</p>
      </div>
    </header>

    <ReferenceSection
      title="Типы организаций"
      empty-text="Типы организаций пока не добавлены."
      :has-items="Boolean(references.organizationTypes.value.length)"
      list-variant="stacked"
    >
      <ReferenceCard v-for="item in references.organizationTypes.value" :key="item.id" variant="stacked">
        <strong>{{ item.name }}</strong>
      </ReferenceCard>
    </ReferenceSection>

    <ReferenceSection
      title="Должности"
      empty-text="Должности пока не добавлены."
      :has-items="Boolean(references.positions.value.length)"
      list-variant="stacked"
    >
      <ReferenceCard v-for="item in references.positions.value" :key="item.id" variant="stacked">
        <strong>{{ item.name }}</strong>
        <small>{{ item.isPedagogical ? 'Педагогическая' : 'Непедагогическая' }}</small>
      </ReferenceCard>
    </ReferenceSection>

    <ReferenceSection
      title="Специальности"
      empty-text="Специальности пока не добавлены."
      :has-items="Boolean(references.specialties.value.length)"
      list-variant="stacked"
    >
      <ReferenceCard v-for="item in references.specialties.value" :key="item.id" variant="stacked">
        <strong>{{ item.name }}</strong>
      </ReferenceCard>
    </ReferenceSection>

    <ReferenceSection
      title="Квалификационные категории"
      empty-text="Квалификационные категории пока не добавлены."
      :has-items="Boolean(references.qualificationCategories.value.length)"
      list-variant="stacked"
    >
      <ReferenceCard v-for="item in references.qualificationCategories.value" :key="item.id" variant="stacked">
        <strong>{{ item.name }}</strong>
      </ReferenceCard>
    </ReferenceSection>

    <ReferenceSection
      title="Типы образования"
      empty-text="Типы образования пока не добавлены."
      :has-items="Boolean(references.educationTypes.value.length)"
      list-variant="stacked"
    >
      <ReferenceCard v-for="item in references.educationTypes.value" :key="item.id" variant="stacked">
        <strong>{{ item.name }}</strong>
      </ReferenceCard>
    </ReferenceSection>

    <ReferenceSection
      title="Правила расчета рисков"
      empty-text="Правила риска пока не добавлены."
      :has-items="Boolean(references.riskRules.value.length)"
      list-variant="stacked"
    >
      <ReferenceCard v-for="item in references.riskRules.value" :key="item.id" variant="stacked">
        <strong>{{ item.name }}</strong>
        <small>
          {{ getRiskMetricLabel(item.metricCode) }}
          {{ getRiskOperatorLabel(item.operator) }}
          {{ item.threshold }}
          · {{ getRiskSeverityLabel(item.severity) }}
          · {{ item.isActive ? 'Активно' : 'Выключено' }}
        </small>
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
</style>
