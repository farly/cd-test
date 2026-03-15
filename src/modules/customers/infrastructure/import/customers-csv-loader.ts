import fs from "node:fs";

import { parse } from "csv-parse/sync";
import { z } from "zod";

import type { Customer } from "../../domain/customer";

const csvCustomerRowSchema = z.object({
  id: z.coerce.number().int().positive(),
  first_name: z.string().transform((value) => value.trim()),
  last_name: z.string().transform((value) => value.trim()),
  email: z.string().transform((value) => value.trim()),
  gender: z.string().transform((value) => value.trim()),
  ip_address: z.string().transform((value) => value.trim()),
  company: z.string().transform((value) => value.trim()),
  city: z.string().transform((value) => value.trim()),
  title: z.string().transform((value) => value.trim()),
  website: z.string().transform((value) => value.trim())
});

type CsvCustomerRow = z.input<typeof csvCustomerRowSchema>;

export class CsvImportValidationError extends Error {
  constructor(
    public readonly rowNumber: number,
    public readonly details: Record<string, string[] | undefined>
  ) {
    super(`Invalid customer row at line ${rowNumber}.`);
    this.name = "CsvImportValidationError";
  }
}

export function parseCustomerRow(row: CsvCustomerRow, rowNumber: number): Customer {
  const result = csvCustomerRowSchema.safeParse(row);

  if (!result.success) {
    throw new CsvImportValidationError(rowNumber, result.error.flatten().fieldErrors);
  }

  const customer = result.data;

  return {
    id: customer.id,
    firstName: customer.first_name,
    lastName: customer.last_name,
    email: customer.email,
    gender: customer.gender,
    ipAddress: customer.ip_address,
    company: customer.company,
    city: customer.city,
    title: customer.title,
    website: customer.website
  };
}

export function loadCustomersFromCsv(csvPath: string): Customer[] {
  const fileContents = fs.readFileSync(csvPath, "utf8");
  const rows = parse(fileContents, {
    columns: true,
    skip_empty_lines: true,
    trim: true
  }) as CsvCustomerRow[];

  return rows.map((row, index) => parseCustomerRow(row, index + 2));
}
