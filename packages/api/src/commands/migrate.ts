import type { CommandModule } from 'yargs'

import { runMigrations } from '../db/index.js'
import type { CliArguments } from '../types/cli.js'

export const migrateCommand: CommandModule<CliArguments, CliArguments> = {
  command: 'migrate',
  describe: 'Run database migrations',
  handler: async () => {
    await runMigrations()
  },
}
