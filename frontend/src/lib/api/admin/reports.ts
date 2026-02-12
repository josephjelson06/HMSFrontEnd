import { apiFetch } from "@/lib/api/client";
import { buildQueryString } from "@/lib/utils/query";
import type {
  ReportFilters,
  ReportDetail,
  ReportExport,
  ReportExportRequest,
  ReportsListResponse
} from "@/lib/types/reports";

export const adminReportsApi = {
  list: (filters?: Pick<ReportFilters, "date_from" | "date_to">) =>
    apiFetch<ReportsListResponse>(
      `/admin/reports${buildQueryString({
        date_from: filters?.date_from,
        date_to: filters?.date_to
      })}`
    ),
  get: (code: string, filters?: ReportFilters) =>
    apiFetch<ReportDetail>(
      `/admin/reports/${code}${buildQueryString({
        date_from: filters?.date_from,
        date_to: filters?.date_to,
        status: filters?.status,
        sort_by: filters?.sort_by,
        sort_order: filters?.sort_order
      })}`
    ),
  export: (code: string, payload: ReportExportRequest) =>
    apiFetch<ReportExport>(`/admin/reports/${code}/export`, {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  getExport: (exportId: string) =>
    apiFetch<ReportExport>(`/admin/reports/exports/${exportId}`)
};
