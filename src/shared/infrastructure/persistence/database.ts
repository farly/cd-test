import "reflect-metadata";

import fs from "node:fs";
import path from "node:path";

import { DataSource } from "typeorm";

import { CustomerEntity } from "../../../modules/customers/infrastructure/persistence/customer.entity";
import { migrations } from "./migrations";

export function getDefaultDatabasePath(): string {
  return path.resolve(process.cwd(), "storage", "customers.sqlite");
}

export function createDataSource(databasePath = getDefaultDatabasePath()): DataSource {
  fs.mkdirSync(path.dirname(databasePath), { recursive: true });

  return new DataSource({
    type: "better-sqlite3",
    database: databasePath,
    entities: [CustomerEntity],
    migrations,
    synchronize: false,
    logging: false
  });
}

export interface InitializeDatabaseOptions {
  runMigrations?: boolean;
}

export async function initializeDatabase(
  databasePath = getDefaultDatabasePath(),
  options: InitializeDatabaseOptions = {}
): Promise<DataSource> {
  const dataSource = createDataSource(databasePath);

  if (!dataSource.isInitialized) {
    await dataSource.initialize();
  }

  if (options.runMigrations) {
    await runPendingMigrations(dataSource);
  }

  return dataSource;
}

export async function runPendingMigrations(dataSource: DataSource): Promise<void> {
  await dataSource.runMigrations();
}
