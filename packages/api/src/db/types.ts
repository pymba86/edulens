import type { ColumnType, Generated, Insertable, Kysely, Selectable, Updateable } from 'kysely'

type Timestamp = ColumnType<Date, Date | string | undefined, Date | string>
type JsonValue = ColumnType<Record<string, unknown> | null, Record<string, unknown> | null, Record<string, unknown> | null>

export interface UsersTable {
  id: Generated<string>
  email: string
  password_hash: string
  full_name: string
  is_active: boolean
  created_at: Timestamp
  updated_at: Timestamp
}

export interface RolesTable {
  id: Generated<string>
  code: string
  name: string
  description: string | null
  is_system: boolean
  role_type: string
  created_at: Timestamp
  updated_at: Timestamp
}

export interface UserGlobalRolesTable {
  user_id: string
  role_id: string
}

export interface RolePermissionsTable {
  role_id: string
  permission_code: string
}

export interface UserOrganizationRolesTable {
  user_id: string
  organization_id: string
  role_id: string
}

export interface UserOrganizationsTable {
  user_id: string
  organization_id: string
}

export interface AuthSessionsTable {
  id: string
  user_id: string
  active_organization_id: string | null
  current_user_json: JsonValue
  expires_at: Timestamp
  created_at: Timestamp
}

export interface OrganizationTypesTable {
  id: Generated<string>
  code: string
  name: string
}

export interface OrganizationsTable {
  id: Generated<string>
  name: string
  short_name: string | null
  organization_type_id: string
  locality: string | null
  address: string | null
  is_active: boolean
  created_at: Timestamp
  updated_at: Timestamp
}

export interface PositionsTable {
  id: Generated<string>
  code: string
  name: string
  is_pedagogical: boolean
}

export interface SpecialtiesTable {
  id: Generated<string>
  code: string
  name: string
}

export interface QualificationCategoriesTable {
  id: Generated<string>
  code: string
  name: string
}

export interface EducationTypesTable {
  id: Generated<string>
  code: string
  name: string
}

export interface ReportingPeriodsTable {
  id: Generated<string>
  name: string
  date_from: string
  date_to: string
  status: string
  created_at: Timestamp
}

export interface OrganizationSubmissionsTable {
  id: Generated<string>
  organization_id: string
  reporting_period_id: string
  status: string
  submitted_at: Timestamp | null
  approved_at: Timestamp | null
  approved_by: string | null
  comment: string | null
}

export interface EmployeesTable {
  id: Generated<string>
  organization_id: string
  last_name: string
  first_name: string
  middle_name: string | null
  birth_date: string | null
  employment_date: string
  dismissal_date: string | null
  position_id: string
  specialty_id: string | null
  rate: number
  workload_hours: number
  is_part_time: boolean
  created_at: Timestamp
  updated_at: Timestamp
}

export interface EmployeeEducationsTable {
  id: Generated<string>
  employee_id: string
  education_level: string
  institution_name: string
  specialty_name: string
  qualification: string | null
  graduation_year: number | null
  is_profile: boolean
}

export interface EmployeeAttestationsTable {
  id: Generated<string>
  employee_id: string
  category_code: string
  attested_at: string
  next_attestation_at: string | null
  status: string
  document_name: string | null
  created_at: Timestamp
}

export interface EmployeeTrainingsTable {
  id: Generated<string>
  employee_id: string
  program_name: string
  provider_name: string
  hours: number
  completed_at: string
  next_training_at: string | null
  created_at: Timestamp
}

export interface StaffingUnitsTable {
  id: Generated<string>
  organization_id: string
  reporting_period_id: string
  position_id: string
  planned_units: number
  occupied_units: number
  vacancy_units: number
  part_time_units: number
  created_at: Timestamp
}

export interface IndicatorValuesTable {
  id: Generated<string>
  organization_id: string
  reporting_period_id: string
  code: string
  value: number
  calculated_at: Timestamp
}

export interface RiskRulesTable {
  id: Generated<string>
  code: string
  name: string
  description: string | null
  metric_code: string
  operator: string
  threshold: number
  severity: string
  is_active: boolean
}

export interface RiskEventsTable {
  id: Generated<string>
  organization_id: string
  reporting_period_id: string | null
  risk_rule_id: string | null
  code: string
  title: string
  metric_value: number
  status: string
  detected_at: Timestamp
}

export interface AuditLogsTable {
  id: Generated<string>
  user_id: string | null
  entity_type: string
  entity_id: string
  action: string
  before_json: JsonValue
  after_json: JsonValue
  created_at: Timestamp
}

