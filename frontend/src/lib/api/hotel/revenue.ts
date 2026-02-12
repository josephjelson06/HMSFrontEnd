import { apiFetch } from "@/lib/api/client";
import type {
  RevenueBlockRangePayload,
  RevenueBulkUpdatePayload,
  RevenueMatrix
} from "@/lib/types/revenue";

export const hotelRevenueApi = {
  matrix: () => apiFetch<RevenueMatrix>("/hotel/revenue/matrix"),
  bulkUpdate: (payload: RevenueBulkUpdatePayload) =>
    apiFetch<{ success: boolean; updated_at: string }>("/hotel/revenue/bulk-update", {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  blockRange: (payload: RevenueBlockRangePayload) =>
    apiFetch<{ success: boolean; updated_at: string }>("/hotel/revenue/block-range", {
      method: "POST",
      body: JSON.stringify(payload)
    })
};
