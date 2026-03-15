export interface Customer {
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

export interface CustomerListParams {
  page: number;
  limit: number;
  search?: string;
}

export interface PaginatedCustomers {
  data: Customer[];
  pagination: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
  filters: {
    search?: string;
  };
}
