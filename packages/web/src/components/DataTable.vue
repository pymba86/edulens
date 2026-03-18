<script setup lang="ts">
defineProps<{
  columns: Array<{
    key: string
    label: string
  }>
  rows: Array<Record<string, string | number | boolean | null | undefined>>
  emptyText?: string
}>()
</script>

<template>
  <div class="table-shell">
    <table v-if="rows.length" class="table">
      <thead>
        <tr>
          <th v-for="column in columns" :key="column.key">
            {{ column.label }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(row, index) in rows" :key="index">
          <td v-for="column in columns" :key="column.key">
            {{ row[column.key] ?? '—' }}
          </td>
        </tr>
      </tbody>
    </table>

    <div v-else class="table__empty">
      {{ emptyText ?? 'Нет данных' }}
    </div>
  </div>
</template>

<style scoped>
.table-shell {
  overflow-x: auto;
  background: #ffffff;
  border: 1px solid #dbe4ee;
  border-radius: 16px;
}

.table {
  width: 100%;
  border-collapse: collapse;
}

.table th,
.table td {
  padding: 14px 16px;
  text-align: left;
  border-bottom: 1px solid #e2e8f0;
}

.table th {
  font-weight: 700;
  color: #334155;
  background: #f8fafc;
}

.table__empty {
  padding: 32px 20px;
  color: #64748b;
}
</style>

