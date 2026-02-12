import type { PaginationMeta, PaginatedResponse } from './common';

export interface Guest {
  id: string;
  tenant_id: string;
  
  // Identity
  first_name: string;
  last_name: string;
  nationality?: string | null;
  passport_number?: string | null;
  dob?: string | null;

  // Contact
  email?: string | null;
  phone?: string | null;
  address?: string | null;

  // Stay Details
  booking_id?: string | null;
  room_number?: string | null;
  status: string;
  check_in_at?: string | null;
  check_out_at?: string | null;
  actual_check_in?: string | null;
  actual_check_out?: string | null;

  // Financials
  balance?: number;
  room_rate?: number;
  total_charges?: number;
  total_paid?: number;
  payment_method_last4?: string | null;
  currency?: string;

  // Marketing
  source?: string | null;
  loyalty_tier?: string | null;
  marketing_opt_in?: boolean;
  kyc_status?: string | null;

  // Metadata
  notes?: string | null;
  created_by_name?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export type GuestListResponse = PaginatedResponse<Guest>;

export interface GuestCreate {
  first_name: string;
  last_name: string;
  email?: string;
  phone?: string;
  status?: string;
  check_in_at?: string;
  check_out_at?: string;
  notes?: string;
}

export interface GuestUpdate {
  first_name?: string;
  last_name?: string;
  email?: string;
  phone?: string;
  status?: string;
  check_in_at?: string;
  check_out_at?: string;
  notes?: string;
}

// Re-export for convenience
export type { PaginationMeta };
