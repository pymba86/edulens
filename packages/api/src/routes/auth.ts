import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";

import type { AppDeps } from "../deps.js";
import type { AppBindings } from "../types/app.js";

import { createAuthMiddleware } from "../middleware/auth.js";
import { loginSchema, switchOrganizationSchema } from "../validators/auth.js";
import { jsonError, jsonOk } from "../utils/response.js";
import { getCurrentUser } from "../utils/auth.js";

export const createAuthRoutes = (deps: AppDeps) => {
  const router = new Hono<AppBindings>();
  const authMiddleware = createAuthMiddleware({
    deps,
  });

  router.post("/login", zValidator("json", loginSchema), async (c) => {
    const payload = c.req.valid("json");
    const authResult = await deps.libraries.auth.login(payload);

    if (!authResult) {
      return jsonError(
        c,
        401,
        "INVALID_CREDENTIALS",
        "Incorrect email or password",
      );
    }

    return jsonOk(c, authResult);
  });

  router.post("/logout", authMiddleware, (c) => jsonOk(c, { ok: true }));

  router.post(
    "/switch-organization",
    authMiddleware,
    zValidator("json", switchOrganizationSchema),
    async (c) => {
      const currentUser = getCurrentUser(c);

      if (!currentUser) {
        return jsonError(c, 401, "UNAUTHORIZED", "Authentication required");
      }

      if (currentUser.roleCode !== "organization_operator") {
        return jsonError(c, 403, "FORBIDDEN", "Organization switch is unavailable");
      }

      const authResult = await deps.libraries.auth.switchOrganization(
        currentUser.id,
        c.req.valid("json").organizationId,
      );

      if (!authResult) {
        return jsonError(c, 403, "FORBIDDEN", "Organization is not assigned to user");
      }

      return jsonOk(c, authResult);
    },
  );

  router.get("/me", authMiddleware, (c) => {
    const currentUser = getCurrentUser(c);

    if (!currentUser) {
      return jsonError(c, 401, "UNAUTHORIZED", "Authentication required");
    }

    return jsonOk(c, currentUser);
  });

  return router;
};
