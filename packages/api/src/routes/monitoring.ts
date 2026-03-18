import { Hono } from "hono";

import type { AppBindings } from "../types/app.js";

import { jsonOk } from "../utils/response.js";
import { AppDeps } from "../deps.js";

export const createMonitoringRoutes = ({ libraries }: AppDeps) => {
  const router = new Hono<AppBindings>();

  router.get("/dashboard", async (c) =>
    jsonOk(
      c,
      await libraries.monitoring.getDashboard(c.req.query("reportingPeriodId")),
    ),
  );
  router.get("/summary", async (c) =>
    jsonOk(
      c,
      await libraries.monitoring.getSummary(c.req.query("reportingPeriodId")),
    ),
  );
  router.get("/risks", async (c) =>
    jsonOk(
      c,
      await libraries.monitoring.getRisks(c.req.query("reportingPeriodId")),
    ),
  );
  router.get("/dynamics", async (c) =>
    jsonOk(c, await libraries.monitoring.getDynamics()),
  );

  return router;
};
