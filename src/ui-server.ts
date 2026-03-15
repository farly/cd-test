import "dotenv/config";

import { createUiApp } from "./ui-app";
import { loadUiServerConfig } from "./shared/config/runtime-config";

const { port, apiBaseUrl } = loadUiServerConfig();

function main(): void {
  const app = createUiApp(apiBaseUrl);
  const server = app.listen(port, () => {
    console.log(`UI server listening on http://localhost:${port}`);
  });

  function shutdown(signal: string): void {
    console.log(`Received ${signal}. Shutting down UI server.`);
    server.close(() => {
      process.exit(0);
    });
  }

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

try {
  main();
} catch (error) {
  console.error("Failed to start UI server.", error);
  process.exit(1);
}
