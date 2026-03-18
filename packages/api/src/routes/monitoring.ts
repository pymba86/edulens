import { Hono } from "hono";

import type { AppBindings } from "../types/app.js";

import { jsonOk } from "../utils/response.js";
import { AppDeps } from "../deps.js";
import { getActiveOrganizationId, getCurrentUser } from "../utils/auth.js";

export const createMonitoringRoutes = ({ libraries }: AppDeps) => {
  const router = new Hono<AppBindings>();

  router.get("/dashboard", async (c) => {
    const currentUser = getCurrentUser(c);
    return jsonOk(
      c,
      await libraries.monitoring.getDashboard(
        c.req.query("reportingPeriodId"),
        getActiveOrganizationId(currentUser),
      ),
    );
  });
  router.get("/summary", async (c) => {
    const currentUser = getCurrentUser(c);
    return jsonOk(
      c,
      await libraries.monitoring.getSummary(
        c.req.query("reportingPeriodId"),
        getActiveOrganizationId(currentUser),
      ),
    );
  });
  router.get("/risks", async (c) => {
    const currentUser = getCurrentUser(c);
    return jsonOk(
      c,
      await libraries.monitoring.getRisks(
        c.req.query("reportingPeriodId"),
        getActiveOrganizationId(currentUser),
      ),
    );
  });
  router.get("/dynamics", async (c) => {
    const currentUser = getCurrentUser(c);
    return jsonOk(
      c,
      await libraries.monitoring.getDynamics(
        getActiveOrganizationId(currentUser),
      ),
    );
  });

  return router;
};
