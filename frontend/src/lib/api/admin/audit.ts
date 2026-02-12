import { apiFetch } from "@/lib/api/client";
import { buildQueryString } from "@/lib/utils/query";
import type { AuditLogListResponse, AuditLogRecord } from "@/lib/types/audit";

export const adminAuditApi = {
  list: (params: {
    page?: number;
    limit?: number;
    tenant_id?: string;
    user_id?: string;
    action?: string;
    resource_type?: string;
    date_from?: string;
    date_to?: string;
  } = {}) => apiFetch<AuditLogListResponse>(`/admin/audit${buildQueryString(params)}`),
  get: (id: string) => apiFetch<AuditLogRecord>(`/admin/audit/${id}`)
};
