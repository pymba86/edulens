import type { DB } from '../db/client.js'

export const createReferenceQueries = (db: DB) => {
  const listPositions = () =>
    db
      .selectFrom('positions')
      .select([
        'id as value',
        'name as label',
      ])
      .orderBy('name asc')
      .execute()

  const listSpecialties = () =>
    db
      .selectFrom('specialties')
      .select([
        'id as value',
        'name as label',
      ])
      .orderBy('name asc')
      .execute()

  return {
    listPositions,
    listSpecialties,
  }
}

