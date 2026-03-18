import { Hono } from "hono";
import { cors } from "hono/cors";

import type { AppBindings } from "./types/app.js";

import { AppDeps } from "./deps.js";
import { createAuthMiddleware } from "./middleware/auth.js";
import { handleAppError } from "./middleware/error-handler.js";
import { createRequestContextMiddleware } from "./middleware/request-context.js";
import { createAuditRoutes } from "./routes/audit.js";
import { createAuthRoutes } from "./routes/auth.js";
import { createEmployeeRoutes } from "./routes/employees.js";
import { createMonitoringRoutes } from "./routes/monitoring.js";
import { createOrganizationRoutes } from "./routes/organizations.js";
import { createReportingPeriodRoutes } from "./routes/reporting-periods.js";
import { createReferenceRoutes } from "./routes/references.js";
import { createReportRoutes } from "./routes/reports.js";
import { createStaffingRoutes } from "./routes/staffing.js";
import { createUserRoutes } from "./routes/users.js";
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

  app.route("/api/organizations", createOrganizationRoutes(deps));
  app.route("/api/employees", createEmployeeRoutes(deps));
  app.route("/api/monitoring", createMonitoringRoutes(deps));
  app.route("/api/references", createReferenceRoutes(deps));
  app.route("/api/reports", createReportRoutes(deps));
  app.route("/api/reporting-periods", createReportingPeriodRoutes(deps));
  app.route("/api/staffing", createStaffingRoutes(deps));
  app.route("/api/audit", createAuditRoutes(deps));
  app.route("/api/users", createUserRoutes(deps));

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
