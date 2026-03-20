<script setup lang="ts">
import type {
  AuditLogDto,
  EmployeeAttestationDto,
  EmployeeDetailsDto,
  EmployeeTrainingDto,
} from '@edulens/shared'

import { formatDate, formatDateTime } from '@/utils/dates'

defineProps<{
  subtitle: string
  employee: EmployeeDetailsDto | null
  attestations: EmployeeAttestationDto[]
  trainings: EmployeeTrainingDto[]
  auditLogs: AuditLogDto[]
  canManageEmployees: boolean
  canReadAudit: boolean
  backTo: string
  editTo?: string | null
  getQualificationCategoryLabel: (code: string) => string
  getAttestationStatusLabel: (status: string) => string
}>()
</script>

<template>
  <section class="page">
    <header class="page__header">
      <div>
        <h1>{{ employee?.fullName ?? 'Карточка сотрудника' }}</h1>
        <p>{{ subtitle }}</p>
      </div>

      <div class="page__actions">
        <RouterLink class="button button--secondary" :to="backTo">
          К списку
        </RouterLink>
        <RouterLink
          v-if="canManageEmployees && editTo"
          class="button"
          :to="editTo"
        >
          Редактировать
        </RouterLink>
      </div>
    </header>

    <section v-if="employee" class="panel">
      <h2>Основные данные</h2>

      <dl class="details">
        <div>
          <dt>Фамилия</dt>
          <dd>{{ employee.lastName }}</dd>
        </div>
        <div>
          <dt>Имя</dt>
          <dd>{{ employee.firstName }}</dd>
        </div>
        <div>
          <dt>Отчество</dt>
          <dd>{{ employee.middleName ?? '—' }}</dd>
        </div>
        <div>
          <dt>Дата рождения</dt>
          <dd>{{ formatDate(employee.birthDate) }}</dd>
        </div>
        <div>
          <dt>Дата приема</dt>
          <dd>{{ formatDate(employee.employmentDate) }}</dd>
        </div>
        <div>
          <dt>Дата увольнения</dt>
          <dd>{{ formatDate(employee.dismissalDate) }}</dd>
        </div>
        <div>
          <dt>Должность</dt>
          <dd>{{ employee.positionName }}</dd>
        </div>
        <div>
          <dt>Специальность</dt>
          <dd>{{ employee.specialtyName ?? 'Не указана' }}</dd>
        </div>
        <div>
          <dt>Ставка</dt>
          <dd>{{ employee.rate }}</dd>
        </div>
        <div>
          <dt>Нагрузка</dt>
          <dd>{{ employee.workloadHours }}</dd>
        </div>
        <div>
          <dt>Совместительство</dt>
          <dd>{{ employee.isPartTime ? 'Да' : 'Нет' }}</dd>
        </div>
        <div>
          <dt>Создана</dt>
          <dd>{{ formatDateTime(employee.createdAt) }}</dd>
        </div>
        <div>
          <dt>Обновлена</dt>
          <dd>{{ formatDateTime(employee.updatedAt) }}</dd>
        </div>
      </dl>
    </section>

    <section class="panel">
      <h2>Аттестации</h2>

      <div v-if="attestations.length" class="record-list">
        <article v-for="item in attestations" :key="item.id" class="record-card">
          <strong>{{ getQualificationCategoryLabel(item.categoryCode) }}</strong>
          <p>Аттестация: {{ formatDate(item.attestedAt) }} · Следующая: {{ formatDate(item.nextAttestationAt) }}</p>
          <small>{{ getAttestationStatusLabel(item.status) }}</small>
        </article>
      </div>
      <p v-else>Аттестации пока не добавлены.</p>
    </section>

    <section class="panel">
      <h2>Повышение квалификации</h2>

      <div v-if="trainings.length" class="record-list">
        <article v-for="item in trainings" :key="item.id" class="record-card">
          <strong>{{ item.programName }}</strong>
          <p>{{ item.providerName }} · {{ item.hours }} ч.</p>
          <small>Завершено: {{ formatDate(item.completedAt) }} · Следующее: {{ formatDate(item.nextTrainingAt) }}</small>
        </article>
      </div>
      <p v-else>Записи о повышении квалификации пока не добавлены.</p>
    </section>

    <section v-if="canReadAudit" class="panel">
      <h2>Аудит сотрудника</h2>

      <div v-if="auditLogs.length" class="record-list">
        <article v-for="log in auditLogs" :key="log.id" class="record-card">
          <strong>{{ log.action }}</strong>
          <p>{{ log.userName ?? 'Система' }} · {{ formatDateTime(log.createdAt) }}</p>
          <small>{{ log.entityType }}</small>
        </article>
      </div>
      <p v-else>История изменений пока пуста.</p>
    </section>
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

.page__actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.panel {
  padding: 24px;
  background: #ffffff;
  border: 1px solid #dbe4ee;
  border-radius: 18px;
}

.details {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 14px;
  margin-top: 16px;
}

.details dt {
  font-size: 0.85rem;
  color: #64748b;
}

.details dd {
  margin: 6px 0 0;
}

.record-list {
  display: grid;
  gap: 12px;
  margin-top: 16px;
}

.record-card {
  padding: 16px;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  background: #f8fafc;
}

.record-card p {
  margin: 8px 0;
}

.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 12px 16px;
  border: 0;
  border-radius: 12px;
  background: #0f172a;
  color: #ffffff;
  text-decoration: none;
  cursor: pointer;
}

.button--secondary {
  background: #e2e8f0;
  color: #0f172a;
}
</style>
