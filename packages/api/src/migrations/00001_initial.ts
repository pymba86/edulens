import { sql, type Kysely } from 'kysely'

import type { Database } from '../db/types.js'

export const up = async (db: Kysely<Database>) => {
  await db.schema
    .createTable('roles')
    .addColumn('id', 'uuid', (column) => column.primaryKey())
    .addColumn('code', 'varchar(64)', (column) => column.notNull().unique())
    .addColumn('name', 'varchar(255)', (column) => column.notNull())
    .addColumn('description', 'text')
    .addColumn('is_system', 'boolean', (column) => column.notNull().defaultTo(false))
    .addColumn('role_type', 'varchar(32)', (column) => column.notNull())
    .addColumn('created_at', 'timestamptz', (column) => column.notNull().defaultTo(sql`now()`))
    .addColumn('updated_at', 'timestamptz', (column) => column.notNull().defaultTo(sql`now()`))
    .execute()

  await db.schema
    .createTable('organization_types')
    .addColumn('id', 'uuid', (column) => column.primaryKey())
    .addColumn('code', 'varchar(64)', (column) => column.notNull().unique())
    .addColumn('name', 'varchar(255)', (column) => column.notNull())
    .execute()

  await db.schema
    .createTable('qualification_categories')
    .addColumn('id', 'uuid', (column) => column.primaryKey())
    .addColumn('code', 'varchar(64)', (column) => column.notNull().unique())
    .addColumn('name', 'varchar(255)', (column) => column.notNull())
    .execute()

  await db.schema
    .createTable('education_types')
    .addColumn('id', 'uuid', (column) => column.primaryKey())
    .addColumn('code', 'varchar(64)', (column) => column.notNull().unique())
    .addColumn('name', 'varchar(255)', (column) => column.notNull())
    .execute()

  await db.schema
    .createTable('specialties')
    .addColumn('id', 'uuid', (column) => column.primaryKey())
    .addColumn('code', 'varchar(64)', (column) => column.notNull().unique())
    .addColumn('name', 'varchar(255)', (column) => column.notNull())
    .execute()

  await db.schema
    .createTable('positions')
    .addColumn('id', 'uuid', (column) => column.primaryKey())
    .addColumn('code', 'varchar(64)', (column) => column.notNull().unique())
    .addColumn('name', 'varchar(255)', (column) => column.notNull())
    .addColumn('is_pedagogical', 'boolean', (column) => column.notNull().defaultTo(false))
    .execute()

  await db.schema
    .createTable('organizations')
    .addColumn('id', 'uuid', (column) => column.primaryKey())
    .addColumn('name', 'varchar(255)', (column) => column.notNull())
    .addColumn('short_name', 'varchar(255)')
    .addColumn('organization_type_id', 'uuid', (column) =>
      column.notNull().references('organization_types.id').onDelete('restrict'),
    )
    .addColumn('locality', 'varchar(255)')
    .addColumn('address', 'varchar(255)')
    .addColumn('is_active', 'boolean', (column) => column.notNull().defaultTo(true))
    .addColumn('created_at', 'timestamptz', (column) => column.notNull().defaultTo(sql`now()`))
    .addColumn('updated_at', 'timestamptz', (column) => column.notNull().defaultTo(sql`now()`))
    .execute()

  await db.schema
    .createTable('users')
    .addColumn('id', 'uuid', (column) => column.primaryKey())
    .addColumn('email', 'varchar(255)', (column) => column.notNull().unique())
    .addColumn('password_hash', 'varchar(255)', (column) => column.notNull())
    .addColumn('full_name', 'varchar(255)', (column) => column.notNull())
    .addColumn('is_active', 'boolean', (column) => column.notNull().defaultTo(true))
    .addColumn('created_at', 'timestamptz', (column) => column.notNull().defaultTo(sql`now()`))
    .addColumn('updated_at', 'timestamptz', (column) => column.notNull().defaultTo(sql`now()`))
    .execute()

  await db.schema
    .createTable('user_global_roles')
    .addColumn('user_id', 'uuid', (column) => column.notNull().references('users.id').onDelete('cascade'))
    .addColumn('role_id', 'uuid', (column) => column.notNull().references('roles.id').onDelete('cascade'))
    .addPrimaryKeyConstraint('user_global_roles_pk', ['user_id', 'role_id'])
    .execute()

  await db.schema
    .createTable('user_organizations')
    .addColumn('user_id', 'uuid', (column) =>
      column.notNull().references('users.id').onDelete('cascade'),
    )
    .addColumn('organization_id', 'uuid', (column) =>
      column.notNull().references('organizations.id').onDelete('cascade'),
    )
    .addPrimaryKeyConstraint('user_organizations_pk', ['user_id', 'organization_id'])
    .execute()

  await db.schema
    .createTable('role_permissions')
    .addColumn('role_id', 'uuid', (column) => column.notNull().references('roles.id').onDelete('cascade'))
    .addColumn('permission_code', 'varchar(128)', (column) => column.notNull())
    .addPrimaryKeyConstraint('role_permissions_pk', ['role_id', 'permission_code'])
    .execute()

  await db.schema
    .createTable('user_organization_roles')
    .addColumn('user_id', 'uuid', (column) =>
      column.notNull().references('users.id').onDelete('cascade'),
    )
    .addColumn('organization_id', 'uuid', (column) =>
      column.notNull().references('organizations.id').onDelete('cascade'),
    )
    .addColumn('role_id', 'uuid', (column) =>
      column.notNull().references('roles.id').onDelete('cascade'),
    )
    .addPrimaryKeyConstraint('user_organization_roles_pk', ['user_id', 'organization_id', 'role_id'])
    .execute()

  await db.schema
    .createTable('auth_sessions')
    .addColumn('id', 'uuid', (column) => column.primaryKey())
    .addColumn('user_id', 'uuid', (column) =>
      column.notNull().references('users.id').onDelete('cascade'),
    )
    .addColumn('active_organization_id', 'uuid', (column) =>
      column.references('organizations.id').onDelete('set null'),
    )
    .addColumn('current_user_json', 'jsonb')
    .addColumn('expires_at', 'timestamptz', (column) => column.notNull())
    .addColumn('created_at', 'timestamptz', (column) => column.notNull().defaultTo(sql`now()`))
    .execute()

  await db.schema
    .createTable('reporting_periods')
    .addColumn('id', 'uuid', (column) => column.primaryKey())
    .addColumn('name', 'varchar(255)', (column) => column.notNull())
    .addColumn('date_from', 'date', (column) => column.notNull())
    .addColumn('date_to', 'date', (column) => column.notNull())
    .addColumn('status', 'varchar(64)', (column) => column.notNull().defaultTo('draft'))
    .addColumn('created_at', 'timestamptz', (column) => column.notNull().defaultTo(sql`now()`))
    .execute()

  await db.schema
    .createTable('organization_submissions')
    .addColumn('id', 'uuid', (column) => column.primaryKey())
    .addColumn('organization_id', 'uuid', (column) =>
      column.notNull().references('organizations.id').onDelete('cascade'),
    )
    .addColumn('reporting_period_id', 'uuid', (column) =>
      column.notNull().references('reporting_periods.id').onDelete('cascade'),
    )
    .addColumn('status', 'varchar(64)', (column) => column.notNull().defaultTo('draft'))
    .addColumn('submitted_at', 'timestamptz')
    .addColumn('approved_at', 'timestamptz')
    .addColumn('approved_by', 'uuid', (column) => column.references('users.id').onDelete('set null'))
    .addColumn('comment', 'text')
    .addUniqueConstraint('organization_submission_unique', ['organization_id', 'reporting_period_id'])
    .execute()

  await db.schema
    .createTable('employees')
    .addColumn('id', 'uuid', (column) => column.primaryKey())
    .addColumn('organization_id', 'uuid', (column) =>
      column.notNull().references('organizations.id').onDelete('cascade'),
    )
    .addColumn('last_name', 'varchar(255)', (column) => column.notNull())
    .addColumn('first_name', 'varchar(255)', (column) => column.notNull())
    .addColumn('middle_name', 'varchar(255)')
    .addColumn('birth_date', 'date')
    .addColumn('employment_date', 'date', (column) => column.notNull())
    .addColumn('dismissal_date', 'date')
    .addColumn('position_id', 'uuid', (column) => column.notNull().references('positions.id').onDelete('restrict'))
    .addColumn('specialty_id', 'uuid', (column) => column.references('specialties.id').onDelete('set null'))
    .addColumn('rate', 'numeric', (column) => column.notNull().defaultTo(1))
    .addColumn('workload_hours', 'numeric', (column) => column.notNull().defaultTo(0))
    .addColumn('is_part_time', 'boolean', (column) => column.notNull().defaultTo(false))
    .addColumn('created_at', 'timestamptz', (column) => column.notNull().defaultTo(sql`now()`))
    .addColumn('updated_at', 'timestamptz', (column) => column.notNull().defaultTo(sql`now()`))
    .execute()

  await db.schema
    .createTable('employee_educations')
    .addColumn('id', 'uuid', (column) => column.primaryKey())
    .addColumn('employee_id', 'uuid', (column) => column.notNull().references('employees.id').onDelete('cascade'))
    .addColumn('education_level', 'varchar(128)', (column) => column.notNull())
    .addColumn('institution_name', 'varchar(255)', (column) => column.notNull())
    .addColumn('specialty_name', 'varchar(255)', (column) => column.notNull())
    .addColumn('qualification', 'varchar(255)')
    .addColumn('graduation_year', 'integer')
    .addColumn('is_profile', 'boolean', (column) => column.notNull().defaultTo(false))
    .execute()

  await db.schema
    .createTable('employee_attestations')
    .addColumn('id', 'uuid', (column) => column.primaryKey())
    .addColumn('employee_id', 'uuid', (column) => column.notNull().references('employees.id').onDelete('cascade'))
    .addColumn('category_code', 'varchar(64)', (column) => column.notNull())
    .addColumn('attested_at', 'date', (column) => column.notNull())
    .addColumn('next_attestation_at', 'date')
    .addColumn('status', 'varchar(64)', (column) => column.notNull())
    .addColumn('document_name', 'varchar(255)')
    .addColumn('created_at', 'timestamptz', (column) => column.notNull().defaultTo(sql`now()`))
    .execute()

  await db.schema
    .createTable('employee_trainings')
    .addColumn('id', 'uuid', (column) => column.primaryKey())
    .addColumn('employee_id', 'uuid', (column) => column.notNull().references('employees.id').onDelete('cascade'))
    .addColumn('program_name', 'varchar(255)', (column) => column.notNull())
    .addColumn('provider_name', 'varchar(255)', (column) => column.notNull())
    .addColumn('hours', 'integer', (column) => column.notNull())
    .addColumn('completed_at', 'date', (column) => column.notNull())
    .addColumn('next_training_at', 'date')
    .addColumn('created_at', 'timestamptz', (column) => column.notNull().defaultTo(sql`now()`))
    .execute()

  await db.schema
    .createTable('staffing_units')
    .addColumn('id', 'uuid', (column) => column.primaryKey())
    .addColumn('organization_id', 'uuid', (column) =>
      column.notNull().references('organizations.id').onDelete('cascade'),
    )
    .addColumn('reporting_period_id', 'uuid', (column) =>
      column.notNull().references('reporting_periods.id').onDelete('cascade'),
    )
    .addColumn('position_id', 'uuid', (column) => column.notNull().references('positions.id').onDelete('restrict'))
    .addColumn('planned_units', 'numeric', (column) => column.notNull().defaultTo(0))
    .addColumn('occupied_units', 'numeric', (column) => column.notNull().defaultTo(0))
    .addColumn('vacancy_units', 'numeric', (column) => column.notNull().defaultTo(0))
    .addColumn('part_time_units', 'numeric', (column) => column.notNull().defaultTo(0))
    .addColumn('created_at', 'timestamptz', (column) => column.notNull().defaultTo(sql`now()`))
    .execute()

  await db.schema
    .createTable('indicator_values')
    .addColumn('id', 'uuid', (column) => column.primaryKey())
    .addColumn('organization_id', 'uuid', (column) =>
      column.notNull().references('organizations.id').onDelete('cascade'),
    )
    .addColumn('reporting_period_id', 'uuid', (column) =>
      column.notNull().references('reporting_periods.id').onDelete('cascade'),
    )
    .addColumn('code', 'varchar(128)', (column) => column.notNull())
    .addColumn('value', 'numeric', (column) => column.notNull())
    .addColumn('calculated_at', 'timestamptz', (column) => column.notNull().defaultTo(sql`now()`))
    .execute()

  await db.schema
    .createTable('risk_rules')
    .addColumn('id', 'uuid', (column) => column.primaryKey())
    .addColumn('code', 'varchar(128)', (column) => column.notNull().unique())
    .addColumn('name', 'varchar(255)', (column) => column.notNull())
    .addColumn('description', 'text')
    .addColumn('metric_code', 'varchar(128)', (column) => column.notNull())
    .addColumn('operator', 'varchar(16)', (column) => column.notNull())
    .addColumn('threshold', 'numeric', (column) => column.notNull())
    .addColumn('severity', 'varchar(32)', (column) => column.notNull())
    .addColumn('is_active', 'boolean', (column) => column.notNull().defaultTo(true))
    .execute()

  await db.schema
    .createTable('risk_events')
    .addColumn('id', 'uuid', (column) => column.primaryKey())
    .addColumn('organization_id', 'uuid', (column) =>
      column.notNull().references('organizations.id').onDelete('cascade'),
    )
    .addColumn('reporting_period_id', 'uuid', (column) =>
      column.references('reporting_periods.id').onDelete('set null'),
    )
    .addColumn('risk_rule_id', 'uuid', (column) => column.references('risk_rules.id').onDelete('set null'))
    .addColumn('code', 'varchar(128)', (column) => column.notNull())
    .addColumn('title', 'varchar(255)', (column) => column.notNull())
    .addColumn('metric_value', 'numeric', (column) => column.notNull())
    .addColumn('status', 'varchar(32)', (column) => column.notNull())
    .addColumn('detected_at', 'timestamptz', (column) => column.notNull().defaultTo(sql`now()`))
    .execute()

  await db.schema
    .createTable('audit_logs')
    .addColumn('id', 'uuid', (column) => column.primaryKey())
    .addColumn('user_id', 'uuid', (column) => column.references('users.id').onDelete('set null'))
    .addColumn('entity_type', 'varchar(128)', (column) => column.notNull())
    .addColumn('entity_id', 'text', (column) => column.notNull())
    .addColumn('action', 'varchar(64)', (column) => column.notNull())
    .addColumn('before_json', 'jsonb')
    .addColumn('after_json', 'jsonb')
    .addColumn('created_at', 'timestamptz', (column) => column.notNull().defaultTo(sql`now()`))
    .execute()

  await db.schema
    .createIndex('employees_organization_id_idx')
    .on('employees')
    .column('organization_id')
    .execute()

  await db.schema
    .createIndex('employees_position_id_idx')
    .on('employees')
    .column('position_id')
    .execute()

  await db.schema
    .createIndex('employee_attestations_employee_id_idx')
    .on('employee_attestations')
    .column('employee_id')
    .execute()

  await db.schema
    .createIndex('employee_attestations_category_code_idx')
    .on('employee_attestations')
    .column('category_code')
    .execute()

  await db.schema
    .createIndex('employee_trainings_employee_id_idx')
    .on('employee_trainings')
    .column('employee_id')
    .execute()

  await db.schema
    .createIndex('staffing_units_organization_period_idx')
    .on('staffing_units')
    .columns(['organization_id', 'reporting_period_id'])
    .execute()

  await db.schema
    .createIndex('organization_submissions_reporting_period_id_idx')
    .on('organization_submissions')
    .column('reporting_period_id')
    .execute()

  await db.schema
    .createIndex('user_organizations_organization_id_idx')
    .on('user_organizations')
    .column('organization_id')
    .execute()

  await db.schema
    .createIndex('auth_sessions_user_id_idx')
    .on('auth_sessions')
    .column('user_id')
    .execute()

  await db.schema
    .createIndex('auth_sessions_expires_at_idx')
    .on('auth_sessions')
    .column('expires_at')
    .execute()

  await db.schema
    .createIndex('audit_logs_entity_lookup_idx')
    .on('audit_logs')
    .columns(['entity_type', 'entity_id', 'created_at'])
    .execute()
}

