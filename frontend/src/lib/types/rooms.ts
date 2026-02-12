import type { PaginationMeta, PaginatedResponse } from './common';

export interface Room {
  id: string;
  tenant_id: string;
  building?: string | null;
  number: string;
  room_type: string;
  floor?: string | null;
  status: string;
  capacity?: number | null;
  rate_cents?: number | null;
  currency: string;
  description?: string | null;

  // Occupancy snapshot (used by adapters)
  housekeeper?: string | null;
  guest_name?: string | null;
  last_update?: string | null;
  maintenance_note?: string | null;

  created_at?: string | null;
  updated_at?: string | null;
}

export type RoomListResponse = PaginatedResponse<Room>;

export interface RoomCreate {
  building?: string;
  number: string;
  room_type: string;
  floor?: string;
  status?: string;
  capacity?: number;
  rate_cents?: number;
  currency?: string;
  description?: string;
}

export interface RoomUpdate {
  building?: string;
  number?: string;
  room_type?: string;
  floor?: string;
  status?: string;
  capacity?: number;
  rate_cents?: number;
  currency?: string;
  description?: string;
}

// Re-export for convenience
export type { PaginationMeta };
