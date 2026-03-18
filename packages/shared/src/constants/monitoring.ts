export const monitoringMetricCodes = {
  totalEmployees: 'total_employees',
  pedagogicalEmployees: 'pedagogical_employees',
  staffingRate: 'staffing_rate',
  vacancyRate: 'vacancy_rate',
  youngTeachersRate: 'young_teachers_rate',
  seniorTeachersRate: 'senior_teachers_rate',
  overdueAttestations: 'overdue_attestations',
  overdueTrainings: 'overdue_trainings',
} as const

export const defaultThresholds = {
  youngTeacherAgeUpperBound: 35,
  seniorTeacherAgeLowerBound: 55,
  riskWindowDays: 60,
} as const

