<script setup lang="ts">
import { onMounted } from 'vue'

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

    <section class="panel">
      <div class="panel__header">
        <div>
          <h2>Типы организаций</h2>
        </div>
      </div>

      <div v-if="references.organizationTypes.value.length" class="reference-list">
        <article v-for="item in references.organizationTypes.value" :key="item.id" class="reference-card">
          <strong>{{ item.name }}</strong>
        </article>
      </div>
      <p v-else class="empty">Типы организаций пока не добавлены.</p>
    </section>

    <section class="panel">
      <div class="panel__header">
        <div>
          <h2>Должности</h2>
        </div>
      </div>

      <div v-if="references.positions.value.length" class="reference-list">
        <article v-for="item in references.positions.value" :key="item.id" class="reference-card">
          <strong>{{ item.name }}</strong>
          <small>{{ item.isPedagogical ? 'Педагогическая' : 'Непедагогическая' }}</small>
        </article>
      </div>
      <p v-else class="empty">Должности пока не добавлены.</p>
    </section>

    <section class="panel">
      <div class="panel__header">
        <div>
          <h2>Специальности</h2>
        </div>
      </div>

      <div v-if="references.specialties.value.length" class="reference-list">
        <article v-for="item in references.specialties.value" :key="item.id" class="reference-card">
          <strong>{{ item.name }}</strong>
        </article>
      </div>
      <p v-else class="empty">Специальности пока не добавлены.</p>
    </section>

    <section class="panel">
      <div class="panel__header">
        <div>
          <h2>Квалификационные категории</h2>
        </div>
      </div>

      <div v-if="references.qualificationCategories.value.length" class="reference-list">
        <article v-for="item in references.qualificationCategories.value" :key="item.id" class="reference-card">
          <strong>{{ item.name }}</strong>
        </article>
      </div>
      <p v-else class="empty">Квалификационные категории пока не добавлены.</p>
    </section>

    <section class="panel">
      <div class="panel__header">
        <div>
          <h2>Типы образования</h2>
        </div>
      </div>

      <div v-if="references.educationTypes.value.length" class="reference-list">
        <article v-for="item in references.educationTypes.value" :key="item.id" class="reference-card">
          <strong>{{ item.name }}</strong>
        </article>
      </div>
      <p v-else class="empty">Типы образования пока не добавлены.</p>
    </section>

    <section class="panel">
      <div class="panel__header">
        <div>
          <h2>Правила расчета рисков</h2>
        </div>
      </div>

      <div v-if="references.riskRules.value.length" class="reference-list">
        <article v-for="item in references.riskRules.value" :key="item.id" class="reference-card">
          <strong>{{ item.name }}</strong>
          <small>
            {{ getRiskMetricLabel(item.metricCode) }}
            {{ getRiskOperatorLabel(item.operator) }}
            {{ item.threshold }}
            · {{ getRiskSeverityLabel(item.severity) }}
            · {{ item.isActive ? 'Активно' : 'Выключено' }}
          </small>
        </article>
      </div>
      <p v-else class="empty">Правила риска пока не добавлены.</p>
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

.reference-list {
  display: grid;
  gap: 12px;
}

.reference-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 16px;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  background: #f8fafc;
}
</style>
