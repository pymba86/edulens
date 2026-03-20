import { Hono } from "hono";
import { cors } from "hono/cors";

import type { AppBindings } from "./types/app.js";

import { AppDeps } from "./deps.js";
import { createAuthMiddleware } from "./middleware/auth.js";
import { handleAppError } from "./middleware/error-handler.js";
import { createRequestContextMiddleware } from "./middleware/request-context.js";
import { createAuthRoutes } from "./routes/auth.js";
import { createAuditRoutes } from "./routes/all/audit.js";
import { createEmployeeRoutes } from "./routes/all/employees.js";
import { createMonitoringRoutes } from "./routes/all/monitoring.js";
import { createOrganizationRoutes } from "./routes/all/organizations.js";
import { createReferenceRoutes } from "./routes/all/references.js";
import { createReportingPeriodRoutes } from "./routes/all/reporting-periods.js";
import { createReportRoutes } from "./routes/all/reports.js";
import { createRoleRoutes } from "./routes/all/roles.js";
import { createStaffingRoutes } from "./routes/all/staffing.js";
import { createUserRoutes } from "./routes/all/users.js";
import { createOrganizationAuditRoutes } from "./routes/org/audit.js";
import { createOrganizationEmployeeRoutes } from "./routes/org/employees.js";
import { createOrganizationMonitoringRoutes } from "./routes/org/monitoring.js";
import { createOrganizationRoutes as createOrganizationContextRoutes } from "./routes/org/organizations.js";
import { createOrganizationReferenceRoutes } from "./routes/org/references.js";
import { createOrganizationReportingPeriodRoutes } from "./routes/org/reporting-periods.js";
import { createOrganizationReportRoutes } from "./routes/org/reports.js";
import { createOrganizationStaffingRoutes } from "./routes/org/staffing.js";
import { jsonOk } from "./utils/response.js";
import {
  createBuiltWebHandlers,
  hasBuiltWebApp,
  isWebAssetRequest,
  shouldServeBuiltWebRequest,
} from "./utils/web.js";

export const createApp = (deps: AppDeps) => {
  const app = new Hono<AppBindings>();
  const authMiddleware = createAuthMiddleware({
    deps,
  });

  app.use("*", cors());
  app.use("*", createRequestContextMiddleware());

  app.get("/api/health", (c) =>
    jsonOk(c, {
      name: "EduLens API",
      status: "ok",
      requestId: c.get("requestId"),
    }),
  );

  app.route("/api/auth", createAuthRoutes(deps));

  app.use("/api/organizations", authMiddleware);
  app.use("/api/organizations/*", authMiddleware);
  app.use("/api/employees", authMiddleware);
  app.use("/api/employees/*", authMiddleware);
  app.use("/api/monitoring", authMiddleware);
  app.use("/api/monitoring/*", authMiddleware);
  app.use("/api/references", authMiddleware);
  app.use("/api/references/*", authMiddleware);
  app.use("/api/reports", authMiddleware);
  app.use("/api/reports/*", authMiddleware);
  app.use("/api/reporting-periods", authMiddleware);
  app.use("/api/reporting-periods/*", authMiddleware);
  app.use("/api/staffing", authMiddleware);
  app.use("/api/staffing/*", authMiddleware);
  app.use("/api/audit", authMiddleware);
  app.use("/api/audit/*", authMiddleware);
  app.use("/api/users", authMiddleware);
  app.use("/api/users/*", authMiddleware);
  app.use("/api/roles", authMiddleware);
  app.use("/api/roles/*", authMiddleware);
  app.use("/api/org", authMiddleware);
  app.use("/api/org/*", authMiddleware);

  app.route("/api/organizations", createOrganizationRoutes(deps));
  app.route("/api/employees", createEmployeeRoutes(deps));
  app.route("/api/monitoring", createMonitoringRoutes(deps));
  app.route("/api/references", createReferenceRoutes(deps));
  app.route("/api/reports", createReportRoutes(deps));
  app.route("/api/reporting-periods", createReportingPeriodRoutes(deps));
  app.route("/api/staffing", createStaffingRoutes(deps));
  app.route("/api/audit", createAuditRoutes(deps));
  app.route("/api/users", createUserRoutes(deps));
  app.route("/api/roles", createRoleRoutes(deps));
  app.route("/api/org/organizations", createOrganizationContextRoutes(deps));
  app.route("/api/org/employees", createOrganizationEmployeeRoutes(deps));
  app.route("/api/org/monitoring", createOrganizationMonitoringRoutes(deps));
  app.route("/api/org/references", createOrganizationReferenceRoutes(deps));
  app.route("/api/org/reports", createOrganizationReportRoutes(deps));
  app.route("/api/org/reporting-periods", createOrganizationReportingPeriodRoutes(deps));
  app.route("/api/org/staffing", createOrganizationStaffingRoutes(deps));
  app.route("/api/org/audit", createOrganizationAuditRoutes(deps));

  if (hasBuiltWebApp()) {
    const { serveWebAsset, serveWebIndex } = createBuiltWebHandlers();

    app.use("*", async (c, next) => {
      if (!shouldServeBuiltWebRequest(c.req.method, c.req.path)) {
        return next();
      }

      if (isWebAssetRequest(c.req.path)) {
        return serveWebAsset(c, next);
      }

      return serveWebIndex(c, next);
    });
  }

  app.onError(handleAppError);

  return app;
};
