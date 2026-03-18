import type { RiskLevel, SubmissionStatus } from '@edulens/shared'
import type { RiskRuleOperator } from '@edulens/shared'

export const submissionStatusLabels: Record<SubmissionStatus, string> = {
  draft: 'Черновик',
  submitted: 'Отправлено',
  approved: 'Утверждено',
  rejected: 'Отклонено',
}

export const getSubmissionStatusLabel = (status: SubmissionStatus) =>
  submissionStatusLabels[status] ?? status

export const riskLevelLabels: Record<RiskLevel, string> = {
  info: 'Инфо',
  warning: 'Предупреждение',
  critical: 'Критический',
}

export const getRiskLevelLabel = (level: RiskLevel) =>
  riskLevelLabels[level] ?? level

export const riskOperatorLabels: Record<RiskRuleOperator, string> = {
  '<': 'меньше',
  '<=': 'меньше или равно',
  '>': 'больше',
  '>=': 'больше или равно',
  '=': 'равно',
  '!=': 'не равно',
}

export const getRiskOperatorLabel = (operator: RiskRuleOperator) =>
  riskOperatorLabels[operator] ?? operator
