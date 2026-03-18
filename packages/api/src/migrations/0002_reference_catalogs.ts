import { sql, type Kysely } from 'kysely'

import type { Database } from '../db/types.js'

export const up = async (db: Kysely<Database>) => {
  await db.schema
    .createTable('qualification_categories')
    .addColumn('id', 'varchar(64)', (column) => column.primaryKey())
    .addColumn('code', 'varchar(64)', (column) => column.notNull().unique())
    .addColumn('name', 'varchar(255)', (column) => column.notNull())
    .execute()

  await db.schema
    .createTable('education_types')
    .addColumn('id', 'varchar(64)', (column) => column.primaryKey())
    .addColumn('code', 'varchar(64)', (column) => column.notNull().unique())
    .addColumn('name', 'varchar(255)', (column) => column.notNull())
    .execute()

  await sql`
    insert into qualification_categories (id, code, name)
    select distinct category_code, category_code, category_code
    from employee_attestations
    where category_code is not null and category_code <> ''
    on conflict (code) do nothing
  `.execute(db)

  await sql`
    insert into education_types (id, code, name)
    select distinct education_level, education_level, education_level
    from employee_educations
    where education_level is not null and education_level <> ''
    on conflict (code) do nothing
  `.execute(db)
}

export const down = async (db: Kysely<Database>) => {
  await db.schema.dropTable('education_types').ifExists().execute()
  await db.schema.dropTable('qualification_categories').ifExists().execute()
}
