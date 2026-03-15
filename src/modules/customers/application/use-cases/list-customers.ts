import type {
  CustomerListParams,
  PaginatedCustomers
} from "../../domain/customer";
import type { CustomerRepository } from "../../domain/customer-repository";

export class ListCustomers {
  constructor(private readonly customerRepository: CustomerRepository) {}

  async execute(params: CustomerListParams): Promise<PaginatedCustomers> {
    return this.customerRepository.list(params);
  }
}
