import "dotenv/config";

import { loadCustomerImportConfig } from "../shared/config/runtime-config";
import { importCustomersFromCsv } from "./customer-import";

async function main(): Promise<void> {
  const { databasePath, csvPath } = loadCustomerImportConfig();
  const importedCount = await importCustomersFromCsv(csvPath, databasePath);

  console.log(`Imported ${importedCount} customers from ${csvPath} into ${databasePath}`);
}

void main().catch((error: unknown) => {
  console.error("Customer import failed.", error);
  process.exit(1);
});
