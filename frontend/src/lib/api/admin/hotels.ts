import { apiFetch } from "@/lib/api/client";
import { buildQueryString } from "@/lib/utils/query";
import type { Hotel, HotelCreate, HotelListResponse, HotelUpdate } from "@/lib/types/tenant";

export const hotelAdminApi = {
  list: (params?: { page?: number; limit?: number; search?: string; status?: string }) =>
    apiFetch<HotelListResponse>(`/admin/hotels${buildQueryString(params)}`),
  get: (id: string) => apiFetch<Hotel>(`/admin/hotels/${id}`),
  create: (payload: HotelCreate) =>
    apiFetch<Hotel>("/admin/hotels", { method: "POST", body: JSON.stringify(payload) }),
  update: (id: string, payload: HotelUpdate) =>
    apiFetch<Hotel>(`/admin/hotels/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  remove: (id: string) => apiFetch<void>(`/admin/hotels/${id}`, { method: "DELETE" })
};
