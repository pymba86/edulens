import { Hono } from "hono";

import type { AppBindings } from "../types/app.js";

import { jsonOk } from "../utils/response.js";
import { AppDeps } from "../deps.js";

export const createReferenceRoutes = ({ libraries }: AppDeps) => {
  const router = new Hono<AppBindings>();

  router.get("/positions", async (c) =>
    jsonOk(c, await libraries.references.listPositions()),
  );
  router.get("/specialties", async (c) =>
    jsonOk(c, await libraries.references.listSpecialties()),
  );

  return router;
};