export const down = async (db: Kysely<Database>) => {
  await db.schema.dropTable('audit_logs').ifExists().execute()
  await db.schema.dropTable('risk_events').ifExists().execute()
  await db.schema.dropTable('risk_rules').ifExists().execute()
  await db.schema.dropTable('indicator_values').ifExists().execute()
  await db.schema.dropTable('staffing_units').ifExists().execute()
  await db.schema.dropTable('employee_trainings').ifExists().execute()
  await db.schema.dropTable('employee_attestations').ifExists().execute()
  await db.schema.dropTable('employee_educations').ifExists().execute()
  await db.schema.dropTable('employees').ifExists().execute()
  await db.schema.dropTable('organization_submissions').ifExists().execute()
  await db.schema.dropTable('reporting_periods').ifExists().execute()
  await db.schema.dropTable('auth_sessions').ifExists().execute()
  await db.schema.dropTable('user_organization_roles').ifExists().execute()
  await db.schema.dropTable('user_organizations').ifExists().execute()
  await db.schema.dropTable('role_permissions').ifExists().execute()
  await db.schema.dropTable('user_global_roles').ifExists().execute()
  await db.schema.dropTable('users').ifExists().execute()
  await db.schema.dropTable('organizations').ifExists().execute()
  await db.schema.dropTable('positions').ifExists().execute()
  await db.schema.dropTable('specialties').ifExists().execute()
  await db.schema.dropTable('education_types').ifExists().execute()
  await db.schema.dropTable('qualification_categories').ifExists().execute()
  await db.schema.dropTable('organization_types').ifExists().execute()
  await db.schema.dropTable('roles').ifExists().execute()
}
