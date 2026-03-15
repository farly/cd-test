import { Brackets, type DataSource } from "typeorm";

import type {
  Customer,
  CustomerListParams,
  PaginatedCustomers
} from "../../domain/customer";
import type { CustomerRepository } from "../../domain/customer-repository";
import { CustomerEntity } from "./customer.entity";

interface CustomerRow {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  gender: string;
  ipAddress: string;
  company: string;
  city: string;
  title: string;
  website: string;
}

function escapeLikePattern(value: string): string {
  return value.replace(/[\\%_]/g, "\\$&");
}

function splitSearchTerms(search?: string): string[] {
  if (!search) {
    return [];
  }

  return search
    .split(/\s+/)
    .map((term) => term.trim())
    .filter(Boolean);
}

function buildLikePatterns(search?: string): string[] {
  return splitSearchTerms(search).map((term) => `%${escapeLikePattern(term)}%`);
}

function escapeFtsTerm(value: string): string {
  return value.replace(/"/g, "\"\"");
}

function buildFtsSearchQuery(search?: string): string | undefined {
  const terms = splitSearchTerms(search);

  if (terms.length === 0) {
    return undefined;
  }

  return terms.map((term) => `"${escapeFtsTerm(term)}"`).join(" ");
}

function canUseFullTextSearch(search?: string): boolean {
  const terms = splitSearchTerms(search);
  return terms.length > 0 && terms.every((term) => term.length >= 3);
}

function buildPaginatedCustomers(
  rows: Customer[],
  params: CustomerListParams,
  totalItems: number
): PaginatedCustomers {
  const { page, limit, search } = params;
  const totalPages = totalItems === 0 ? 0 : Math.ceil(totalItems / limit);

  return {
    data: rows,
    pagination: {
      page,
      limit,
      totalItems,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1 && totalItems > 0
    },
    filters: {
      search
    }
  };
}

export class TypeOrmCustomerRepository implements CustomerRepository {
  constructor(private readonly dataSource: DataSource) {}

  async upsertMany(customers: Customer[]): Promise<number> {
    const repository = this.dataSource.getRepository(CustomerEntity);
    await repository.upsert(customers, ["id"]);
    return customers.length;
  }

  async list(params: CustomerListParams): Promise<PaginatedCustomers> {
    if (canUseFullTextSearch(params.search)) {
      return this.listWithFullTextSearch(params);
    }

    return this.listWithStandardQuery(params);
  }

  private async listWithStandardQuery(params: CustomerListParams): Promise<PaginatedCustomers> {
    const { page, limit, search } = params;
    const offset = (page - 1) * limit;
    const repository = this.dataSource.getRepository(CustomerEntity);
    const searchTerms = buildLikePatterns(search);
    const queryBuilder = repository.createQueryBuilder("customer").orderBy("customer.id", "ASC");

    if (searchTerms.length > 0) {
      queryBuilder.where(
        new Brackets((outerWhere) => {
          for (const [index, searchTerm] of searchTerms.entries()) {
            outerWhere.andWhere(
              new Brackets((innerWhere) => {
                innerWhere
                  .where(`customer.firstName LIKE :search${index} ESCAPE '\\'`, {
                    [`search${index}`]: searchTerm
                  })
                  .orWhere(`customer.lastName LIKE :search${index} ESCAPE '\\'`, {
                    [`search${index}`]: searchTerm
                  })
                  .orWhere(`customer.email LIKE :search${index} ESCAPE '\\'`, {
                    [`search${index}`]: searchTerm
                  })
                  .orWhere(`customer.company LIKE :search${index} ESCAPE '\\'`, {
                    [`search${index}`]: searchTerm
                  })
                  .orWhere(`customer.city LIKE :search${index} ESCAPE '\\'`, {
                    [`search${index}`]: searchTerm
                  })
                  .orWhere(`customer.title LIKE :search${index} ESCAPE '\\'`, {
                    [`search${index}`]: searchTerm
                  });
              })
            );
          }
        })
      );
    }

    const [rows, totalItems] = await queryBuilder.skip(offset).take(limit).getManyAndCount();
    return buildPaginatedCustomers(rows, params, totalItems);
  }

  private async listWithFullTextSearch(params: CustomerListParams): Promise<PaginatedCustomers> {
    const { page, limit, search } = params;
    const offset = (page - 1) * limit;
    const searchQuery = buildFtsSearchQuery(search);

    if (!searchQuery) {
      return this.listWithStandardQuery(params);
    }

    const [rows, countRows] = await Promise.all([
      this.dataSource.query(
        `SELECT
          c.id AS id,
          c.first_name AS firstName,
          c.last_name AS lastName,
          c.email AS email,
          c.gender AS gender,
          c.ip_address AS ipAddress,
          c.company AS company,
          c.city AS city,
          c.title AS title,
          c.website AS website
        FROM customers AS c
        INNER JOIN customers_search ON customers_search.rowid = c.id
        WHERE customers_search MATCH ?
        ORDER BY bm25(customers_search), c.id ASC
        LIMIT ? OFFSET ?`,
        [searchQuery, limit, offset]
      ) as Promise<CustomerRow[]>,
      this.dataSource.query(
        `SELECT COUNT(*) AS totalItems
        FROM customers_search
        WHERE customers_search MATCH ?`,
        [searchQuery]
      ) as Promise<Array<{ totalItems: number }>>
    ]);

    const totalItems = Number(countRows[0]?.totalItems ?? 0);
    return buildPaginatedCustomers(rows, params, totalItems);
  }
}
