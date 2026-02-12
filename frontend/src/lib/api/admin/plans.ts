import { apiFetch } from "@/lib/api/client";
import type { Plan, PlanCreate, PlanListResponse, PlanUpdate } from "@/lib/types/plans";

export const adminPlansApi = {
  list: (params?: { page?: number; limit?: number; search?: string; status?: string }) => {
    const query = new URLSearchParams();
    if (params?.page) query.set("page", params.page.toString());
    if (params?.limit) query.set("limit", params.limit.toString());
    if (params?.search) query.set("search", params.search);
    if (params?.status) query.set("status", params.status);
    const qs = query.toString();
    return apiFetch<PlanListResponse>(`/admin/plans${qs ? `?${qs}` : ""}`);
  },
  get: (id: string) => apiFetch<Plan>(`/admin/plans/${id}`),
  create: (payload: PlanCreate) =>
    apiFetch<Plan>("/admin/plans", { method: "POST", body: JSON.stringify(payload) }),
  update: (id: string, payload: PlanUpdate) =>
    apiFetch<Plan>(`/admin/plans/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  remove: (id: string) => apiFetch<void>(`/admin/plans/${id}`, { method: "DELETE" })
};
