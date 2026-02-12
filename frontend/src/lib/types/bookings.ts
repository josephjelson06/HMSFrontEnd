export interface Booking {
  id: string;
  room_id: string;
  room_number: string;
  guest_name: string;
  status: 'booked' | 'checked_in' | 'checked_out' | 'maintenance';
  start_date: string; // ISO 8601 YYYY-MM-DD
  end_date: string;   // ISO 8601 YYYY-MM-DD
}

export type BookingCreate = Omit<Booking, 'id'>;
export type BookingUpdate = Partial<BookingCreate>;
