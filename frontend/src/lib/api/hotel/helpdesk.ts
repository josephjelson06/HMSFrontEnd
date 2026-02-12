import { apiFetch } from "@/lib/api/client";
import type {
  HelpdeskCreate,
  HelpdeskListResponse,
  HelpdeskTicket,
  HelpdeskUpdate
} from "@/lib/types/helpdesk";

export const hotelHelpdeskApi = {
  list: (params?: { page?: number; limit?: number; search?: string; status?: string; priority?: string }) => {
    const query = new URLSearchParams();
    if (params?.page) query.set("page", params.page.toString());
    if (params?.limit) query.set("limit", params.limit.toString());
    if (params?.search) query.set("search", params.search);
    if (params?.status) query.set("status", params.status);
    if (params?.priority) query.set("priority", params.priority);
    const qs = query.toString();
    return apiFetch<HelpdeskListResponse>(`/hotel/helpdesk${qs ? `?${qs}` : ""}`);
  },
  get: (id: string) => apiFetch<HelpdeskTicket>(`/hotel/helpdesk/${id}`),
  create: (payload: HelpdeskCreate) =>
    apiFetch<HelpdeskTicket>("/hotel/helpdesk", { method: "POST", body: JSON.stringify(payload) }),
  update: (id: string, payload: HelpdeskUpdate) =>
    apiFetch<HelpdeskTicket>(`/hotel/helpdesk/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  remove: (id: string) => apiFetch<void>(`/hotel/helpdesk/${id}`, { method: "DELETE" })
};
