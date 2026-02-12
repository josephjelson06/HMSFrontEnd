import { apiFetch } from "@/lib/api/client";
import { buildQueryString } from "@/lib/utils/query";
import type { KioskListResponse } from "@/lib/types/kiosks";
import type { SettingListResponse } from "@/lib/types/settings";

export const hotelKioskConfigApi = {
  kiosks: (params?: { page?: number; limit?: number; search?: string; status?: string }) =>
    apiFetch<KioskListResponse>(`/hotel/kiosks${buildQueryString(params)}`),
  settings: (page = 1, limit = 50) =>
    apiFetch<SettingListResponse>(`/hotel/settings${buildQueryString({ page, limit, search: "kiosk." })}`)
};
