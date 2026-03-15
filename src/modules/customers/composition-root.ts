import type { DataSource } from "typeorm";
import type { Router } from "express";

import { ImportCustomers } from "./application/use-cases/import-customers";
import { ListCustomers } from "./application/use-cases/list-customers";
import { createListCustomersHandler } from "./interfaces/http/list-customers.handler";
import { createCustomersRouter } from "./interfaces/http/customers.routes";
import { TypeOrmCustomerRepository } from "./infrastructure/persistence/typeorm-customer-repository";

export interface CustomersModule {
  basePath: string;
  router: Router;
  importCustomers: ImportCustomers;
}

export function createCustomersModule(dataSource: DataSource): CustomersModule {
  const customerRepository = new TypeOrmCustomerRepository(dataSource);
  const listCustomers = new ListCustomers(customerRepository);
  const importCustomers = new ImportCustomers(customerRepository);
  const listCustomersHandler = createListCustomersHandler(listCustomers);

  return {
    basePath: "/api/customers",
    router: createCustomersRouter(listCustomersHandler),
    importCustomers
  };
}
