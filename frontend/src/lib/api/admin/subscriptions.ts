import { apiFetch } from "@/lib/api/client";
import type { Subscription, SubscriptionCreate, SubscriptionListResponse, SubscriptionUpdate } from "@/lib/types/subscriptions";

export const adminSubscriptionsApi = {
  list: (params?: { page?: number; limit?: number; search?: string; status?: string; plan?: string }) => {
    const query = new URLSearchParams();
    if (params?.page) query.set("page", params.page.toString());
    if (params?.limit) query.set("limit", params.limit.toString());
    if (params?.search) query.set("search", params.search);
    if (params?.status) query.set("status", params.status);
    if (params?.plan) query.set("plan", params.plan);
    const qs = query.toString();
    return apiFetch<SubscriptionListResponse>(`/admin/subscriptions${qs ? `?${qs}` : ""}`);
  },
  get: (id: string) => apiFetch<Subscription>(`/admin/subscriptions/${id}`),
  create: (payload: SubscriptionCreate) =>
    apiFetch<Subscription>("/admin/subscriptions", { method: "POST", body: JSON.stringify(payload) }),
  update: (id: string, payload: SubscriptionUpdate) =>
    apiFetch<Subscription>(`/admin/subscriptions/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  remove: (id: string) => apiFetch<void>(`/admin/subscriptions/${id}`, { method: "DELETE" })
};
