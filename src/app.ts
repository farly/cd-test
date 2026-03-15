import express, { type Express } from "express";
import cors from "cors";
import type { DataSource } from "typeorm";

import { createCustomersModule } from "./modules/customers/composition-root";
import {
  errorHandler,
  notFoundHandler
} from "./shared/interfaces/http/http-errors";
import {
  getDefaultDatabasePath,
  initializeDatabase
} from "./shared/infrastructure/persistence/database";

export interface AppContext {
  app: Express;
  dataSource: DataSource;
  close: () => Promise<void>;
}

export interface CreateAppOptions {
  databasePath?: string;
  runMigrations?: boolean;
}

export async function createApp(options: CreateAppOptions = {}): Promise<AppContext> {
  const { databasePath = getDefaultDatabasePath(), runMigrations = true } = options;
  const dataSource = await initializeDatabase(databasePath, { runMigrations });
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  const customersModule = createCustomersModule(dataSource);
  app.use(customersModule.basePath, customersModule.router);
  app.use("/api", notFoundHandler);
  app.use(errorHandler);

  return {
    app,
    dataSource,
    close: async () => {
      if (dataSource.isInitialized) {
        await dataSource.destroy();
      }
    }
  };
}
