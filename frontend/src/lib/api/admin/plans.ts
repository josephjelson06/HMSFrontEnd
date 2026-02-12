import { apiFetch } from "@/lib/api/client";
import { buildQueryString } from "@/lib/utils/query";
import type { Plan, PlanCreate, PlanListResponse, PlanUpdate } from "@/lib/types/plans";

export const adminPlansApi = {
  list: (params?: { page?: number; limit?: number; search?: string; status?: string }) =>
    apiFetch<PlanListResponse>(`/admin/plans${buildQueryString(params)}`),
  get: (id: string) => apiFetch<Plan>(`/admin/plans/${id}`),
  create: (payload: PlanCreate) =>
    apiFetch<Plan>("/admin/plans", { method: "POST", body: JSON.stringify(payload) }),
  update: (id: string, payload: PlanUpdate) =>
    apiFetch<Plan>(`/admin/plans/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  remove: (id: string) => apiFetch<void>(`/admin/plans/${id}`, { method: "DELETE" })
};
