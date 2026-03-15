import "dotenv/config";

import {
  initializeDatabase
} from "../shared/infrastructure/persistence/database";
import { loadDatabaseConfig } from "../shared/config/runtime-config";

async function main(): Promise<void> {
  const { databasePath } = loadDatabaseConfig();
  const dataSource = await initializeDatabase(databasePath, { runMigrations: true });

  try {
    console.log(`Database is ready at ${databasePath}`);
  } finally {
    if (dataSource.isInitialized) {
      await dataSource.destroy();
    }
  }
}

void main().catch((error: unknown) => {
  console.error("Database setup failed.", error);
  process.exit(1);
});
