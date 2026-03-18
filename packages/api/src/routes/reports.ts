import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";

import type { AppBindings } from "../types/app.js";

import { getCurrentUser } from "../utils/auth.js";
import { jsonOk } from "../utils/response.js";
import { AppDeps } from "../deps.js";

const exportSchema = z.object({
  format: z.literal("xlsx"),
  reportingPeriodId: z.string().uuid().optional(),
});

export const createReportRoutes = ({ libraries }: AppDeps) => {
  const router = new Hono<AppBindings>();

  const getScopedOrganizationId = (roleCode: string | undefined, organizationId: string | null | undefined) =>
    roleCode === "organization_operator" ? organizationId ?? undefined : undefined;

  router.get("/summary", async (c) => {
    const currentUser = getCurrentUser(c);
    return jsonOk(
      c,
      await libraries.reports.getSummaryReport(
        c.req.query("reportingPeriodId"),
        getScopedOrganizationId(currentUser?.roleCode, currentUser?.organizationId),
      ),
    );
  });

  router.post("/export", zValidator("json", exportSchema), async (c) => {
    const currentUser = getCurrentUser(c);
    return jsonOk(
      c,
      await libraries.reports.exportReport(
        c.req.valid("json"),
        getScopedOrganizationId(currentUser?.roleCode, currentUser?.organizationId),
      ),
    );
  });

  return router;
};
