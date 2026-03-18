import dotenv from 'dotenv'
import path from 'node:path'
import process from 'node:process'
import yargs from 'yargs'
import { hideBin } from 'yargs/helpers'

import { migrateCommand, seedCommand, serverCommand } from './commands/index.js'

const resolveEnvPath = (envFilePath: string) =>
  path.isAbsolute(envFilePath) ? envFilePath : path.resolve(process.cwd(), envFilePath)

void yargs(hideBin(process.argv))
  .scriptName('edulens')
  .option('env', {
    alias: ['env-file'],
    describe: 'The path to your .env file',
    type: 'string',
    default: '.env',
  })
  .middleware((args) => {
    const env = typeof args.env === 'string' ? args.env : '.env'

    dotenv.config({
      path: resolveEnvPath(env),
    })
  })
  .command(serverCommand)
  .command(migrateCommand)
  .command(seedCommand)
  .demandCommand(1, 'You need at least one command before moving on')
  .showHelpOnFail(false, 'Specify --help for available options')
  .strict()
  .parseAsync()
  .catch((error: unknown) => {
    console.error(error)
    process.exit(1)
  })
