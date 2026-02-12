import { apiFetch } from "@/lib/api/client";
import type { AdminRole, AdminUser, AdminUserListResponse } from "@/lib/types/user";

export const adminUsersApi = {
  list: (params?: { page?: number; limit?: number; search?: string; role_id?: string; is_active?: boolean }) => {
    const query = new URLSearchParams();
    if (params?.page) query.set("page", params.page.toString());
    if (params?.limit) query.set("limit", params.limit.toString());
    if (params?.search) query.set("search", params.search);
    if (params?.role_id) query.set("role_id", params.role_id);
    if (params?.is_active !== undefined) query.set("is_active", params.is_active.toString());
    const qs = query.toString();
    return apiFetch<AdminUserListResponse>(`/admin/users${qs ? `?${qs}` : ""}`);
  },
  get: (id: string) => apiFetch<AdminUser>(`/admin/users/${id}`),
  create: (payload: {
    email: string;
    password: string;
    first_name?: string;
    last_name?: string;
    role_id: string;
    is_active?: boolean;
  }) => apiFetch<AdminUser>("/admin/users", { method: "POST", body: JSON.stringify(payload) }),
  update: (id: string, payload: {
    email?: string;
    password?: string;
    first_name?: string;
    last_name?: string;
    role_id?: string;
    is_active?: boolean;
  }) => apiFetch<AdminUser>(`/admin/users/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  remove: (id: string) => apiFetch<void>(`/admin/users/${id}`, { method: "DELETE" }),
  roles: () => apiFetch<AdminRole[]>("/admin/users/roles")
};
