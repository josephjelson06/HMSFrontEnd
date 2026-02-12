import { apiFetch } from "@/lib/api/client";
import type { Kiosk, KioskCreate, KioskListResponse, KioskUpdate } from "@/lib/types/kiosks";

export const adminKiosksApi = {
  list: (params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    tenant_id?: string;
    hotel?: string;
  }) => {
    const query = new URLSearchParams();
    if (params?.page) query.set("page", params.page.toString());
    if (params?.limit) query.set("limit", params.limit.toString());
    if (params?.search) query.set("search", params.search);
    if (params?.status) query.set("status", params.status);
    if (params?.tenant_id) query.set("tenant_id", params.tenant_id);
    if (params?.hotel) query.set("hotel", params.hotel);
    const qs = query.toString();
    return apiFetch<KioskListResponse>(`/admin/kiosks${qs ? `?${qs}` : ""}`);
  },
  get: (id: string) => apiFetch<Kiosk>(`/admin/kiosks/${id}`),
  create: (payload: KioskCreate) =>
    apiFetch<Kiosk>("/admin/kiosks", { method: "POST", body: JSON.stringify(payload) }),
  update: (id: string, payload: KioskUpdate) =>
    apiFetch<Kiosk>(`/admin/kiosks/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  remove: (id: string) => apiFetch<void>(`/admin/kiosks/${id}`, { method: "DELETE" })
};
