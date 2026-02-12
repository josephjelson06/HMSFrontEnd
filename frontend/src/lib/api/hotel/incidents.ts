import { apiFetch } from "@/lib/api/client";
import { buildQueryString } from "@/lib/utils/query";
import type {
  Incident,
  IncidentCreate,
  IncidentListResponse,
  IncidentUpdate
} from "@/lib/types/incidents";

export const hotelIncidentsApi = {
  list: (params?: { page?: number; limit?: number; search?: string; status?: string; severity?: string }) =>
    apiFetch<IncidentListResponse>(`/hotel/incidents${buildQueryString(params)}`),
  get: (id: string) => apiFetch<Incident>(`/hotel/incidents/${id}`),
  create: (payload: IncidentCreate) =>
    apiFetch<Incident>("/hotel/incidents", { method: "POST", body: JSON.stringify(payload) }),
  update: (id: string, payload: IncidentUpdate) =>
    apiFetch<Incident>(`/hotel/incidents/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  remove: (id: string) => apiFetch<void>(`/hotel/incidents/${id}`, { method: "DELETE" })
};
