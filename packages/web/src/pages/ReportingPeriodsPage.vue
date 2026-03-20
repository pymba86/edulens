<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

import type { SubmissionStatus } from '@edulens/shared'

import { useAuth } from '@/composables/useAuth'
import { useReportingPeriods } from '@/composables/useReportingPeriods'
import { formatDate, formatDateTime, toDateInputValue } from '@/utils/dates'
import { getSubmissionStatusLabel, submissionStatusLabels } from '@/utils/labels'

const auth = useAuth()
const route = useRoute()
const isAdminPeriodsPage = computed(() => route.name === 'admin-periods')
const reportingPeriods = useReportingPeriods(isAdminPeriodsPage.value ? 'admin' : 'organization')
const selectedPeriodId = ref('')
const canManagePeriods = computed(() => auth.hasAllPermission('reporting_periods_manage_all'))
const canReviewSubmissions = computed(() => auth.hasAllPermission('reporting_periods_review_all'))

const createForm = reactive({
  name: '',
  dateFrom: toDateInputValue(),
  dateTo: toDateInputValue(),
  status: 'draft' as 'draft' | 'submitted' | 'approved' | 'rejected',
})

const submissionStatusOptions = Object.entries(submissionStatusLabels).map(([value, label]) => ({
  value: value as SubmissionStatus,
  label,
}))

const reviewComment = ref('')

const selectedPeriod = computed(() =>
  reportingPeriods.periods.value.find((item) => item.id === selectedPeriodId.value) ?? null,
)

const loadSelectedSubmissions = async () => {
  if (!selectedPeriodId.value) {
    reportingPeriods.submissions.value = []
    return
  }

  await reportingPeriods.loadSubmissions(selectedPeriodId.value)
}

onMounted(async () => {
  await reportingPeriods.loadPeriods()
  selectedPeriodId.value = reportingPeriods.periods.value[0]?.id ?? ''
  await loadSelectedSubmissions()
})

watch(selectedPeriodId, async () => {
  await loadSelectedSubmissions()
})

const handleCreatePeriod = async () => {
  const created = await reportingPeriods.createPeriod(createForm)
  selectedPeriodId.value = created.id
}

const handleReview = async (organizationId: string, status: 'approved' | 'rejected') => {
  if (!selectedPeriodId.value) {
    return
  }

  await reportingPeriods.reviewSubmission(selectedPeriodId.value, {
    organizationId,
    status,
    comment: reviewComment.value || null,
  })
}
</script>

<template>
  <section class="page">
    <header class="page__header">
      <div>
        <h1>Отчетные периоды</h1>
        <p>{{ isAdminPeriodsPage ? 'Создание периодов и проверка отправленных данных организаций' : 'Работа организации с отчетными периодами и отправками' }}</p>
      </div>
    </header>

    <section v-if="isAdminPeriodsPage && canManagePeriods" class="panel">
      <h2>Новый период</h2>
      <form class="form-grid" @submit.prevent="handleCreatePeriod">
        <label class="field">
          <span>Название</span>
          <input v-model="createForm.name" required />
        </label>
        <label class="field">
          <span>Дата с</span>
          <input v-model="createForm.dateFrom" type="date" required />
        </label>
        <label class="field">
          <span>Дата по</span>
          <input v-model="createForm.dateTo" type="date" required />
        </label>
        <label class="field">
          <span>Статус</span>
          <select v-model="createForm.status">
            <option v-for="item in submissionStatusOptions" :key="item.value" :value="item.value">
              {{ item.label }}
            </option>
          </select>
        </label>
        <div class="actions">
          <button class="button" type="submit">Создать период</button>
        </div>
      </form>
    </section>

    <section class="panel">
      <div class="panel__header">
        <h2>Периоды</h2>
        <select v-model="selectedPeriodId" class="select">
          <option v-for="period in reportingPeriods.periods.value" :key="period.id" :value="period.id">
            {{ period.name }} · {{ formatDate(period.dateFrom) }} - {{ formatDate(period.dateTo) }}
          </option>
        </select>
      </div>

      <div class="period-list">
        <article
          v-for="period in reportingPeriods.periods.value"
          :key="period.id"
          :class="['period-card', { 'period-card--active': period.id === selectedPeriodId }]"
        >
          <strong>{{ period.name }}</strong>
          <p>{{ formatDate(period.dateFrom) }} - {{ formatDate(period.dateTo) }}</p>
          <small>Статус периода: {{ getSubmissionStatusLabel(period.status) }}</small>
        </article>
      </div>
    </section>

    <section class="panel">
      <div class="panel__header">
        <h2>Отправки организаций</h2>
        <span v-if="selectedPeriod">{{ selectedPeriod.name }}</span>
      </div>

      <label v-if="isAdminPeriodsPage && canReviewSubmissions" class="field field--wide">
        <span>Комментарий к проверке</span>
        <textarea v-model="reviewComment" rows="3" />
      </label>

      <div v-if="reportingPeriods.submissions.value.length" class="submission-list">
        <article v-for="submission in reportingPeriods.submissions.value" :key="submission.id" class="submission-card">
          <div>
            <strong>{{ submission.organizationName }}</strong>
            <p>Статус: {{ getSubmissionStatusLabel(submission.status) }}</p>
            <small>
              Отправлено: {{ formatDateTime(submission.submittedAt) }}
              · Утверждено: {{ formatDateTime(submission.approvedAt) }}
            </small>
          </div>

          <div v-if="isAdminPeriodsPage && canReviewSubmissions" class="submission-actions">
            <button class="button" type="button" @click="handleReview(submission.organizationId, 'approved')">
              Утвердить
            </button>
            <button
              class="button button--secondary"
              type="button"
              @click="handleReview(submission.organizationId, 'rejected')"
            >
              Отклонить
            </button>
          </div>
        </article>
      </div>
      <p v-else>Отправок по выбранному периоду пока нет.</p>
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
.period-card p,
.submission-card p {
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

.form-grid,
.period-list,
.submission-list {
  display: grid;
  gap: 16px;
}

.period-list,
.submission-list {
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
}

.field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field input,
.field select,
.field textarea,
.select {
  padding: 12px 14px;
  border: 1px solid #cbd5e1;
  border-radius: 12px;
}

.field--wide {
  margin-bottom: 16px;
}

.period-card,
.submission-card {
  padding: 16px;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  background: #f8fafc;
}

.period-card--active {
  border-color: #0f172a;
}

.submission-actions,
.actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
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
</style>
