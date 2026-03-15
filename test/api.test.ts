import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import request from "supertest";
import { afterEach, describe, expect, it } from "vitest";

import { createApp, type AppContext } from "../src/app";
import { createCustomersModule } from "../src/modules/customers/composition-root";

const sampleCustomers = [
  {
    id: 1,
    firstName: "Laura",
    lastName: "Richards",
    email: "laura@example.com",
    gender: "Female",
    ipAddress: "10.0.0.1",
    company: "Meezzy",
    city: "Auckland",
    title: "Biostatistician",
    website: "https://example.com/laura"
  },
  {
    id: 2,
    firstName: "Craig",
    lastName: "Mccoy",
    email: "craig@example.com",
    gender: "Male",
    ipAddress: "10.0.0.2",
    company: "Quatz",
    city: "Wellington",
    title: "Senior Sales Associate",
    website: "https://example.com/craig"
  },
  {
    id: 3,
    firstName: "James",
    lastName: "Moore",
    email: "james@example.com",
    gender: "Male",
    ipAddress: "10.0.0.3",
    company: "Bubblemix",
    city: "Christchurch",
    title: "Physical Therapy Assistant",
    website: "https://example.com/james"
  }
];

const contexts: Array<{ context: AppContext; tempDir: string }> = [];

afterEach(async () => {
  while (contexts.length > 0) {
    const item = contexts.pop();

    if (!item) {
      continue;
    }

    await item.context.close();
    fs.rmSync(item.tempDir, { recursive: true, force: true });
  }
});

async function buildTestContext(seedData = true): Promise<AppContext> {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "be-dev-test-api-"));
  const dbPath = path.join(tempDir, "customers.sqlite");
  const context = await createApp({ databasePath: dbPath });

  if (seedData) {
    const customersModule = createCustomersModule(context.dataSource);
    await customersModule.importCustomers.execute(sampleCustomers);
  }

  contexts.push({ context, tempDir });
  return context;
}

describe("GET /api/customers", () => {
  it("automatically prepares a fresh database", async () => {
    const { app } = await buildTestContext(false);

    const response = await request(app).get("/api/customers");

    expect(response.status).toBe(200);
    expect(response.body.data).toEqual([]);
    expect(response.body.pagination).toMatchObject({
      totalItems: 0,
      totalPages: 0
    });
  });

  it("returns paginated customer results", async () => {
    const { app } = await buildTestContext();

    const response = await request(app).get("/api/customers?page=1&limit=2");

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(2);
    expect(response.body.pagination).toMatchObject({
      page: 1,
      limit: 2,
      totalItems: 3,
      totalPages: 2,
      hasNextPage: true,
      hasPreviousPage: false
    });
  });

  it("supports partial substring search", async () => {
    const { app } = await buildTestContext();

    const response = await request(app).get("/api/customers?search=uatz");

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(1);
    expect(response.body.data[0].company).toBe("Quatz");
  });

  it("supports multi-word search across fields", async () => {
    const { app } = await buildTestContext();

    const response = await request(app).get("/api/customers?search=Laura%20Richards");

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(1);
    expect(response.body.data[0]).toMatchObject({
      firstName: "Laura",
      lastName: "Richards"
    });
  });

  it("rejects invalid pagination input", async () => {
    const { app } = await buildTestContext();

    const response = await request(app).get("/api/customers?page=0&limit=500");

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      error: {
        code: "INVALID_REQUEST",
        message: "Invalid query parameters.",
        details: {
          limit: ["Too big: expected number to be <=100"],
          page: ["Too small: expected number to be >=1"]
        }
      }
    });
  });

  it("returns consistent JSON errors for unexpected backend failures", async () => {
    const context = await buildTestContext();

    await context.dataSource.query(`DROP TABLE "customers_search"`);

    const response = await request(context.app).get("/api/customers?search=Laura");

    expect(response.status).toBe(500);
    expect(response.body).toEqual({
      error: {
        code: "INTERNAL_SERVER_ERROR",
        message: "An unexpected error occurred."
      }
    });
  });
});
