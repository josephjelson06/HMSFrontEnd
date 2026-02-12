export interface Guest {
  id: string;
  tenant_id: string;
  
  // Identity
  first_name: string;
  last_name: string;
  nationality?: string | null;
  passport_number?: string | null;
  dob?: string | null; // Date of Birth

  // Contact
  email?: string | null;
  phone?: string | null;
  address?: string | null;

  // Stay Details
  booking_id?: string | null;
  room_number?: string | null;
  status: string; // 'booked' | 'checked_in' | 'checked_out' | 'cancelled' | 'no_show'
  check_in_at?: string | null;
  check_out_at?: string | null;
  actual_check_in?: string | null;
  actual_check_out?: string | null;

  // Financials
  balance?: number; // e.g. -150.00 (Due)
  room_rate?: number;
  total_charges?: number;
  total_paid?: number;
  payment_method_last4?: string | null;
  currency?: string; // e.g. 'USD'

  // Marketing
  source?: string | null; // 'expedia', 'walk_in', etc.
  loyalty_tier?: string | null; // 'gold', 'silver'
  marketing_opt_in?: boolean;
  kyc_status?: string | null;

  // Metadata
  notes?: string | null;
  created_by_name?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
}

export interface GuestListResponse {
  items: Guest[];
  pagination: PaginationMeta;
}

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
