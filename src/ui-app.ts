import path from "node:path";

import express, { type Express } from "express";

export function createUiApp(apiBaseUrl: string): Express {
  const app = express();
  const publicDir = path.resolve(__dirname, "../public");

  app.use(express.static(publicDir));

  app.get("/app-config.js", (_req, res) => {
    res.type("application/javascript");
    res.send(`window.APP_CONFIG = ${JSON.stringify({ apiBaseUrl })};`);
  });

  app.get("/", (_req, res) => {
    res.sendFile(path.join(publicDir, "index.html"));
  });

  return app;
}
