import { apiFetch } from "@/lib/api/client";
import { buildQueryString } from "@/lib/utils/query";
import type { HotelRole, HotelUser, HotelUserCreate, HotelUserListResponse, HotelUserUpdate } from "@/lib/types/hotel-users";

export const hotelUsersApi = {
  list: (params?: { page?: number; limit?: number; search?: string; role_id?: string; is_active?: boolean }) =>
    apiFetch<HotelUserListResponse>(`/hotel/users${buildQueryString(params)}`),
  get: (id: string) => apiFetch<HotelUser>(`/hotel/users/${id}`),
  create: (payload: HotelUserCreate) =>
    apiFetch<HotelUser>("/hotel/users", { method: "POST", body: JSON.stringify(payload) }),
  update: (id: string, payload: HotelUserUpdate) =>
    apiFetch<HotelUser>(`/hotel/users/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  remove: (id: string) => apiFetch<void>(`/hotel/users/${id}`, { method: "DELETE" }),
  roles: () => apiFetch<HotelRole[]>("/hotel/users/roles")
};
