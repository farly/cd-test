import { createCustomersModule } from "../modules/customers/composition-root";
import { loadCustomersFromCsv } from "../modules/customers/infrastructure/import/customers-csv-loader";
import {
  getDefaultDatabasePath,
  initializeDatabase
} from "../shared/infrastructure/persistence/database";

export async function importCustomersFromCsv(
  csvPath: string,
  databasePath = process.env.DATABASE_PATH ?? getDefaultDatabasePath()
): Promise<number> {
  const customers = loadCustomersFromCsv(csvPath);
  const dataSource = await initializeDatabase(databasePath, { runMigrations: true });

  try {
    const customersModule = createCustomersModule(dataSource);
    return await customersModule.importCustomers.execute(customers);
  } finally {
    if (dataSource.isInitialized) {
      await dataSource.destroy();
    }
  }
}
