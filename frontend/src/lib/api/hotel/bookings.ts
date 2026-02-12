import { apiFetch } from "@/lib/api/client";
import { buildQueryString } from "@/lib/utils/query";
import type { Booking, BookingCreate, BookingListResponse, BookingUpdate } from "@/lib/types/bookings";

export const hotelBookingsApi = {
  list: (params?: { page?: number; limit?: number; search?: string; status?: string }) =>
    apiFetch<BookingListResponse>(`/hotel/bookings${buildQueryString(params)}`),
  get: (id: string) => apiFetch<Booking>(`/hotel/bookings/${id}`),
  create: (payload: BookingCreate) =>
    apiFetch<Booking>("/hotel/bookings", { method: "POST", body: JSON.stringify(payload) }),
  update: (id: string, payload: BookingUpdate) =>
    apiFetch<Booking>(`/hotel/bookings/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  remove: (id: string) => apiFetch<void>(`/hotel/bookings/${id}`, { method: "DELETE" })
};
