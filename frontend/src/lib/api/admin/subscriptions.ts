import { apiFetch } from "@/lib/api/client";
import { buildQueryString } from "@/lib/utils/query";
import type { Subscription, SubscriptionCreate, SubscriptionListResponse, SubscriptionUpdate } from "@/lib/types/subscriptions";

export const adminSubscriptionsApi = {
  list: (params?: { page?: number; limit?: number; search?: string; status?: string; plan?: string }) =>
    apiFetch<SubscriptionListResponse>(`/admin/subscriptions${buildQueryString(params)}`),
  get: (id: string) => apiFetch<Subscription>(`/admin/subscriptions/${id}`),
  create: (payload: SubscriptionCreate) =>
    apiFetch<Subscription>("/admin/subscriptions", { method: "POST", body: JSON.stringify(payload) }),
  update: (id: string, payload: SubscriptionUpdate) =>
    apiFetch<Subscription>(`/admin/subscriptions/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  remove: (id: string) => apiFetch<void>(`/admin/subscriptions/${id}`, { method: "DELETE" })
};
