import { AuthConfig, loadAuthConfig } from "./env/auth.js";
import { createDb } from "./db/client.js";
import { createAuthLibrary } from "./libraries/auth.js";
import { createEmployeeLibrary } from "./libraries/employees.js";
import { createMonitoringLibrary } from "./libraries/monitoring.js";
import { createOrganizationLibrary } from "./libraries/organizations.js";
import { createReferenceLibrary } from "./libraries/references.js";
import { createReportLibrary } from "./libraries/reports.js";
import { createEmployeeQueries } from "./queries/employees.js";
import { createMonitoringQueries } from "./queries/monitoring.js";
import { createOrganizationQueries } from "./queries/organizations.js";
import { createReferenceQueries } from "./queries/references.js";
import { createUserQueries } from "./queries/users.js";

import type { DB } from "./db/index.js";
import { loadDatabaseConfig } from "./env/database.js";

export type Queries = ReturnType<typeof createQueries>;

export const createQueries = (db: DB) => {
  const users = createUserQueries(db);
  const organizations = createOrganizationQueries(db);
  const employees = createEmployeeQueries(db);
  const monitoring = createMonitoringQueries(db);
  const references = createReferenceQueries(db);

  return {
    users,
    organizations,
    employees,
    monitoring,
    references,
  };
};

export type Libraries = ReturnType<typeof createLibraries>;

export const createLibraries = (options: {
  queries: Queries;
  authConfig: AuthConfig;
}) => {
  const auth = createAuthLibrary({
    queries: options.queries,
    jwtSecret: options.authConfig.jwtSecret,
  });
  const organizations = createOrganizationLibrary({
    queries: options.queries,
  });
  const employees = createEmployeeLibrary({
    queries: options.queries,
  });
  const monitoring = createMonitoringLibrary({
    queries: options.queries,
  });
  const references = createReferenceLibrary({
    queries: options.queries,
  });

  const reports = createReportLibrary({
    monitoring,
  });

  return {
    auth,
    monitoring,
    organizations,
    employees,
    references,
    reports,
  };
};

export const createDeps = () => {
  const authConfig = loadAuthConfig();
  const databaseConfig = loadDatabaseConfig();

  const db = createDb(databaseConfig);

  const queries = createQueries(db);

  const libraries = createLibraries({
    queries,
    authConfig,
  });

  return {
    db,
    authConfig,
    databaseConfig,
    queries,
    libraries,
  };
};

export type AppDeps = ReturnType<typeof createDeps>;
