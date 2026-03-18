import type { DB, NewOrganizationRow, OrganizationPatch } from '../db/index.js'

export const createOrganizationQueries = (db: DB) => {
  const list = () =>
    db
      .selectFrom('organizations')
      .innerJoin('organization_types', 'organization_types.id', 'organizations.organization_type_id')
      .select([
        'organizations.id as id',
        'organizations.name as name',
        'organizations.short_name as shortName',
        'organizations.organization_type_id as organizationTypeId',
        'organizations.locality as locality',
        'organizations.address as address',
        'organizations.is_active as isActive',
        'organizations.created_at as createdAt',
        'organizations.updated_at as updatedAt',
        'organization_types.name as typeName',
      ])
      .orderBy('organizations.name asc')
      .execute()

  const findById = (id: string) =>
    db
      .selectFrom('organizations')
      .innerJoin('organization_types', 'organization_types.id', 'organizations.organization_type_id')
      .select([
        'organizations.id as id',
        'organizations.name as name',
        'organizations.short_name as shortName',
        'organizations.organization_type_id as organizationTypeId',
        'organizations.locality as locality',
        'organizations.address as address',
        'organizations.is_active as isActive',
        'organizations.created_at as createdAt',
        'organizations.updated_at as updatedAt',
        'organization_types.name as typeName',
      ])
      .where('organizations.id', '=', id)
      .executeTakeFirst()

  const create = (payload: NewOrganizationRow) =>
    db
      .insertInto('organizations')
      .values(payload)
      .returningAll()
      .executeTakeFirstOrThrow()

  const update = (id: string, payload: OrganizationPatch) =>
    db
      .updateTable('organizations')
      .set(payload)
      .where('id', '=', id)
      .returningAll()
      .executeTakeFirst()

  const listTypes = () =>
    db
      .selectFrom('organization_types')
      .select([
        'id as value',
        'name as label',
      ])
      .orderBy('name asc')
      .execute()

  return {
    list,
    findById,
    create,
    update,
    listTypes,
  }
}
