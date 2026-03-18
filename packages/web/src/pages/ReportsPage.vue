<script setup lang="ts">
import { onMounted } from 'vue'

import DataTable from '@/components/DataTable.vue'
import { useReports } from '@/composables/useReports'

const reports = useReports()

onMounted(async () => {
  await reports.loadSummaryReport()
})

const handleExport = async (format: 'xlsx' | 'pdf') => {
  const exported = await reports.exportSummaryReport({
    format,
  })

  const blob = new Blob([exported.content], {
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
</script>

<template>
  <section class="page">
    <header class="page__header">
      <div>
        <h1>Отчеты</h1>
        <p>Сводная выгрузка мониторинга по району</p>
      </div>

      <div class="actions">
        <button class="button" type="button" @click="handleExport('xlsx')">
          Экспорт XLSX
        </button>
        <button class="button button--secondary" type="button" @click="handleExport('pdf')">
          Экспорт PDF
        </button>
      </div>
    </header>

    <p v-if="reports.summaryReport.value" class="meta">
      Сформирован: {{ reports.summaryReport.value.generatedAt }}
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

.meta {
  color: #64748b;
}
</style>

