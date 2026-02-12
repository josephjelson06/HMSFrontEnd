import type { PaginationMeta, PaginatedResponse } from './common';

// Canonical AdminRole lives in roles.ts — re-export for backwards compat
export type { AdminRole } from './roles';

export interface AdminUser {
  id: string;
  email: string;
  first_name?: string | null;
  last_name?: string | null;
  phone?: string | null;
  is_active: boolean;
  roles: string[];
  role_label?: string | null;
  last_login_at?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export type AdminUserListResponse = PaginatedResponse<AdminUser>;

export interface AdminUserCreate {
  email: string;
  password: string;
  first_name?: string;
  last_name?: string;
  role_id: string;
  is_active?: boolean;
}

export interface AdminUserUpdate {
  email?: string;
  password?: string;
  first_name?: string;
  last_name?: string;
  role_id?: string;
  is_active?: boolean;
}

// Re-export for convenience
export type { PaginationMeta };
