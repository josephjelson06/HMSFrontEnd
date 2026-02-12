import { apiFetch } from "@/lib/api/client";
import { buildQueryString } from "@/lib/utils/query";
import type {
  HelpdeskCreate,
  HelpdeskListResponse,
  HelpdeskTicket,
  HelpdeskUpdate
} from "@/lib/types/helpdesk";

export const adminHelpdeskApi = {
  list: (params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    priority?: string;
    tenant_id?: string;
    assigned_to?: string;
  }) => apiFetch<HelpdeskListResponse>(`/admin/helpdesk${buildQueryString(params)}`),
  get: (id: string) => apiFetch<HelpdeskTicket>(`/admin/helpdesk/${id}`),
  create: (payload: HelpdeskCreate) =>
    apiFetch<HelpdeskTicket>("/admin/helpdesk", { method: "POST", body: JSON.stringify(payload) }),
  update: (id: string, payload: HelpdeskUpdate) =>
    apiFetch<HelpdeskTicket>(`/admin/helpdesk/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  remove: (id: string) => apiFetch<void>(`/admin/helpdesk/${id}`, { method: "DELETE" })
};
