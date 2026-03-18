import { serve } from "@hono/node-server";
import { createApp } from "./app.js";
import { createDeps } from "./deps.js";

export const startServer = async () => {
  // Создание зависимостей приложения
  const deps = createDeps();

  // Создание http приложения с зависимостями
  const app = createApp(deps);

  const { databaseConfig } = deps;

  // Запуск http сервера
  return serve(
    {
      fetch: app.fetch,
      port: databaseConfig.port,
      hostname: databaseConfig.host,
    },
    (info) => {
      console.log(
        `EduLens API is running on http://${databaseConfig.host}:${info.port}`,
      );
    },
  );
};
