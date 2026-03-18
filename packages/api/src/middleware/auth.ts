import { createMiddleware } from "hono/factory";
import { verify } from "hono/jwt";

import type { CurrentUserDto } from "@edulens/shared";
import type { AppDeps } from "../deps.js";

import type { AppBindings } from "../types/app.js";
import type { SessionPayload } from "../types/auth.js";

import { jsonError } from "../utils/response.js";

export const createAuthMiddleware = (options: {
  deps: AppDeps;
  optional?: boolean;
}) =>
  createMiddleware<AppBindings>(async (c, next) => {
    const authorizationHeader = c.req.header("authorization");
    const token = authorizationHeader?.startsWith("Bearer ")
      ? authorizationHeader.slice(7)
      : null;

    if (!token) {
      if (options.optional) {
        c.set("currentUser", null);
        return next();
      }

      return jsonError(c, 401, "UNAUTHORIZED", "Missing bearer token");
    }

    try {
      const payload = (await verify(
        token,
        options.deps.authConfig.jwtSecret,
        "HS256",
      )) as unknown as SessionPayload;
      const currentUser: CurrentUserDto | null =
        await options.deps.libraries.auth.getCurrentUserById(payload.sub);

      if (!currentUser) {
        return jsonError(c, 401, "UNAUTHORIZED", "User is not available");
      }

      c.set("currentUser", currentUser);
      return next();
    } catch (error) {
      return jsonError(c, 401, "UNAUTHORIZED", "Invalid token", error);
    }
  });
