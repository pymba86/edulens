import type { CommandModule } from 'yargs'

import { runSeed } from '../db/index.js'
import type { CliArguments } from '../types/cli.js'

export const seedCommand: CommandModule<CliArguments, CliArguments> = {
  command: 'seed',
  describe: 'Run demo seed data',
  handler: async () => {
    await runSeed()
  },
}
