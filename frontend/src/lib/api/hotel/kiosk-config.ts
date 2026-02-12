import { apiFetch } from "@/lib/api/client";
import type { KioskListResponse } from "@/lib/types/kiosks";
import type { SettingListResponse } from "@/lib/types/settings";

export const hotelKioskConfigApi = {
  kiosks: (params?: { page?: number; limit?: number; search?: string; status?: string }) => {
    const query = new URLSearchParams();
    if (params?.page) query.set("page", params.page.toString());
    if (params?.limit) query.set("limit", params.limit.toString());
    if (params?.search) query.set("search", params.search);
    if (params?.status) query.set("status", params.status);
    const qs = query.toString();
    return apiFetch<KioskListResponse>(`/hotel/kiosks${qs ? `?${qs}` : ""}`);
  },
  settings: (page = 1, limit = 50) =>
    apiFetch<SettingListResponse>(`/hotel/settings?page=${page}&limit=${limit}&search=kiosk.`)
};
