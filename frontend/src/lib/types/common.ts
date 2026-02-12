/**
 * Shared pagination and response types.
 * One source-of-truth — imported by every entity type file.
 */

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: PaginationMeta;
}
