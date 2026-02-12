import { apiFetch } from "@/lib/api/client";
import type { Booking, BookingCreate, BookingUpdate } from "@/lib/types/bookings";

export const hotelBookingsApi = {
  list: (params?: { search?: string; status?: string }) => {
    const query = new URLSearchParams();
    if (params?.search) query.set("search", params.search);
    if (params?.status) query.set("status", params.status);
    const qs = query.toString();
    return apiFetch<Booking[]>(`/hotel/bookings${qs ? `?${qs}` : ""}`);
  },
  get: (id: string) => apiFetch<Booking>(`/hotel/bookings/${id}`),
  create: (payload: BookingCreate) =>
    apiFetch<Booking>("/hotel/bookings", { method: "POST", body: JSON.stringify(payload) }),
  update: (id: string, payload: BookingUpdate) =>
    apiFetch<Booking>(`/hotel/bookings/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  remove: (id: string) => apiFetch<void>(`/hotel/bookings/${id}`, { method: "DELETE" })
};
