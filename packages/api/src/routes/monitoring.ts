import { Hono } from "hono";

import type { AppBindings } from "../types/app.js";

import { jsonOk } from "../utils/response.js";
import { AppDeps } from "../deps.js";
import { getCurrentUser } from "../utils/auth.js";

export const createMonitoringRoutes = ({ libraries }: AppDeps) => {
  const router = new Hono<AppBindings>();

  const getScopedOrganizationId = (roleCode: string | undefined, organizationId: string | null | undefined) =>
    roleCode === "organization_operator" ? organizationId ?? undefined : undefined;

  router.get("/dashboard", async (c) => {
    const currentUser = getCurrentUser(c);
    return jsonOk(
      c,
      await libraries.monitoring.getDashboard(
        c.req.query("reportingPeriodId"),
        getScopedOrganizationId(currentUser?.roleCode, currentUser?.organizationId),
      ),
    );
  });
  router.get("/summary", async (c) => {
    const currentUser = getCurrentUser(c);
    return jsonOk(
      c,
      await libraries.monitoring.getSummary(
        c.req.query("reportingPeriodId"),
        getScopedOrganizationId(currentUser?.roleCode, currentUser?.organizationId),
      ),
    );
  });
  router.get("/risks", async (c) => {
    const currentUser = getCurrentUser(c);
    return jsonOk(
      c,
      await libraries.monitoring.getRisks(
        c.req.query("reportingPeriodId"),
        getScopedOrganizationId(currentUser?.roleCode, currentUser?.organizationId),
      ),
    );
  });
  router.get("/dynamics", async (c) => {
    const currentUser = getCurrentUser(c);
    return jsonOk(
      c,
      await libraries.monitoring.getDynamics(
        getScopedOrganizationId(currentUser?.roleCode, currentUser?.organizationId),
      ),
    );
  });

  return router;
};
