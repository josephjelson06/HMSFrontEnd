import { apiFetch } from "@/lib/api/client";
import { buildQueryString } from "@/lib/utils/query";
import type {
  ReportFilters,
  ReportDetail,
  ReportExport,
  ReportExportRequest,
  ReportsListResponse
} from "@/lib/types/reports";

export const hotelReportsApi = {
  list: (filters?: Pick<ReportFilters, "date_from" | "date_to">) =>
    apiFetch<ReportsListResponse>(
      `/hotel/reports${buildQueryString({
        date_from: filters?.date_from,
        date_to: filters?.date_to
      })}`
    ),
  get: (code: string, filters?: ReportFilters) =>
    apiFetch<ReportDetail>(
      `/hotel/reports/${code}${buildQueryString({
        date_from: filters?.date_from,
        date_to: filters?.date_to,
        status: filters?.status,
        sort_by: filters?.sort_by,
        sort_order: filters?.sort_order
      })}`
    ),
  export: (code: string, payload: ReportExportRequest) =>
    apiFetch<ReportExport>(`/hotel/reports/${code}/export`, {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  getExport: (exportId: string) =>
    apiFetch<ReportExport>(`/hotel/reports/exports/${exportId}`)
};
