import { apiFetch } from "@/lib/api/client";
import { buildQueryString } from "@/lib/utils/query";
import type { AdminRole, AdminUser, AdminUserCreate, AdminUserListResponse, AdminUserUpdate } from "@/lib/types/user";

export const adminUsersApi = {
  list: (params?: { page?: number; limit?: number; search?: string; role_id?: string; is_active?: boolean }) =>
    apiFetch<AdminUserListResponse>(`/admin/users${buildQueryString(params)}`),
  get: (id: string) => apiFetch<AdminUser>(`/admin/users/${id}`),
  create: (payload: AdminUserCreate) =>
    apiFetch<AdminUser>("/admin/users", { method: "POST", body: JSON.stringify(payload) }),
  update: (id: string, payload: AdminUserUpdate) =>
    apiFetch<AdminUser>(`/admin/users/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  remove: (id: string) => apiFetch<void>(`/admin/users/${id}`, { method: "DELETE" }),
  roles: () => apiFetch<AdminRole[]>("/admin/users/roles")
};
