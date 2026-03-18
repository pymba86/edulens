import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";

import type { AppBindings } from "../types/app.js";

import {
  getAccessibleOrganizationIds,
  getCurrentUser,
  requireOrganizationAccess,
  requireRoles,
} from "../utils/auth.js";
import { jsonError, jsonOk } from "../utils/response.js";
import {
  createOrganizationSchema,
  updateOrganizationSchema,
} from "../validators/organizations.js";
import { AppDeps } from "../deps.js";

export const createOrganizationRoutes = ({ libraries }: AppDeps) => {
  const router = new Hono<AppBindings>();

  router.get("/", async (c) => {
    const currentUser = getCurrentUser(c);
    const organizations = await libraries.organizations.listOrganizations();

    if (currentUser?.roleCode === "organization_operator") {
      const accessibleOrganizationIds = new Set(getAccessibleOrganizationIds(currentUser));

      return jsonOk(
        c,
        organizations.filter((organization) => accessibleOrganizationIds.has(organization.id)),
      );
    }

    return jsonOk(c, organizations);
  });

  router.get("/types", async (c) =>
    jsonOk(c, await libraries.organizations.listOrganizationTypes()),
  );

  router.get("/:id", async (c) => {
    const organization = await libraries.organizations.getOrganizationById(
      c.req.param("id"),
    );

    if (!organization) {
      return jsonError(c, 404, "NOT_FOUND", "Organization not found");
    }

    const accessError = requireOrganizationAccess(c, organization.id);

    if (accessError) {
      return accessError;
    }

    return jsonOk(c, organization);
  });

  router.post("/", zValidator("json", createOrganizationSchema), async (c) => {
    const accessError = requireRoles(c, ["admin"]);

    if (accessError) {
      return accessError;
    }

    const currentUser = getCurrentUser(c);
    const organization = await libraries.organizations.createOrganization(
      c.req.valid("json"),
      currentUser?.id,
    );
    return jsonOk(c, organization, 201);
  });

  router.patch(
    "/:id",
    zValidator("json", updateOrganizationSchema),
    async (c) => {
      const accessError = requireRoles(c, ["admin"]);

      if (accessError) {
        return accessError;
      }

      const currentUser = getCurrentUser(c);
      const organization = await libraries.organizations.updateOrganization(
        c.req.param("id"),
        c.req.valid("json"),
        currentUser?.id,
      );

      if (!organization) {
        return jsonError(c, 404, "NOT_FOUND", "Organization not found");
      }

      return jsonOk(c, organization);
    },
  );

  return router;
};
