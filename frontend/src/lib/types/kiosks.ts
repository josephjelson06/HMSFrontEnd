import type { PaginationMeta, PaginatedResponse } from './common';

export interface Kiosk {
  id: string;
  tenant_id: string;
  tenant_name?: string | null;
  name: string;
  location?: string | null;
  status: string;
  device_id?: string | null;
  token_last4?: string | null;
  last_seen_at?: string | null;
  issued_token?: string | null;

  // Hardware telemetry (used by adapters / kiosk cards)
  signal?: number | null;
  battery?: number | null;
  paper?: number | null;
  firmware?: string | null;
  update_available?: boolean | null;
  health_status?: string | null;

  created_at?: string | null;
  updated_at?: string | null;
}

export type KioskListResponse = PaginatedResponse<Kiosk>;

export interface KioskCreate {
  tenant_id: string;
  name: string;
  location?: string;
  status?: string;
  device_id?: string;
}

export interface KioskUpdate {
  name?: string;
  location?: string;
  status?: string;
  device_id?: string;
  rotate_token?: boolean;
}

// Re-export for convenience
export type { PaginationMeta };
