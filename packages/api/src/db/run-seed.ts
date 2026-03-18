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
      .insertInto('roles')
      .values([
        {
          id: roleIds.admin,
          code: 'admin',
          name: 'Администратор',
        },
        {
          id: roleIds.organizationOperator,
          code: 'organization_operator',
          name: 'Оператор организации',
        },
        {
          id: roleIds.committeeSpecialist,
          code: 'committee_specialist',
          name: 'Специалист комитета',
        },
      ])
      .onConflict((operation) => operation.column('code').doNothing())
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

    const organizationId = 'e1111111-1111-1111-1111-111111111111'

    await db
      .insertInto('organizations')
      .values({
        id: organizationId,
        name: 'МБОУ СОШ №1',
        short_name: 'СОШ №1',
        organization_type_id: typeIds.school,
        locality: 'Ханты-Мансийск',
        address: 'ул. Центральная, 1',
        is_active: true,
      })
      .onConflict((operation) => operation.column('id').doNothing())
      .execute()

    const reportingPeriodId = 'f1111111-1111-1111-1111-111111111111'

    await db
      .insertInto('reporting_periods')
      .values({
        id: reportingPeriodId,
        name: '2026-Q1',
        date_from: '2026-01-01',
        date_to: '2026-03-31',
        status: 'approved',
      })
      .onConflict((operation) => operation.column('id').doNothing())
      .execute()

    const adminUserId = 'a4444444-4444-4444-4444-444444444444'

    await db
      .insertInto('users')
      .values({
        id: adminUserId,
        email: 'admin@edulens.local',
        password_hash: 'plain:admin123',
        full_name: 'Администратор EduLens',
        organization_id: null,
        is_active: true,
      })
      .onConflict((operation) => operation.column('email').doNothing())
      .execute()

    await db
      .insertInto('user_roles')
      .values({
        user_id: adminUserId,
        role_id: roleIds.admin,
      })
      .onConflict((operation) => operation.columns(['user_id', 'role_id']).doNothing())
      .execute()

    console.log('Seed completed')
  } finally {
    await db.destroy()
  }
}
