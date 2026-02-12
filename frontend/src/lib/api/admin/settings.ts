import { apiFetch } from "@/lib/api/client";
import type {
  Setting,
  SettingCreate,
  SettingListResponse,
  SettingUpdate
} from "@/lib/types/settings";

export const adminSettingsApi = {
  list: (page = 1, limit = 20, search?: string) => {
    const query = new URLSearchParams();
    query.set("page", String(page));
    query.set("limit", String(limit));
    if (search) query.set("search", search);
    return apiFetch<SettingListResponse>(`/admin/settings?${query.toString()}`);
  },
  get: (id: string) => apiFetch<Setting>(`/admin/settings/${id}`),
  create: (payload: SettingCreate) =>
    apiFetch<Setting>("/admin/settings", { method: "POST", body: JSON.stringify(payload) }),
  update: (id: string, payload: SettingUpdate) =>
    apiFetch<Setting>(`/admin/settings/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  remove: (id: string) => apiFetch<void>(`/admin/settings/${id}`, { method: "DELETE" })
};
