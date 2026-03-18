import type { CommandModule } from "yargs";

import { startServer } from "../server.js";
import type { CliArguments } from "../types/cli.js";

interface ServerArguments {
  host?: string;
  port?: number;
}

export const serverCommand: CommandModule<
  CliArguments,
  ServerArguments
> = {
  command: "server",
  describe: "Start EduLens HTTP server",
  handler: async () => {
    await startServer();
  },
};
