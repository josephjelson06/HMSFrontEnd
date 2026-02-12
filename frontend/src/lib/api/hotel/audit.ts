import { apiFetch } from "@/lib/api/client";
import { buildQueryString } from "@/lib/utils/query";
import type { AuditLogListResponse, AuditLogRecord } from "@/lib/types/audit";

export const hotelAuditApi = {
  list: (params: {
    page?: number;
    limit?: number;
    user_id?: string;
    action?: string;
    date_from?: string;
    date_to?: string;
  } = {}) => apiFetch<AuditLogListResponse>(`/hotel/audit${buildQueryString(params)}`),
  get: (id: string) => apiFetch<AuditLogRecord>(`/hotel/audit/${id}`)
};
