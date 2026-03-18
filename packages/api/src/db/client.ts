import { Kysely, PostgresDialect } from "kysely";
import { Pool } from "pg";

import { loadDatabaseConfig } from "../env/database.js";

import type { DatabaseConfig } from "../env/database.js";
import type { Database } from "./types.js";

export type { DB } from "./types.js";

export const createDb = (config: DatabaseConfig = loadDatabaseConfig()) => {
  const { host, port, user, database, password, poolSize } = config;

  return new Kysely<Database>({
    dialect: new PostgresDialect({
      pool: new Pool({
        host,
        port,
        user,
        database,
        password,
        max: poolSize,
      }),
    }),
  });
};
