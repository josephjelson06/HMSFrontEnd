import { apiFetch } from "@/lib/api/client";
import type { Invoice, InvoiceCreate, InvoiceListResponse, InvoiceUpdate } from "@/lib/types/invoices";

export const adminInvoicesApi = {
  list: (params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    tenant_id?: string;
    date_from?: string;
    date_to?: string;
  }) => {
    const query = new URLSearchParams();
    if (params?.page) query.set("page", params.page.toString());
    if (params?.limit) query.set("limit", params.limit.toString());
    if (params?.search) query.set("search", params.search);
    if (params?.status) query.set("status", params.status);
    if (params?.tenant_id) query.set("tenant_id", params.tenant_id);
    if (params?.date_from) query.set("date_from", params.date_from);
    if (params?.date_to) query.set("date_to", params.date_to);
    const qs = query.toString();
    return apiFetch<InvoiceListResponse>(`/admin/invoices${qs ? `?${qs}` : ""}`);
  },
  get: (id: string) => apiFetch<Invoice>(`/admin/invoices/${id}`),
  create: (payload: InvoiceCreate) =>
    apiFetch<Invoice>("/admin/invoices", { method: "POST", body: JSON.stringify(payload) }),
  update: (id: string, payload: InvoiceUpdate) =>
    apiFetch<Invoice>(`/admin/invoices/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  remove: (id: string) => apiFetch<void>(`/admin/invoices/${id}`, { method: "DELETE" })
};
