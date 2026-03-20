<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'

import DataTable from '@/components/DataTable.vue'
import FilterBar from '@/components/FilterBar.vue'
import RiskBadge from '@/components/RiskBadge.vue'
import { useMonitoring } from '@/composables/useMonitoring'
import { useReportingPeriods } from '@/composables/useReportingPeriods'

const monitoring = useMonitoring('organization')
const reportingPeriods = useReportingPeriods('organization')
const selectedPeriodId = ref('')

const loadData = async () => {
  await Promise.all([
    monitoring.loadSummary(selectedPeriodId.value || undefined),
    monitoring.loadRisks(selectedPeriodId.value || undefined),
    monitoring.loadDynamics(),
  ])
}

onMounted(async () => {
  await reportingPeriods.loadPeriods()
  selectedPeriodId.value = reportingPeriods.periods.value[0]?.id ?? ''
  await loadData()
})

watch(selectedPeriodId, async () => {
  await loadData()
})

const columns = [
  { key: 'organizationName', label: 'Организация' },
  { key: 'totalEmployees', label: 'Сотрудники' },
  { key: 'pedagogicalEmployees', label: 'Педагоги' },
  { key: 'staffingRate', label: 'Укомплектованность, %' },
  { key: 'vacancyRate', label: 'Вакансии, %' },
  { key: 'youngTeachersRate', label: 'Молодые педагоги, %' },
  { key: 'seniorTeachersRate', label: 'Старшая группа, %' },
]
</script>

<template>
  <section class="page">
    <header class="page__header">
      <div>
        <h1>Мониторинг</h1>
        <p>Сводные кадровые показатели, риски и динамика</p>
      </div>
    </header>

    <FilterBar>
      <label class="filter">
        <span>Период</span>
        <select v-model="selectedPeriodId">
          <option value="">Все периоды</option>
          <option v-for="period in reportingPeriods.periods.value" :key="period.id" :value="period.id">
            {{ period.name }}
          </option>
        </select>
      </label>
    </FilterBar>

    <DataTable :columns="columns" :rows="monitoring.summaryRows.value" empty-text="Показатели не найдены" />

    <section class="grid">
      <article class="panel">
        <h2>Риски</h2>
        <div v-if="monitoring.risks.value.length" class="risks">
          <div v-for="risk in monitoring.risks.value" :key="`${risk.organizationId}-${risk.code}`" class="risk-row">
            <div>
              <strong>{{ risk.organizationName }}</strong>
              <p>{{ risk.title }}</p>
            </div>
            <RiskBadge :level="risk.level" />
          </div>
        </div>
        <p v-else>Риски отсутствуют.</p>
      </article>

      <article class="panel">
        <h2>Динамика</h2>
        <ul class="dynamics">
          <li v-for="point in monitoring.dynamics.value" :key="point.periodLabel">
            <strong>{{ point.periodLabel }}</strong>
            <span>Укомплектованность: {{ point.staffingRate.toFixed(2) }}%</span>
            <span>Вакансии: {{ point.vacancyRate.toFixed(2) }}%</span>
          </li>
        </ul>
      </article>
    </section>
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

.filter {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.filter select {
  min-width: 220px;
  padding: 10px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 12px;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 16px;
}

.panel {
  padding: 20px;
  background: #ffffff;
  border: 1px solid #dbe4ee;
  border-radius: 18px;
}

.risks,
.dynamics {
  display: grid;
  gap: 12px;
}

.risk-row {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 0;
  border-bottom: 1px solid #e2e8f0;
}

.risk-row p {
  margin: 6px 0 0;
  color: #64748b;
}

.dynamics {
  list-style: none;
  padding: 0;
  margin: 0;
}

.dynamics li {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 12px 0;
  border-bottom: 1px solid #e2e8f0;
}
</style>
