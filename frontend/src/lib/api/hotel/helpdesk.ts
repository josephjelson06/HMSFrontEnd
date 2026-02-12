import { apiFetch } from "@/lib/api/client";
import { buildQueryString } from "@/lib/utils/query";
import type {
  HelpdeskCreate,
  HelpdeskListResponse,
  HelpdeskTicket,
  HelpdeskUpdate
} from "@/lib/types/helpdesk";

export const hotelHelpdeskApi = {
  list: (params?: { page?: number; limit?: number; search?: string; status?: string; priority?: string }) =>
    apiFetch<HelpdeskListResponse>(`/hotel/helpdesk${buildQueryString(params)}`),
  get: (id: string) => apiFetch<HelpdeskTicket>(`/hotel/helpdesk/${id}`),
  create: (payload: HelpdeskCreate) =>
    apiFetch<HelpdeskTicket>("/hotel/helpdesk", { method: "POST", body: JSON.stringify(payload) }),
  update: (id: string, payload: HelpdeskUpdate) =>
    apiFetch<HelpdeskTicket>(`/hotel/helpdesk/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  remove: (id: string) => apiFetch<void>(`/hotel/helpdesk/${id}`, { method: "DELETE" })
};
