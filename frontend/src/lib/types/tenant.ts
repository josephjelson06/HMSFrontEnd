import type { PaginationMeta, PaginatedResponse } from './common';

export interface Hotel {
  id: string;
  name: string;
  slug: string;
  status: string;
  subscription_tier?: string | null;

  // Contact / owner (used by adapters)
  owner_name?: string | null;
  email?: string | null;
  mobile?: string | null;

  // Billing summary
  plan_name?: string | null;
  kiosks_count?: number | null;
  mrr_cents?: number | null;

  // Address / tax
  address?: string | null;
  gstin?: string | null;

  created_at?: string | null;
  updated_at?: string | null;
}

export type HotelListResponse = PaginatedResponse<Hotel>;

export interface HotelCreate {
  name: string;
  slug?: string;
  status?: string;
  subscription_tier?: string;
  owner_name?: string;
  email?: string;
  mobile?: string;
  address?: string;
  gstin?: string;
}

export interface HotelUpdate {
  name?: string;
  slug?: string;
  status?: string;
  subscription_tier?: string;
  owner_name?: string;
  email?: string;
  mobile?: string;
  address?: string;
  gstin?: string;
}

// Re-export for convenience
export type { PaginationMeta };
