import { Migrator } from 'kysely'

import { createDb } from './client.js'
import { migrations } from '../migrations/index.js'

export const runMigrations = async () => {
  const db = createDb()

  try {
    const migrator = new Migrator({
      db,
      provider: {
        getMigrations: async () => migrations,
      },
    })

    const { error, results } = await migrator.migrateToLatest()

    for (const result of results ?? []) {
      const status = result.status === 'Success' ? 'migrated' : result.status.toLowerCase()
      console.log(`${result.migrationName}: ${status}`)
    }

    if (error) {
      throw error
    }
  } finally {
    await db.destroy()
  }
}
