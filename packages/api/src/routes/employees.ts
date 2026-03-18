import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import type { AppBindings } from "../types/app.js";

import { getActiveOrganizationId, getCurrentUser, requireOrganizationAccess } from "../utils/auth.js";
import { jsonError, jsonOk } from "../utils/response.js";
import {
  createEmployeeAttestationSchema,
  createEmployeeTrainingSchema,
  updateEmployeeAttestationSchema,
  updateEmployeeTrainingSchema,
} from "../validators/employee-records.js";
import {
  createEmployeeSchema,
  updateEmployeeSchema,
} from "../validators/employees.js";
import { AppDeps } from "../deps.js";

export const createEmployeeRoutes = ({ libraries }: AppDeps) => {
  const router = new Hono<AppBindings>();

  router.get("/", async (c) => {
    const currentUser = getCurrentUser(c);

    if (currentUser?.roleCode === "organization_operator") {
      const organizationId = getActiveOrganizationId(currentUser);

      if (!organizationId) {
        return jsonOk(c, []);
      }

      return jsonOk(
        c,
        await libraries.employees.listEmployeesByOrganization(organizationId),
      );
    }

    return jsonOk(c, await libraries.employees.listEmployees());
  });

  router.get("/by-organization/:organizationId", async (c) => {
    const accessError = requireOrganizationAccess(c, c.req.param("organizationId"));

    if (accessError) {
      return accessError;
    }

    return jsonOk(
      c,
      await libraries.employees.listEmployeesByOrganization(
        c.req.param("organizationId"),
      ),
    );
  });

  router.get("/:id", async (c) => {
    const employee = await libraries.employees.getEmployeeById(
      c.req.param("id"),
    );

    if (!employee) {
      return jsonError(c, 404, "NOT_FOUND", "Employee not found");
    }

    const accessError = requireOrganizationAccess(c, employee.organizationId);

    if (accessError) {
      return accessError;
    }

    return jsonOk(c, employee);
  });

  router.post("/", zValidator("json", createEmployeeSchema), async (c) => {
    const payload = c.req.valid("json");
    const accessError = requireOrganizationAccess(c, payload.organizationId);

    if (accessError) {
      return accessError;
    }

    const currentUser = getCurrentUser(c);
    const employee = await libraries.employees.createEmployee(
      payload,
      currentUser?.id,
    );
    return jsonOk(c, employee, 201);
  });

  router.patch("/:id", zValidator("json", updateEmployeeSchema), async (c) => {
    const existing = await libraries.employees.getEmployeeById(c.req.param("id"));

    if (!existing) {
      return jsonError(c, 404, "NOT_FOUND", "Employee not found");
    }

    const targetOrganizationId =
      c.req.valid("json").organizationId ?? existing.organizationId;
    const accessError = requireOrganizationAccess(c, targetOrganizationId);

    if (accessError) {
      return accessError;
    }

    const currentUser = getCurrentUser(c);
    const employee = await libraries.employees.updateEmployee(
      c.req.param("id"),
      c.req.valid("json"),
      currentUser?.id,
    );

    if (!employee) {
      return jsonError(c, 404, "NOT_FOUND", "Employee not found");
    }

    return jsonOk(c, employee);
  });

  router.get("/:employeeId/attestations", async (c) => {
    const employee = await libraries.employees.getEmployeeById(c.req.param("employeeId"));

    if (!employee) {
      return jsonError(c, 404, "NOT_FOUND", "Employee not found");
    }

    const accessError = requireOrganizationAccess(c, employee.organizationId);

    if (accessError) {
      return accessError;
    }

    return jsonOk(c, await libraries.employeeRecords.listAttestations(employee.id));
  });

  router.post(
    "/:employeeId/attestations",
    zValidator("json", createEmployeeAttestationSchema),
    async (c) => {
      const employee = await libraries.employees.getEmployeeById(c.req.param("employeeId"));

      if (!employee) {
        return jsonError(c, 404, "NOT_FOUND", "Employee not found");
      }

      const accessError = requireOrganizationAccess(c, employee.organizationId);

      if (accessError) {
        return accessError;
      }

      const currentUser = getCurrentUser(c);

      return jsonOk(
        c,
        await libraries.employeeRecords.createAttestation(
          employee.id,
          c.req.valid("json"),
          currentUser?.id,
        ),
        201,
      );
    },
  );

  router.patch(
    "/:employeeId/attestations/:attestationId",
    zValidator("json", updateEmployeeAttestationSchema),
    async (c) => {
      const employee = await libraries.employees.getEmployeeById(c.req.param("employeeId"));

      if (!employee) {
        return jsonError(c, 404, "NOT_FOUND", "Employee not found");
      }

      const accessError = requireOrganizationAccess(c, employee.organizationId);

      if (accessError) {
        return accessError;
      }

      const currentUser = getCurrentUser(c);
      const attestation = await libraries.employeeRecords.updateAttestation(
        c.req.param("attestationId"),
        c.req.valid("json"),
        currentUser?.id,
      );

      if (!attestation) {
        return jsonError(c, 404, "NOT_FOUND", "Attestation not found");
      }

      return jsonOk(c, attestation);
    },
  );

  router.delete("/:employeeId/attestations/:attestationId", async (c) => {
    const employee = await libraries.employees.getEmployeeById(c.req.param("employeeId"));

    if (!employee) {
      return jsonError(c, 404, "NOT_FOUND", "Employee not found");
    }

    const accessError = requireOrganizationAccess(c, employee.organizationId);

    if (accessError) {
      return accessError;
    }

    const currentUser = getCurrentUser(c);
    const attestation = await libraries.employeeRecords.deleteAttestation(
      c.req.param("attestationId"),
      currentUser?.id,
    );

    if (!attestation) {
      return jsonError(c, 404, "NOT_FOUND", "Attestation not found");
    }

    return jsonOk(c, attestation);
  });

  router.get("/:employeeId/trainings", async (c) => {
    const employee = await libraries.employees.getEmployeeById(c.req.param("employeeId"));

    if (!employee) {
      return jsonError(c, 404, "NOT_FOUND", "Employee not found");
    }

    const accessError = requireOrganizationAccess(c, employee.organizationId);

    if (accessError) {
      return accessError;
    }

    return jsonOk(c, await libraries.employeeRecords.listTrainings(employee.id));
  });

  router.post(
    "/:employeeId/trainings",
    zValidator("json", createEmployeeTrainingSchema),
    async (c) => {
      const employee = await libraries.employees.getEmployeeById(c.req.param("employeeId"));

      if (!employee) {
        return jsonError(c, 404, "NOT_FOUND", "Employee not found");
      }

      const accessError = requireOrganizationAccess(c, employee.organizationId);

      if (accessError) {
        return accessError;
      }

      const currentUser = getCurrentUser(c);

      return jsonOk(
        c,
        await libraries.employeeRecords.createTraining(
          employee.id,
          c.req.valid("json"),
          currentUser?.id,
        ),
        201,
      );
    },
  );

  router.patch(
    "/:employeeId/trainings/:trainingId",
    zValidator("json", updateEmployeeTrainingSchema),
    async (c) => {
      const employee = await libraries.employees.getEmployeeById(c.req.param("employeeId"));

      if (!employee) {
        return jsonError(c, 404, "NOT_FOUND", "Employee not found");
      }

      const accessError = requireOrganizationAccess(c, employee.organizationId);

      if (accessError) {
        return accessError;
      }

      const currentUser = getCurrentUser(c);
      const training = await libraries.employeeRecords.updateTraining(
        c.req.param("trainingId"),
        c.req.valid("json"),
        currentUser?.id,
      );

      if (!training) {
        return jsonError(c, 404, "NOT_FOUND", "Training not found");
      }

      return jsonOk(c, training);
    },
  );

  router.delete("/:employeeId/trainings/:trainingId", async (c) => {
    const employee = await libraries.employees.getEmployeeById(c.req.param("employeeId"));

    if (!employee) {
      return jsonError(c, 404, "NOT_FOUND", "Employee not found");
    }

    const accessError = requireOrganizationAccess(c, employee.organizationId);

    if (accessError) {
      return accessError;
    }

    const currentUser = getCurrentUser(c);
    const training = await libraries.employeeRecords.deleteTraining(
      c.req.param("trainingId"),
      currentUser?.id,
    );

    if (!training) {
      return jsonError(c, 404, "NOT_FOUND", "Training not found");
    }

    return jsonOk(c, training);
  });

  return router;
};
