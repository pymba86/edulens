import type { CommandModule } from 'yargs'

import { runMigrations } from '../db/index.js'

export const migrateCommand: CommandModule = {
  command: 'migrate',
  describe: 'Run database migrations',
  handler: async () => {
    await runMigrations()
  },
}
