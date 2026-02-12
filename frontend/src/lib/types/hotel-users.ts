import type { PaginationMeta, PaginatedResponse } from './common';

export interface HotelRole {
  id: string;
  name: string;
  display_name: string;
  description?: string | null;
}

export interface HotelUser {
  id: string;
  email: string;
  first_name?: string | null;
  last_name?: string | null;
  is_active: boolean;
  roles: string[];
  created_at?: string | null;
  updated_at?: string | null;
}

export type HotelUserListResponse = PaginatedResponse<HotelUser>;

export interface HotelUserCreate {
  email: string;
  password: string;
  first_name?: string;
  last_name?: string;
  role_id: string;
  is_active?: boolean;
}

export interface HotelUserUpdate {
  email?: string;
  password?: string;
  first_name?: string;
  last_name?: string;
  role_id?: string;
  is_active?: boolean;
}

// Re-export for convenience
export type { PaginationMeta };
