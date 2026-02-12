import { apiFetch } from "@/lib/api/client";
import { buildQueryString } from "@/lib/utils/query";
import type { Room, RoomCreate, RoomListResponse, RoomUpdate } from "@/lib/types/rooms";

export const hotelRoomsApi = {
  list: (params?: { page?: number; limit?: number; search?: string; status?: string }) =>
    apiFetch<RoomListResponse>(`/hotel/rooms${buildQueryString(params)}`),
  get: (id: string) => apiFetch<Room>(`/hotel/rooms/${id}`),
  create: (payload: RoomCreate) =>
    apiFetch<Room>("/hotel/rooms", { method: "POST", body: JSON.stringify(payload) }),
  update: (id: string, payload: RoomUpdate) =>
    apiFetch<Room>(`/hotel/rooms/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  remove: (id: string) => apiFetch<void>(`/hotel/rooms/${id}`, { method: "DELETE" })
};
