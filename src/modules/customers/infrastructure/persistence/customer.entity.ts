import { EntitySchema } from "typeorm";

import type { Customer } from "../../domain/customer";

export const CustomerEntity = new EntitySchema<Customer>({
  name: "Customer",
  tableName: "customers",
  columns: {
    id: {
      type: Number,
      primary: true
    },
    firstName: {
      type: String,
      name: "first_name"
    },
    lastName: {
      type: String,
      name: "last_name"
    },
    email: {
      type: String
    },
    gender: {
      type: String
    },
    ipAddress: {
      type: String,
      name: "ip_address"
    },
    company: {
      type: String
    },
    city: {
      type: String
    },
    title: {
      type: String
    },
    website: {
      type: String
    }
  },
  indices: [
    {
      name: "idx_customers_last_name",
      columns: ["lastName"]
    },
    {
      name: "idx_customers_email",
      columns: ["email"]
    },
    {
      name: "idx_customers_company",
      columns: ["company"]
    }
  ]
});
