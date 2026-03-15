import type { Customer } from "../../domain/customer";
import type { CustomerRepository } from "../../domain/customer-repository";

export class ImportCustomers {
  constructor(private readonly customerRepository: CustomerRepository) {}

  async execute(customers: Customer[]): Promise<number> {
    return this.customerRepository.upsertMany(customers);
  }
}
