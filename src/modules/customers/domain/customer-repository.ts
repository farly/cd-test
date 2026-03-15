import type { Customer, CustomerListParams, PaginatedCustomers } from "./customer";

export interface CustomerRepository {
  upsertMany(customers: Customer[]): Promise<number>;
  list(params: CustomerListParams): Promise<PaginatedCustomers>;
}
