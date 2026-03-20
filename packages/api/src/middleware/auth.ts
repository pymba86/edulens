import { createMiddleware } from "hono/factory";

import type { CurrentUserDto } from "@edulens/shared";
import type { AppDeps } from "../deps.js";

import type { AppBindings } from "../types/app.js";

import { clearSessionCookie, getSessionId, setSessionCookie } from "../utils/session.js";
import { jsonError } from "../utils/response.js";

export const createAuthMiddleware = (options: {
  deps: AppDeps;
  optional?: boolean;
}) =>
  createMiddleware<AppBindings>(async (c, next) => {
    const sessionId = getSessionId(c, options.deps.authConfig);

    if (!sessionId) {
      if (options.optional) {
        c.set("currentUser", null);
        return next();
      }

      return jsonError(c, 401, "UNAUTHORIZED", "Missing session cookie");
    }

    const currentUser: CurrentUserDto | null =
      await options.deps.libraries.auth.getCurrentUserBySessionId(sessionId, {
        refresh: true,
      });

    if (!currentUser) {
      clearSessionCookie(c, options.deps.authConfig);

      if (options.optional) {
        c.set("currentUser", null);
        return next();
      }

      return jsonError(c, 401, "UNAUTHORIZED", "Invalid session");
    }

    setSessionCookie(c, options.deps.authConfig, sessionId);
    c.set("currentUser", currentUser);
    return next();
  });
