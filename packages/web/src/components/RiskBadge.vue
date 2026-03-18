<script setup lang="ts">
import type { RiskLevel } from '@edulens/shared'

import { getRiskLevelLabel } from '@/utils/labels'

defineProps<{
  level: RiskLevel
}>()
</script>

<template>
  <span :class="['badge', `badge--${level}`]">
    {{ getRiskLevelLabel(level) }}
  </span>
</template>

<style scoped>
.badge {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 600;
  text-transform: uppercase;
}

.badge--info {
  background: #dbeafe;
  color: #1d4ed8;
}

.badge--warning {
  background: #fef3c7;
  color: #b45309;
}

.badge--critical {
  background: #fee2e2;
  color: #b91c1c;
}
</style>