export interface Database {
  users: UsersTable
  roles: RolesTable
  user_global_roles: UserGlobalRolesTable
  role_permissions: RolePermissionsTable
  user_organization_roles: UserOrganizationRolesTable
  user_organizations: UserOrganizationsTable
  auth_sessions: AuthSessionsTable
  organization_types: OrganizationTypesTable
  organizations: OrganizationsTable
  positions: PositionsTable
  specialties: SpecialtiesTable
  qualification_categories: QualificationCategoriesTable
  education_types: EducationTypesTable
  reporting_periods: ReportingPeriodsTable
  organization_submissions: OrganizationSubmissionsTable
  employees: EmployeesTable
  employee_educations: EmployeeEducationsTable
  employee_attestations: EmployeeAttestationsTable
  employee_trainings: EmployeeTrainingsTable
  staffing_units: StaffingUnitsTable
  indicator_values: IndicatorValuesTable
  risk_rules: RiskRulesTable
  risk_events: RiskEventsTable
  audit_logs: AuditLogsTable
}

export type DB = Kysely<Database>

export type UserRow = Selectable<UsersTable>
export type NewUserRow = Insertable<UsersTable>
export type UserPatch = Updateable<UsersTable>
export type UserGlobalRoleRow = Selectable<UserGlobalRolesTable>
export type NewUserGlobalRoleRow = Insertable<UserGlobalRolesTable>
export type UserOrganizationRoleRow = Selectable<UserOrganizationRolesTable>
export type NewUserOrganizationRoleRow = Insertable<UserOrganizationRolesTable>
export type UserOrganizationRow = Selectable<UserOrganizationsTable>
export type NewUserOrganizationRow = Insertable<UserOrganizationsTable>
export type AuthSessionRow = Selectable<AuthSessionsTable>
export type NewAuthSessionRow = Insertable<AuthSessionsTable>

export type OrganizationRow = Selectable<OrganizationsTable>
export type NewOrganizationRow = Insertable<OrganizationsTable>
export type OrganizationPatch = Updateable<OrganizationsTable>

export type OrganizationTypeRow = Selectable<OrganizationTypesTable>
export type NewOrganizationTypeRow = Insertable<OrganizationTypesTable>
export type OrganizationTypePatch = Updateable<OrganizationTypesTable>

export type PositionRow = Selectable<PositionsTable>
export type NewPositionRow = Insertable<PositionsTable>
export type PositionPatch = Updateable<PositionsTable>

export type SpecialtyRow = Selectable<SpecialtiesTable>
export type NewSpecialtyRow = Insertable<SpecialtiesTable>
export type SpecialtyPatch = Updateable<SpecialtiesTable>

export type QualificationCategoryRow = Selectable<QualificationCategoriesTable>
export type NewQualificationCategoryRow = Insertable<QualificationCategoriesTable>
export type QualificationCategoryPatch = Updateable<QualificationCategoriesTable>

export type EducationTypeRow = Selectable<EducationTypesTable>
export type NewEducationTypeRow = Insertable<EducationTypesTable>
export type EducationTypePatch = Updateable<EducationTypesTable>

export type ReportingPeriodRow = Selectable<ReportingPeriodsTable>
export type NewReportingPeriodRow = Insertable<ReportingPeriodsTable>
export type ReportingPeriodPatch = Updateable<ReportingPeriodsTable>

export type OrganizationSubmissionRow = Selectable<OrganizationSubmissionsTable>
export type NewOrganizationSubmissionRow = Insertable<OrganizationSubmissionsTable>
export type OrganizationSubmissionPatch = Updateable<OrganizationSubmissionsTable>

export type EmployeeRow = Selectable<EmployeesTable>
export type NewEmployeeRow = Insertable<EmployeesTable>
export type EmployeePatch = Updateable<EmployeesTable>

export type EmployeeEducationRow = Selectable<EmployeeEducationsTable>
export type NewEmployeeEducationRow = Insertable<EmployeeEducationsTable>
export type EmployeeEducationPatch = Updateable<EmployeeEducationsTable>

export type EmployeeAttestationRow = Selectable<EmployeeAttestationsTable>
export type NewEmployeeAttestationRow = Insertable<EmployeeAttestationsTable>
export type EmployeeAttestationPatch = Updateable<EmployeeAttestationsTable>

export type EmployeeTrainingRow = Selectable<EmployeeTrainingsTable>
export type NewEmployeeTrainingRow = Insertable<EmployeeTrainingsTable>
export type EmployeeTrainingPatch = Updateable<EmployeeTrainingsTable>

export type StaffingUnitRow = Selectable<StaffingUnitsTable>
export type NewStaffingUnitRow = Insertable<StaffingUnitsTable>
export type StaffingUnitPatch = Updateable<StaffingUnitsTable>

export type AuditLogRow = Selectable<AuditLogsTable>
export type NewAuditLogRow = Insertable<AuditLogsTable>
export type RiskRuleRow = Selectable<RiskRulesTable>
export type NewRiskRuleRow = Insertable<RiskRulesTable>
export type RiskRulePatch = Updateable<RiskRulesTable>
