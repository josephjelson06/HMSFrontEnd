import { apiFetch } from "@/lib/api/client";
import type { Hotel, HotelListResponse } from "@/lib/types/tenant";

export const hotelAdminApi = {
  list: (params?: { page?: number; limit?: number; search?: string; status?: string }) => {
    const query = new URLSearchParams();
    if (params?.page) query.set("page", params.page.toString());
    if (params?.limit) query.set("limit", params.limit.toString());
    if (params?.search) query.set("search", params.search);
    if (params?.status) query.set("status", params.status);
    const qs = query.toString();
    return apiFetch<HotelListResponse>(`/admin/hotels${qs ? `?${qs}` : ""}`);
  },
  get: (id: string) => apiFetch<Hotel>(`/admin/hotels/${id}`),
  create: (payload: {
    name: string;
    slug?: string;
    status?: string;
    subscription_tier?: string;
  }) => apiFetch<Hotel>("/admin/hotels", { method: "POST", body: JSON.stringify(payload) }),
  update: (id: string, payload: {
    name?: string;
    slug?: string;
    status?: string;
    subscription_tier?: string;
  }) => apiFetch<Hotel>(`/admin/hotels/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  remove: (id: string) => apiFetch<void>(`/admin/hotels/${id}`, { method: "DELETE" })
};
