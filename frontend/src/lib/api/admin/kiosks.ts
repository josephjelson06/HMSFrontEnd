import { apiFetch } from "@/lib/api/client";
import { buildQueryString } from "@/lib/utils/query";
import type { Kiosk, KioskCreate, KioskListResponse, KioskUpdate } from "@/lib/types/kiosks";

export const adminKiosksApi = {
  list: (params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    tenant_id?: string;
    hotel?: string;
  }) => apiFetch<KioskListResponse>(`/admin/kiosks${buildQueryString(params)}`),
  get: (id: string) => apiFetch<Kiosk>(`/admin/kiosks/${id}`),
  create: (payload: KioskCreate) =>
    apiFetch<Kiosk>("/admin/kiosks", { method: "POST", body: JSON.stringify(payload) }),
  update: (id: string, payload: KioskUpdate) =>
    apiFetch<Kiosk>(`/admin/kiosks/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  remove: (id: string) => apiFetch<void>(`/admin/kiosks/${id}`, { method: "DELETE" })
};
