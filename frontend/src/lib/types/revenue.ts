export interface RevenueRoomType {
  id: string;
  name: string;
  total_rooms: number;
  rack_rate_cents: number;
}

export interface RevenueCell {
  room_type_id: string;
  date: string;
  rate_cents: number;
  available: number;
  is_blocked: boolean;
  booked_count: number;
}

export interface RevenueMatrix {
  start_date: string;
  days: number;
  room_types: RevenueRoomType[];
  cells: RevenueCell[];
}

export interface RevenueBulkUpdatePayload {
  room_type_ids: string[];
  date_from: string;
  date_to: string;
  rate_cents?: number;
  is_blocked?: boolean;
}

export interface RevenueBlockRangePayload {
  room_type_id: string;
  date_from: string;
  date_to: string;
  is_blocked: boolean;
}
