import { AuthConfig, loadAuthConfig } from "./env/auth.js";
import { createDb } from "./db/client.js";
import { loadServerConfig } from "./env/server.js";
import { createAuditLibrary } from "./libraries/audit.js";
import { createAuthLibrary } from "./libraries/auth.js";
import { createEmployeeRecordLibrary } from "./libraries/employee-records.js";
import { createEmployeeLibrary } from "./libraries/employees.js";
import { createMonitoringLibrary } from "./libraries/monitoring.js";
import { createOrganizationLibrary } from "./libraries/organizations.js";
import { createRbacLibrary } from "./libraries/rbac.js";
import { createReferenceLibrary } from "./libraries/references.js";
import { createReportingPeriodLibrary } from "./libraries/reporting-periods.js";
import { createReportLibrary } from "./libraries/reports.js";
import { createStaffingLibrary } from "./libraries/staffing.js";
import { createUserLibrary } from "./libraries/users.js";
import { createAuditQueries } from "./queries/audit.js";
import { createEmployeeRecordQueries } from "./queries/employee-records.js";
import { createEmployeeQueries } from "./queries/employees.js";
import { createMonitoringQueries } from "./queries/monitoring.js";
import { createOrganizationQueries } from "./queries/organizations.js";
import { createRbacQueries } from "./queries/rbac.js";
import { createReportingPeriodQueries } from "./queries/reporting-periods.js";
import { createReferenceQueries } from "./queries/references.js";
import { createSessionQueries } from "./queries/sessions.js";
import { createStaffingQueries } from "./queries/staffing.js";
import { createUserQueries } from "./queries/users.js";

import type { DB } from "./db/index.js";
import { loadDatabaseConfig } from "./env/database.js";

export type Queries = ReturnType<typeof createQueries>;

export const createQueries = (db: DB) => {
  const audit = createAuditQueries(db);
  const sessions = createSessionQueries(db);
  const users = createUserQueries(db);
  const organizations = createOrganizationQueries(db);
  const employees = createEmployeeQueries(db);
  const employeeRecords = createEmployeeRecordQueries(db);
  const monitoring = createMonitoringQueries(db);
  const rbac = createRbacQueries(db);
  const references = createReferenceQueries(db);
  const reportingPeriods = createReportingPeriodQueries(db);
  const staffing = createStaffingQueries(db);

  return {
    audit,
    sessions,
    users,
    organizations,
    employees,
    employeeRecords,
    monitoring,
    rbac,
    references,
    reportingPeriods,
    staffing,
  };
};

export type Libraries = ReturnType<typeof createLibraries>;

export const createLibraries = (options: {
  queries: Queries;
  authConfig: AuthConfig;
}) => {
  const audit = createAuditLibrary({
    queries: options.queries,
  });
  const auth = createAuthLibrary({
    queries: options.queries,
    sessionTtlMs: options.authConfig.sessionTtlMs,
  });
  const organizations = createOrganizationLibrary({
    queries: options.queries,
    audit,
  });
  const rbac = createRbacLibrary({
    queries: options.queries,
    audit,
  });
  const employees = createEmployeeLibrary({
    queries: options.queries,
    audit,
  });
  const employeeRecords = createEmployeeRecordLibrary({
    queries: options.queries,
    audit,
  });
  const monitoring = createMonitoringLibrary({
    queries: options.queries,
  });
  const references = createReferenceLibrary({
    queries: options.queries,
    audit,
  });
  const reportingPeriods = createReportingPeriodLibrary({
    queries: options.queries,
    audit,
  });
  const staffing = createStaffingLibrary({
    queries: options.queries,
    audit,
  });
  const users = createUserLibrary({
    queries: options.queries,
    audit,
  });

  const reports = createReportLibrary({
    monitoring,
  });

  return {
    audit,
    auth,
    monitoring,
    organizations,
    employees,
    employeeRecords,
    rbac,
    references,
    reportingPeriods,
    reports,
    staffing,
    users,
  };
};

export const createDeps = () => {
  const authConfig = loadAuthConfig();
  const databaseConfig = loadDatabaseConfig();
  const serverConfig = loadServerConfig();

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
    serverConfig,
    queries,
    libraries,
  };
};

export type AppDeps = ReturnType<typeof createDeps>;
