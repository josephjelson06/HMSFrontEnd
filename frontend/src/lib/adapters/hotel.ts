import type { Guest } from "@/lib/types/guests";
import type { Incident } from "@/lib/types/incidents";
import type { Room } from "@/lib/types/rooms";
import type {
  GuestListItemViewModel,
  IncidentListItemViewModel,
  RoomListItemViewModel
} from "@/lib/view-models/hotel";
import { centsToInr, toUiDate, toUiStatus } from "@/lib/adapters/formatters";

export function toGuestListItem(guest: Guest): GuestListItemViewModel {
  return {
    id: guest.id,
    ref: guest.booking_id ?? guest.id,
    name: `${guest.first_name ?? ""} ${guest.last_name ?? ""}`.trim(),
    room: guest.room_number ?? "N/A",
    status: toUiStatus(guest.status),
    kyc: toUiStatus(String(guest.kyc_status ?? "pending")),
    source: guest.source ?? "N/A",
    balance: `INR ${Number(guest.balance ?? 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`
  };
}

export function toRoomListItem(room: Room & Record<string, unknown>): RoomListItemViewModel {
  return {
    id: room.id,
    building: String(room.building ?? "N/A"),
    roomNumber: room.number,
    roomType: room.room_type,
    status: toUiStatus(room.status),
    guestName: String(room.guest_name ?? "N/A"),
    rate: centsToInr(room.rate_cents ?? 0)
  };
}

export function toIncidentListItem(incident: Incident): IncidentListItemViewModel {
  return {
    id: incident.id,
    title: incident.title,
    status: toUiStatus(incident.status),
    severity: toUiStatus(incident.severity),
    category: toUiStatus(incident.category ?? "other"),
    occurredAt: toUiDate(incident.occurred_at)
  };
}
