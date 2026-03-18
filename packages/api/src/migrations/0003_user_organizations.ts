import { sql, type Kysely } from 'kysely'

import type { Database } from '../db/types.js'

export const up = async (db: Kysely<Database>) => {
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

  await sql`
    insert into user_organizations (user_id, organization_id)
    select id, organization_id
    from users
    where organization_id is not null
    on conflict (user_id, organization_id) do nothing
  `.execute(db)
}

export const down = async (db: Kysely<Database>) => {
  await db.schema.dropTable('user_organizations').ifExists().execute()
}
