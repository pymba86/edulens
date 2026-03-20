import { allPermissionCodes } from '@edulens/shared'

import { createDb } from './client.js'

export const runSeed = async () => {
  const db = createDb()

  try {
    const roleIds = {
      admin: 'a1111111-1111-1111-1111-111111111111',
      organizationOperator: 'a2222222-2222-2222-2222-222222222222',
      committeeSpecialist: 'a3333333-3333-3333-3333-333333333333',
    }

    await db
      .deleteFrom('users')
      .where('email', 'in', [
        'admin@edulens.local',
        'committee@edulens.local',
        'school1@edulens.local',
        'kindergarten1@edulens.local',
      ])
      .execute()

    await db
      .deleteFrom('roles')
      .where('code', 'in', [
        'admin',
        'organization_operator',
        'committee_specialist',
      ])
      .execute()

    await db
      .insertInto('roles')
      .values([
        {
          id: roleIds.admin,
          code: 'admin',
          name: 'Администратор',
          description: 'Системная роль с полным доступом ко всем разделам приложения',
          is_system: true,
          role_type: 'global',
        },
        {
          id: roleIds.organizationOperator,
          code: 'organization_operator',
          name: 'Оператор организации',
          description: 'Заполняет и отправляет кадровые данные закрепленных организаций',
          is_system: false,
          role_type: 'organization',
        },
        {
          id: roleIds.committeeSpecialist,
          code: 'committee_specialist',
          name: 'Специалист комитета',
          description: 'Просматривает сводные данные, отчеты и проверяет отправки организаций',
          is_system: false,
          role_type: 'global',
        },
      ])
      .onConflict((operation) => operation.column('code').doNothing())
      .execute()

    const rolePermissionCodes = {
      admin: [...allPermissionCodes],
      organizationOperator: [
        'references_read_current',
        'organizations_read_current',
        'employees_read_current',
        'employees_manage_current',
        'staffing_read_current',
        'staffing_manage_current',
        'monitoring_read_current',
        'reports_read_current',
        'reports_export_current',
        'reporting_periods_read_current',
        'reporting_periods_submit_current',
        'audit_read_current',
      ],
      committeeSpecialist: [
        'references_read_all',
        'organizations_read_all',
        'employees_read_all',
        'staffing_read_all',
        'monitoring_read_all',
        'reports_read_all',
        'reports_export_all',
        'reporting_periods_read_all',
        'reporting_periods_manage_all',
        'reporting_periods_review_all',
        'audit_read_all',
      ],
    } as const

    await db
      .insertInto('role_permissions')
      .values(
        Object.entries(rolePermissionCodes).flatMap(([roleKey, permissionCodes]) =>
          permissionCodes.map((permissionCode) => ({
            role_id: roleIds[roleKey as keyof typeof roleIds],
            permission_code: permissionCode,
          })),
        ),
      )
      .execute()

    const typeIds = {
      school: 'b1111111-1111-1111-1111-111111111111',
      kindergarten: 'b2222222-2222-2222-2222-222222222222',
      supplementary: 'b3333333-3333-3333-3333-333333333333',
    }

    await db
      .insertInto('organization_types')
      .values([
        {
          id: typeIds.school,
          code: 'school',
          name: 'Школа',
        },
        {
          id: typeIds.kindergarten,
          code: 'kindergarten',
          name: 'Детский сад',
        },
        {
          id: typeIds.supplementary,
          code: 'supplementary',
          name: 'Дополнительное образование',
        },
      ])
      .onConflict((operation) => operation.column('code').doNothing())
      .execute()

    const positionIds = {
      teacher: 'c1111111-1111-1111-1111-111111111111',
      educator: 'c2222222-2222-2222-2222-222222222222',
      principal: 'c3333333-3333-3333-3333-333333333333',
    }

    await db
      .insertInto('positions')
      .values([
        {
          id: positionIds.teacher,
          code: 'teacher',
          name: 'Учитель',
          is_pedagogical: true,
        },
        {
          id: positionIds.educator,
          code: 'educator',
          name: 'Воспитатель',
          is_pedagogical: true,
        },
        {
          id: positionIds.principal,
          code: 'principal',
          name: 'Директор',
          is_pedagogical: false,
        },
      ])
      .onConflict((operation) => operation.column('code').doNothing())
      .execute()

    const specialtyIds = {
      math: 'd1111111-1111-1111-1111-111111111111',
      preschool: 'd2222222-2222-2222-2222-222222222222',
    }

    await db
      .insertInto('specialties')
      .values([
        {
          id: specialtyIds.math,
          code: 'math',
          name: 'Математика',
        },
        {
          id: specialtyIds.preschool,
          code: 'preschool',
          name: 'Дошкольное образование',
        },
      ])
      .onConflict((operation) => operation.column('code').doNothing())
      .execute()

    const qualificationCategoryIds = {
      first: 'ca111111-1111-1111-1111-111111111111',
      highest: 'ca222222-2222-2222-2222-222222222222',
      none: 'ca333333-3333-3333-3333-333333333333',
    }

    await db
      .insertInto('qualification_categories')
      .values([
        {
          id: qualificationCategoryIds.first,
          code: 'first',
          name: 'Первая категория',
        },
        {
          id: qualificationCategoryIds.highest,
          code: 'highest',
          name: 'Высшая категория',
        },
        {
          id: qualificationCategoryIds.none,
          code: 'none',
          name: 'Без категории',
        },
      ])
      .onConflict((operation) => operation.column('code').doNothing())
      .execute()

    const educationTypeIds = {
      higher: 'ed111111-1111-1111-1111-111111111111',
      secondaryProfessional: 'ed222222-2222-2222-2222-222222222222',
      secondaryGeneral: 'ed333333-3333-3333-3333-333333333333',
    }

    await db
      .insertInto('education_types')
      .values([
        {
          id: educationTypeIds.higher,
          code: 'higher',
          name: 'Высшее образование',
        },
        {
          id: educationTypeIds.secondaryProfessional,
          code: 'secondary_professional',
          name: 'Среднее профессиональное образование',
        },
        {
          id: educationTypeIds.secondaryGeneral,
          code: 'secondary_general',
          name: 'Среднее общее образование',
        },
      ])
      .onConflict((operation) => operation.column('code').doNothing())
      .execute()

    const organizationIds = {
      school1: 'e1111111-1111-1111-1111-111111111111',
      kindergarten1: 'e2222222-2222-2222-2222-222222222222',
      supplementary1: 'e3333333-3333-3333-3333-333333333333',
    }

    await db
      .insertInto('organizations')
      .values([
        {
          id: organizationIds.school1,
          name: 'МБОУ СОШ №1',
          short_name: 'СОШ №1',
          organization_type_id: typeIds.school,
          locality: 'Ханты-Мансийск',
          address: 'ул. Центральная, 1',
          is_active: true,
        },
        {
          id: organizationIds.kindergarten1,
          name: 'МБДОУ Детский сад "Ромашка"',
          short_name: 'ДС "Ромашка"',
          organization_type_id: typeIds.kindergarten,
          locality: 'Шапша',
          address: 'ул. Лесная, 7',
          is_active: true,
        },
        {
          id: organizationIds.supplementary1,
          name: 'МБУ ДО Центр творчества',
          short_name: 'Центр творчества',
          organization_type_id: typeIds.supplementary,
          locality: 'Горноправдинск',
          address: 'ул. Школьная, 15',
          is_active: true,
        },
      ])
      .onConflict((operation) => operation.column('id').doNothing())
      .execute()

    const reportingPeriodIds = {
      q4_2025: 'f0000000-0000-0000-0000-000000000001',
      q1_2026: 'f1111111-1111-1111-1111-111111111111',
    }

    await db
      .insertInto('reporting_periods')
      .values([
        {
          id: reportingPeriodIds.q4_2025,
          name: '2025-Q4',
          date_from: '2025-10-01',
          date_to: '2025-12-31',
          status: 'approved',
        },
        {
          id: reportingPeriodIds.q1_2026,
          name: '2026-Q1',
          date_from: '2026-01-01',
          date_to: '2026-03-31',
          status: 'draft',
        },
      ])
      .onConflict((operation) => operation.column('id').doNothing())
      .execute()

    const userIds = {
      admin: 'a4444444-4444-4444-4444-444444444444',
      committee: 'a5555555-5555-5555-5555-555555555555',
      schoolOperator: 'a6666666-6666-6666-6666-666666666666',
      kindergartenOperator: 'a7777777-7777-7777-7777-777777777777',
    }

    await db
      .insertInto('users')
      .values([
        {
          id: userIds.admin,
          email: 'admin@edulens.local',
          password_hash: 'plain:admin123',
          full_name: 'Администратор EduLens',
          is_active: true,
        },
        {
          id: userIds.committee,
          email: 'committee@edulens.local',
          password_hash: 'plain:committee123',
          full_name: 'Специалист комитета',
          is_active: true,
        },
        {
          id: userIds.schoolOperator,
          email: 'school1@edulens.local',
          password_hash: 'plain:school123',
          full_name: 'Оператор СОШ №1',
          is_active: true,
        },
        {
          id: userIds.kindergartenOperator,
          email: 'kindergarten1@edulens.local',
          password_hash: 'plain:kindergarten123',
          full_name: 'Оператор ДС "Ромашка"',
          is_active: true,
        },
      ])
      .execute()

    await db
      .insertInto('user_global_roles')
      .values([
        {
          user_id: userIds.admin,
          role_id: roleIds.admin,
        },
        {
          user_id: userIds.committee,
          role_id: roleIds.committeeSpecialist,
        },
      ])
      .execute()

    await db
      .insertInto('user_organizations')
      .values([
        {
          user_id: userIds.schoolOperator,
          organization_id: organizationIds.school1,
        },
        {
          user_id: userIds.schoolOperator,
          organization_id: organizationIds.supplementary1,
        },
        {
          user_id: userIds.kindergartenOperator,
          organization_id: organizationIds.kindergarten1,
        },
      ])
      .execute()

    await db
      .insertInto('user_organization_roles')
      .values([
        {
          user_id: userIds.schoolOperator,
          organization_id: organizationIds.school1,
          role_id: roleIds.organizationOperator,
        },
        {
          user_id: userIds.schoolOperator,
          organization_id: organizationIds.supplementary1,
          role_id: roleIds.organizationOperator,
        },
        {
          user_id: userIds.kindergartenOperator,
          organization_id: organizationIds.kindergarten1,
          role_id: roleIds.organizationOperator,
        },
      ])
      .execute()

    const employeeIds = {
      schoolTeacherSenior: '11111111-1111-1111-1111-111111111111',
      schoolTeacherYoung: '22222222-2222-2222-2222-222222222222',
      schoolPrincipal: '33333333-3333-3333-3333-333333333333',
      kindergartenSenior: '44444444-4444-4444-4444-444444444444',
      kindergartenEducator: '55555555-5555-5555-5555-555555555555',
    }

    await db
      .insertInto('employees')
      .values([
        {
          id: employeeIds.schoolTeacherSenior,
          organization_id: organizationIds.school1,
          last_name: 'Иванова',
          first_name: 'Марина',
          middle_name: 'Петровна',
          birth_date: '1968-03-21',
          employment_date: '2001-09-01',
          dismissal_date: null,
          position_id: positionIds.teacher,
          specialty_id: specialtyIds.math,
          rate: 1,
          workload_hours: 18,
          is_part_time: false,
        },
        {
          id: employeeIds.schoolTeacherYoung,
          organization_id: organizationIds.school1,
          last_name: 'Смирнов',
          first_name: 'Алексей',
          middle_name: 'Игоревич',
          birth_date: '1999-07-16',
          employment_date: '2023-09-01',
          dismissal_date: null,
          position_id: positionIds.teacher,
          specialty_id: specialtyIds.math,
          rate: 1,
          workload_hours: 20,
          is_part_time: false,
        },
        {
          id: employeeIds.schoolPrincipal,
          organization_id: organizationIds.school1,
          last_name: 'Кузнецов',
          first_name: 'Игорь',
          middle_name: 'Анатольевич',
          birth_date: '1975-11-11',
          employment_date: '2018-08-20',
          dismissal_date: null,
          position_id: positionIds.principal,
          specialty_id: null,
          rate: 1,
          workload_hours: 0,
          is_part_time: false,
        },
        {
          id: employeeIds.kindergartenSenior,
          organization_id: organizationIds.kindergarten1,
          last_name: 'Павлова',
          first_name: 'Елена',
          middle_name: 'Сергеевна',
          birth_date: '1965-02-14',
          employment_date: '1998-04-12',
          dismissal_date: null,
          position_id: positionIds.educator,
          specialty_id: specialtyIds.preschool,
          rate: 1,
          workload_hours: 36,
          is_part_time: false,
        },
        {
          id: employeeIds.kindergartenEducator,
          organization_id: organizationIds.kindergarten1,
          last_name: 'Попова',
          first_name: 'Анна',
          middle_name: 'Викторовна',
          birth_date: '1988-09-09',
          employment_date: '2016-01-15',
          dismissal_date: null,
          position_id: positionIds.educator,
          specialty_id: specialtyIds.preschool,
          rate: 0.75,
          workload_hours: 24,
          is_part_time: true,
        },
      ])
      .onConflict((operation) => operation.column('id').doNothing())
      .execute()

    await db
      .insertInto('employee_attestations')
      .values([
        {
          id: '61111111-1111-1111-1111-111111111111',
          employee_id: employeeIds.schoolTeacherSenior,
          category_code: 'highest',
          attested_at: '2020-02-01',
          next_attestation_at: '2025-02-01',
          status: 'expired',
          document_name: 'Приказ №12',
        },
        {
          id: '62222222-2222-2222-2222-222222222222',
          employee_id: employeeIds.schoolTeacherYoung,
          category_code: 'first',
          attested_at: '2024-02-01',
          next_attestation_at: '2029-02-01',
          status: 'active',
          document_name: 'Приказ №45',
        },
        {
          id: '63333333-3333-3333-3333-333333333333',
          employee_id: employeeIds.kindergartenSenior,
          category_code: 'first',
          attested_at: '2019-05-01',
          next_attestation_at: '2024-05-01',
          status: 'expired',
          document_name: 'Приказ №7',
        },
      ])
      .onConflict((operation) => operation.column('id').doNothing())
      .execute()

    await db
      .insertInto('employee_trainings')
      .values([
        {
          id: '71111111-1111-1111-1111-111111111111',
          employee_id: employeeIds.schoolTeacherSenior,
          program_name: 'Современные методики преподавания математики',
          provider_name: 'Институт развития образования',
          hours: 72,
          completed_at: '2022-01-15',
          next_training_at: '2025-01-15',
        },
        {
          id: '72222222-2222-2222-2222-222222222222',
          employee_id: employeeIds.schoolTeacherYoung,
          program_name: 'Цифровые инструменты учителя',
          provider_name: 'ИРО ХМАО',
          hours: 36,
          completed_at: '2025-09-10',
          next_training_at: '2028-09-10',
        },
        {
          id: '73333333-3333-3333-3333-333333333333',
          employee_id: employeeIds.kindergartenSenior,
          program_name: 'Современное дошкольное образование',
          provider_name: 'Педагогический центр',
          hours: 72,
          completed_at: '2021-03-20',
          next_training_at: '2024-03-20',
        },
      ])
      .onConflict((operation) => operation.column('id').doNothing())
      .execute()

    await db
      .insertInto('staffing_units')
      .values([
        {
          id: '81111111-1111-1111-1111-111111111111',
          organization_id: organizationIds.school1,
          reporting_period_id: reportingPeriodIds.q4_2025,
          position_id: positionIds.teacher,
          planned_units: 10,
          occupied_units: 9,
          vacancy_units: 1,
          part_time_units: 1,
        },
        {
          id: '82222222-2222-2222-2222-222222222222',
          organization_id: organizationIds.school1,
          reporting_period_id: reportingPeriodIds.q1_2026,
          position_id: positionIds.teacher,
          planned_units: 10,
          occupied_units: 8,
          vacancy_units: 2,
          part_time_units: 1,
        },
        {
          id: '83333333-3333-3333-3333-333333333333',
          organization_id: organizationIds.kindergarten1,
          reporting_period_id: reportingPeriodIds.q4_2025,
          position_id: positionIds.educator,
          planned_units: 8,
          occupied_units: 6,
          vacancy_units: 2,
          part_time_units: 1,
        },
        {
          id: '84444444-4444-4444-4444-444444444444',
          organization_id: organizationIds.kindergarten1,
          reporting_period_id: reportingPeriodIds.q1_2026,
          position_id: positionIds.educator,
          planned_units: 8,
          occupied_units: 5,
          vacancy_units: 3,
          part_time_units: 1,
        },
        {
          id: '85555555-5555-5555-5555-555555555555',
          organization_id: organizationIds.supplementary1,
          reporting_period_id: reportingPeriodIds.q4_2025,
          position_id: positionIds.teacher,
          planned_units: 4,
          occupied_units: 2,
          vacancy_units: 2,
          part_time_units: 0,
        },
        {
          id: '86666666-6666-6666-6666-666666666666',
          organization_id: organizationIds.supplementary1,
          reporting_period_id: reportingPeriodIds.q1_2026,
          position_id: positionIds.teacher,
          planned_units: 4,
          occupied_units: 0,
          vacancy_units: 4,
          part_time_units: 0,
        },
      ])
      .onConflict((operation) => operation.column('id').doNothing())
      .execute()

    await db
      .insertInto('organization_submissions')
      .values([
        {
          id: '91111111-1111-1111-1111-111111111111',
          organization_id: organizationIds.school1,
          reporting_period_id: reportingPeriodIds.q1_2026,
          status: 'approved',
          submitted_at: new Date('2026-03-10T10:00:00Z'),
          approved_at: new Date('2026-03-12T08:30:00Z'),
          approved_by: userIds.committee,
          comment: 'Проверено без замечаний',
        },
        {
          id: '92222222-2222-2222-2222-222222222222',
          organization_id: organizationIds.kindergarten1,
          reporting_period_id: reportingPeriodIds.q1_2026,
          status: 'submitted',
          submitted_at: new Date('2026-03-15T12:00:00Z'),
          approved_at: null,
          approved_by: null,
          comment: null,
        },
      ])
      .onConflict((operation) => operation.column('id').doNothing())
      .execute()

    await db
      .insertInto('risk_rules')
      .values([
        {
          id: '99999999-1111-1111-1111-111111111111',
          code: 'low_staffing',
          name: 'Низкая укомплектованность',
          description: 'Укомплектованность ниже 80%',
          metric_code: 'staffing_rate',
          operator: '<',
          threshold: 80,
          severity: 'critical',
          is_active: true,
        },
        {
          id: '99999999-1222-2222-2222-222222222222',
          code: 'high_vacancy',
          name: 'Высокая доля вакансий',
          description: 'Доля вакансий превышает 20%',
          metric_code: 'vacancy_rate',
          operator: '>',
          threshold: 20,
          severity: 'warning',
          is_active: true,
        },
        {
          id: '99999999-1333-3333-3333-333333333333',
          code: 'no_young_teachers',
          name: 'Нет молодых педагогов',
          description: 'В организации нет педагогов младше порогового возраста',
          metric_code: 'young_teachers_rate',
          operator: '=',
          threshold: 0,
          severity: 'warning',
          is_active: true,
        },
        {
          id: '99999999-2222-2222-2222-222222222222',
          code: 'aging_staff',
          name: 'Старение кадров',
          description: 'Доля педагогов старшей возрастной группы превышает 40%',
          metric_code: 'senior_teachers_rate',
          operator: '>',
          threshold: 40,
          severity: 'warning',
          is_active: true,
        },
        {
          id: '99999999-2444-4444-4444-444444444444',
          code: 'overdue_attestations',
          name: 'Просроченные аттестации',
          description: 'Есть сотрудники с просроченной аттестацией',
          metric_code: 'overdue_attestations',
          operator: '>',
          threshold: 0,
          severity: 'warning',
          is_active: true,
        },
        {
          id: '99999999-2555-5555-5555-555555555555',
          code: 'overdue_trainings',
          name: 'Просроченное повышение квалификации',
          description: 'Есть сотрудники с просроченным повышением квалификации',
          metric_code: 'overdue_trainings',
          operator: '>',
          threshold: 0,
          severity: 'warning',
          is_active: true,
        },
      ])
      .onConflict((operation) => operation.column('code').doNothing())
      .execute()

    console.log('Seed completed')
  } finally {
    await db.destroy()
  }
}
