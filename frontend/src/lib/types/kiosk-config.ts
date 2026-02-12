import type { Kiosk } from "@/lib/types/kiosks";
import type { Setting } from "@/lib/types/settings";

export interface HotelKioskConfigPayload {
  kiosks: Kiosk[];
  settings: Setting[];
}
