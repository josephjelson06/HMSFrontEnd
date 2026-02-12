import type { PaginatedResponse } from './common';

export interface Booking {
  id: string;
  tenant_id?: string | null;
  room_id: string;
  room_number: string;
  guest_id?: string | null;
  guest_name: string;
  status: 'booked' | 'checked_in' | 'checked_out' | 'maintenance' | 'cancelled' | 'no_show';
  start_date: string;
  end_date: string;
  created_at?: string | null;
  updated_at?: string | null;
}

export type BookingListResponse = PaginatedResponse<Booking>;

export type BookingCreate = Omit<Booking, 'id' | 'created_at' | 'updated_at'>;
export type BookingUpdate = Partial<BookingCreate>;
