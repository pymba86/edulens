<script setup lang="ts">
import { onMounted } from 'vue'

import MetricCard from '@/components/MetricCard.vue'
import RiskBadge from '@/components/RiskBadge.vue'
import { useMonitoring } from '@/composables/useMonitoring'

const monitoring = useMonitoring('admin')

onMounted(async () => {
  await Promise.all([
    monitoring.loadDashboard(),
    monitoring.loadRisks(),
  ])
})
</script>

<template>
  <section class="page">
    <header class="page__header">
      <div>
        <h1>Дашборд района</h1>
        <p>Оперативная сводка по кадровой ситуации</p>
      </div>
    </header>

    <section class="metrics-grid" v-if="monitoring.dashboard.value">
      <MetricCard
        label="Организаций"
        :value="monitoring.dashboard.value.organizationsCount"
      />
      <MetricCard
        label="Сотрудников"
        :value="monitoring.dashboard.value.employeesCount"
      />
      <MetricCard
        label="Рисков"
        :value="monitoring.dashboard.value.risksCount"
      />
      <MetricCard
        v-for="metric in monitoring.dashboard.value.metrics"
        :key="metric.code"
        :label="metric.label"
        :value="metric.value"
        :unit="metric.unit"
      />
    </section>

    <section class="panel">
      <h2>Кадровые риски</h2>
      <div v-if="monitoring.risks.value.length" class="risk-list">
        <article v-for="risk in monitoring.risks.value" :key="`${risk.organizationId}-${risk.code}`" class="risk-card">
          <div class="risk-card__top">
            <strong>{{ risk.organizationName }}</strong>
            <RiskBadge :level="risk.level" />
          </div>
          <p>{{ risk.title }}</p>
          <small>{{ risk.message }}. Значение: {{ risk.metricValue }}</small>
        </article>
      </div>
      <p v-else>Риски не выявлены.</p>
    </section>
  </section>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.page__header h1 {
  margin: 0;
}

.page__header p {
  margin: 6px 0 0;
  color: #64748b;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
}

.panel {
  padding: 20px;
  background: #ffffff;
  border: 1px solid #dbe4ee;
  border-radius: 18px;
}

.risk-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 14px;
}

.risk-card {
  padding: 16px;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  background: #f8fafc;
}

.risk-card__top {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}
</style>
