import { apiFetch } from "@/lib/api/client";
import { buildQueryString } from "@/lib/utils/query";
import type { Guest, GuestCreate, GuestListResponse, GuestUpdate } from "@/lib/types/guests";

export const hotelGuestsApi = {
  list: (params?: { page?: number; limit?: number; search?: string; status?: string }) =>
    apiFetch<GuestListResponse>(`/hotel/guests${buildQueryString(params)}`),
  get: (id: string) => apiFetch<Guest>(`/hotel/guests/${id}`),
  create: (payload: GuestCreate) =>
    apiFetch<Guest>("/hotel/guests", { method: "POST", body: JSON.stringify(payload) }),
  update: (id: string, payload: GuestUpdate) =>
    apiFetch<Guest>(`/hotel/guests/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  remove: (id: string) => apiFetch<void>(`/hotel/guests/${id}`, { method: "DELETE" })
};
