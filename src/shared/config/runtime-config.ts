import path from "node:path";

import { z } from "zod";

import { getDefaultDatabasePath } from "../infrastructure/persistence/database";

const portSchema = z.coerce.number().int().min(1).max(65_535);
const optionalPathSchema = z.string().trim().min(1).optional();

function resolvePathFromCwd(value: string): string {
  return path.resolve(process.cwd(), value);
}

function formatConfigIssues(issues: z.ZodIssue[]): string {
  return issues
    .map((issue) => {
      const location = issue.path.length > 0 ? issue.path.join(".") : "value";
      return `- ${location}: ${issue.message}`;
    })
    .join("\n");
}

export class ConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConfigurationError";
  }
}

function parseConfig<T>(schema: z.ZodType<T>, env: NodeJS.ProcessEnv, target: string): T {
  const result = schema.safeParse(env);

  if (!result.success) {
    throw new ConfigurationError(
      `Invalid ${target} configuration:\n${formatConfigIssues(result.error.issues)}`
    );
  }

  return result.data;
}

const apiServerConfigSchema = z.object({
  PORT: portSchema.default(2020),
  DATABASE_PATH: optionalPathSchema.transform((value) =>
    value ? resolvePathFromCwd(value) : getDefaultDatabasePath()
  )
});

const uiServerConfigSchema = z.object({
  UI_PORT: portSchema.default(2000),
  API_BASE_URL: z.string().trim().url().default("http://localhost:2020")
});

const databaseConfigSchema = z.object({
  DATABASE_PATH: optionalPathSchema.transform((value) =>
    value ? resolvePathFromCwd(value) : getDefaultDatabasePath()
  )
});

const customerImportConfigSchema = databaseConfigSchema.extend({
  CSV_PATH: optionalPathSchema.transform((value) =>
    value ? resolvePathFromCwd(value) : path.resolve(process.cwd(), "data", "customers.csv")
  )
});

export interface ApiServerConfig {
  port: number;
  databasePath: string;
}

export interface UiServerConfig {
  port: number;
  apiBaseUrl: string;
}

export interface CustomerImportConfig {
  databasePath: string;
  csvPath: string;
}

export interface DatabaseConfig {
  databasePath: string;
}

export function loadApiServerConfig(env = process.env): ApiServerConfig {
  const config = parseConfig(apiServerConfigSchema, env, "API server");

  return {
    port: config.PORT,
    databasePath: config.DATABASE_PATH
  };
}

export function loadUiServerConfig(env = process.env): UiServerConfig {
  const config = parseConfig(uiServerConfigSchema, env, "UI server");

  return {
    port: config.UI_PORT,
    apiBaseUrl: config.API_BASE_URL
  };
}

export function loadCustomerImportConfig(env = process.env): CustomerImportConfig {
  const config = parseConfig(customerImportConfigSchema, env, "customer import");

  return {
    databasePath: config.DATABASE_PATH,
    csvPath: config.CSV_PATH
  };
}

export function loadDatabaseConfig(env = process.env): DatabaseConfig {
  const config = parseConfig(databaseConfigSchema, env, "database setup");

  return {
    databasePath: config.DATABASE_PATH
  };
}
