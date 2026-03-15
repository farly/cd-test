import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { CsvImportValidationError } from "../src/modules/customers/infrastructure/import/customers-csv-loader";
import { CustomerEntity } from "../src/modules/customers/infrastructure/persistence/customer.entity";
import { importCustomersFromCsv } from "../src/scripts/customer-import";
import { initializeDatabase } from "../src/shared/infrastructure/persistence/database";

const tempDirs: string[] = [];

afterEach(() => {
  while (tempDirs.length > 0) {
    const tempDir = tempDirs.pop();

    if (!tempDir) {
      continue;
    }

    fs.rmSync(tempDir, { recursive: true, force: true });
  }
});

describe("importCustomersFromCsv", () => {
  it("imports the bundled CSV into sqlite", async () => {
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "be-dev-test-import-"));
    const databasePath = path.join(tempDir, "customers.sqlite");
    const csvPath = path.resolve(process.cwd(), "data", "customers.csv");

    tempDirs.push(tempDir);

    const importedCount = await importCustomersFromCsv(csvPath, databasePath);
    const dataSource = await initializeDatabase(databasePath);
    const repository = dataSource.getRepository(CustomerEntity);
    const total = await repository.count();

    expect(importedCount).toBe(1000);
    expect(total).toBe(1000);

    const firstCustomer = await repository.findOneByOrFail({ id: 1 });

    expect(firstCustomer).toEqual({
      id: 1,
      firstName: "Laura",
      lastName: "Richards",
      email: "lrichards0@reverbnation.com",
      gender: "Female",
      ipAddress: "81.192.7.99",
      company: "Meezzy",
      city: "Kallithéa",
      title: "Biostatistician III",
      website:
        "https://intel.com/aliquam/lacus/morbi/quis.png?ante=in&vivamus=sapien&tortor=iaculis&duis=congue&mattis=vivamus&egestas=metus&metus=arcu&aenean=adipiscing&fermentum=molestie&donec=hendrerit&ut=at&mauris=vulputate&eget=vitae&massa=nisl&tempor=aenean&convallis=lectus&nulla=pellentesque&neque=eget&libero=nunc&convallis=donec&eget=quis&eleifend=orci&luctus=eget&ultricies=orci&eu=vehicula&nibh=condimentum"
    });

    await dataSource.destroy();
  });

  it("fails fast with row details when the CSV contains invalid data", async () => {
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "be-dev-test-import-"));
    const databasePath = path.join(tempDir, "customers.sqlite");
    const csvPath = path.join(tempDir, "customers-invalid.csv");

    tempDirs.push(tempDir);

    fs.writeFileSync(
      csvPath,
      [
        "id,first_name,last_name,email,gender,ip_address,company,city,title,website",
        "abc,Laura,Richards,laura@example.com,Female,10.0.0.1,Meezzy,Auckland,Biostatistician,https://example.com"
      ].join("\n")
    );

    await expect(importCustomersFromCsv(csvPath, databasePath)).rejects.toEqual(
      expect.objectContaining<CsvImportValidationError>({
        name: "CsvImportValidationError",
        message: "Invalid customer row at line 2.",
        rowNumber: 2,
        details: expect.objectContaining({
          id: expect.any(Array)
        })
      })
    );

    expect(fs.existsSync(databasePath)).toBe(false);
  });
});
