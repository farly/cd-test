import type { RequestHandler } from "express";
import { z } from "zod";

import { RequestValidationError } from "../../../../shared/interfaces/http/http-errors";
import { ListCustomers } from "../../application/use-cases/list-customers";

const customerQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(25),
  search: z
    .string()
    .trim()
    .max(100)
    .optional()
    .transform((value) => (value && value.length > 0 ? value : undefined))
});

export function createListCustomersHandler(listCustomers: ListCustomers): RequestHandler {
  return async (req, res) => {
    const result = customerQuerySchema.safeParse(req.query);

    if (!result.success) {
      throw new RequestValidationError(
        "Invalid query parameters.",
        result.error.flatten().fieldErrors
      );
    }

    const customers = await listCustomers.execute(result.data);
    return res.json(customers);
  };
}
