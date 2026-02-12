import type { PaginationMeta, PaginatedResponse } from './common';

export interface Plan {
  id: string;
  name: string;
  code: string;
  description?: string | null;
  price_cents: number;
  currency: string;
  billing_interval: string;
  is_active: boolean;
  room_limit?: number | null;
  kiosk_limit?: number | null;
  support_tier?: string | null;
  subscribers_count?: number | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export type PlanListResponse = PaginatedResponse<Plan>;

export interface PlanCreate {
  name: string;
  code?: string;
  description?: string | null;
  price_cents: number;
  currency?: string;
  billing_interval?: string;
  is_active?: boolean;
}

export interface PlanUpdate {
  name?: string;
  code?: string;
  description?: string | null;
  price_cents?: number;
  currency?: string;
  billing_interval?: string;
  is_active?: boolean;
}

// Re-export for convenience
export type { PaginationMeta };
