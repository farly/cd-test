import "dotenv/config";

import { createApp } from "./app";
import { loadApiServerConfig } from "./shared/config/runtime-config";

const { port, databasePath } = loadApiServerConfig();

async function main(): Promise<void> {
  const { app, close } = await createApp({ databasePath });
  const server = app.listen(port, () => {
    console.log(`Server listening on http://localhost:${port}`);
  });

  function shutdown(signal: string): void {
    console.log(`Received ${signal}. Shutting down.`);
    server.close(async () => {
      await close();
      process.exit(0);
    });
  }

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

void main().catch((error: unknown) => {
  console.error("Failed to start server.", error);
  process.exit(1);
});
