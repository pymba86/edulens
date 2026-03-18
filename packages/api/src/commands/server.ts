import type { CommandModule } from "yargs";

import { startServer } from "../server.js";

interface ServerArguments {
  host?: string;
  port?: number;
}

export const serverCommand: CommandModule<
  Record<string, never>,
  ServerArguments
> = {
  command: "server",
  describe: "Start EduLens HTTP server",
  handler: async () => {
    await startServer();
  },
};
