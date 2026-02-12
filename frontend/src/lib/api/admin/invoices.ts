import { apiFetch } from "@/lib/api/client";
import { buildQueryString } from "@/lib/utils/query";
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
  }) => apiFetch<InvoiceListResponse>(`/admin/invoices${buildQueryString(params)}`),
  get: (id: string) => apiFetch<Invoice>(`/admin/invoices/${id}`),
  create: (payload: InvoiceCreate) =>
    apiFetch<Invoice>("/admin/invoices", { method: "POST", body: JSON.stringify(payload) }),
  update: (id: string, payload: InvoiceUpdate) =>
    apiFetch<Invoice>(`/admin/invoices/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  remove: (id: string) => apiFetch<void>(`/admin/invoices/${id}`, { method: "DELETE" })
};
