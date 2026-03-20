<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

import DataTable from '@/components/DataTable.vue'
import { useAuth } from '@/composables/useAuth'
import { useReportingPeriods } from '@/composables/useReportingPeriods'
import { useReports } from '@/composables/useReports'
import { formatDateTime } from '@/utils/dates'

const auth = useAuth()
const route = useRoute()
const isAdminReportsPage = computed(() => route.name === 'admin-reports')
const reports = useReports(isAdminReportsPage.value ? 'admin' : 'organization')
const reportingPeriods = useReportingPeriods(isAdminReportsPage.value ? 'admin' : 'organization')
const selectedPeriodId = ref('')
const activeOrganizationId = computed(() => auth.currentUser.value?.activeOrganizationId ?? '')
const canReadReports = computed(() =>
  isAdminReportsPage.value
    ? auth.hasAllPermission('reports_read_all')
    : Boolean(
      activeOrganizationId.value
      && auth.hasCurrentOrganizationAccess(activeOrganizationId.value, ['reports_read_current']),
    ))
const canExportReports = computed(() =>
  isAdminReportsPage.value
    ? auth.hasAllPermission('reports_export_all')
    : Boolean(
      activeOrganizationId.value
      && auth.hasCurrentOrganizationAccess(activeOrganizationId.value, ['reports_export_current']),
    ))
const canReadPeriods = computed(() =>
  isAdminReportsPage.value
    ? auth.hasAnyAllPermission([
      'reporting_periods_read_all',
      'reporting_periods_manage_all',
      'reporting_periods_review_all',
    ])
    : Boolean(
      activeOrganizationId.value
      && auth.hasCurrentOrganizationAccess(activeOrganizationId.value, [
        'reporting_periods_read_current',
        'reporting_periods_submit_current',
      ]),
    ))

onMounted(async () => {
  if (canReadPeriods.value) {
    await reportingPeriods.loadPeriods()
    selectedPeriodId.value = reportingPeriods.periods.value[0]?.id ?? ''
  }

  if (canReadReports.value) {
    await reports.loadSummaryReport(selectedPeriodId.value || undefined)
  }
})

const handleExport = async () => {
  const exported = await reports.exportSummaryReport({
    format: 'xlsx',
    reportingPeriodId: selectedPeriodId.value || undefined,
  })

  const byteString = atob(exported.contentBase64)
  const byteArray = Uint8Array.from(byteString, (char) => char.charCodeAt(0))
  const blob = new Blob([byteArray], {
    type: exported.contentType,
  })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = exported.fileName
  anchor.click()
  URL.revokeObjectURL(url)
}

const columns = [
  { key: 'organizationName', label: 'Организация' },
  { key: 'totalEmployees', label: 'Сотрудники' },
  { key: 'staffingRate', label: 'Укомплектованность, %' },
  { key: 'vacancyRate', label: 'Вакансии, %' },
  { key: 'overdueAttestations', label: 'Просроченные аттестации' },
  { key: 'overdueTrainings', label: 'Просроченное ПК' },
]

watch(selectedPeriodId, async () => {
  if (!canReadReports.value) {
    return
  }

  await reports.loadSummaryReport(selectedPeriodId.value || undefined)
})
</script>

<template>
  <section class="page">
    <header class="page__header">
      <div>
        <h1>Отчеты</h1>
        <p>{{ isAdminReportsPage ? 'Сводная выгрузка мониторинга по району' : 'Сводный отчет по активной организации' }}</p>
      </div>

      <div class="actions">
        <select v-if="canReadPeriods" v-model="selectedPeriodId" class="select">
          <option value="">Все периоды</option>
          <option v-for="period in reportingPeriods.periods.value" :key="period.id" :value="period.id">
            {{ period.name }}
          </option>
        </select>
        <button v-if="canExportReports" class="button" type="button" @click="handleExport">
          Экспорт XLSX
        </button>
      </div>
    </header>

    <p v-if="!canReadReports && canExportReports" class="meta">
      Для этой роли доступен только экспорт отчета.
    </p>

    <p v-if="reports.summaryReport.value" class="meta">
      Сформирован: {{ formatDateTime(reports.summaryReport.value.generatedAt) }}
    </p>

    <DataTable
      :columns="columns"
      :rows="reports.summaryReport.value?.rows ?? []"
      empty-text="Отчет пока не сформирован"
    />
  </section>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.page__header {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: center;
}

.page__header p {
  margin: 6px 0 0;
  color: #64748b;
}

.actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  align-items: center;
}

.select {
  min-width: 220px;
  padding: 12px 14px;
  border: 1px solid #cbd5e1;
  border-radius: 12px;
}

.button {
  padding: 12px 16px;
  border: 0;
  border-radius: 12px;
  background: #0f172a;
  color: #ffffff;
  cursor: pointer;
}

.meta {
  color: #64748b;
}
</style>
