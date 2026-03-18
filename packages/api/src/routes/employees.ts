import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import type { AppBindings } from "../types/app.js";

import { jsonError, jsonOk } from "../utils/response.js";
import {
  createEmployeeSchema,
  updateEmployeeSchema,
} from "../validators/employees.js";
import { AppDeps } from "../deps.js";

export const createEmployeeRoutes = ({ libraries }: AppDeps) => {
  const router = new Hono<AppBindings>();

  router.get("/", async (c) =>
    jsonOk(c, await libraries.employees.listEmployees()),
  );

  router.get("/by-organization/:organizationId", async (c) =>
    jsonOk(
      c,
      await libraries.employees.listEmployeesByOrganization(
        c.req.param("organizationId"),
      ),
    ),
  );

  router.get("/:id", async (c) => {
    const employee = await libraries.employees.getEmployeeById(
      c.req.param("id"),
    );

    if (!employee) {
      return jsonError(c, 404, "NOT_FOUND", "Employee not found");
    }

    return jsonOk(c, employee);
  });

  router.post("/", zValidator("json", createEmployeeSchema), async (c) => {
    const employee = await libraries.employees.createEmployee(
      c.req.valid("json"),
    );
    return jsonOk(c, employee, 201);
  });

  router.patch("/:id", zValidator("json", updateEmployeeSchema), async (c) => {
    const employee = await libraries.employees.updateEmployee(
      c.req.param("id"),
      c.req.valid("json"),
    );

    if (!employee) {
      return jsonError(c, 404, "NOT_FOUND", "Employee not found");
    }

    return jsonOk(c, employee);
  });

  return router;
};
