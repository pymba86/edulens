import type { CommandModule } from 'yargs'

import { runSeed } from '../db/index.js'

export const seedCommand: CommandModule = {
  command: 'seed',
  describe: 'Run demo seed data',
  handler: async () => {
    await runSeed()
  },
}
