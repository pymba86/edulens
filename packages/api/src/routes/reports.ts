import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";

import type { AppBindings } from "../types/app.js";

import { getActiveOrganizationId, getCurrentUser } from "../utils/auth.js";
import { jsonOk } from "../utils/response.js";
import { AppDeps } from "../deps.js";

const exportSchema = z.object({
  format: z.literal("xlsx"),
  reportingPeriodId: z.string().uuid().optional(),
});

export const createReportRoutes = ({ libraries }: AppDeps) => {
  const router = new Hono<AppBindings>();

  router.get("/summary", async (c) => {
    const currentUser = getCurrentUser(c);
    return jsonOk(
      c,
      await libraries.reports.getSummaryReport(
        c.req.query("reportingPeriodId"),
        getActiveOrganizationId(currentUser),
      ),
    );
  });

  router.post("/export", zValidator("json", exportSchema), async (c) => {
    const currentUser = getCurrentUser(c);
    return jsonOk(
      c,
      await libraries.reports.exportReport(
        c.req.valid("json"),
        getActiveOrganizationId(currentUser),
      ),
    );
  });

  return router;
};
