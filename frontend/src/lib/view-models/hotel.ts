export interface GuestListItemViewModel {
  id: string;
  ref: string;
  name: string;
  room: string;
  status: string;
  kyc: string;
  source: string;
  balance: string;
}

export interface RoomListItemViewModel {
  id: string;
  building: string;
  roomNumber: string;
  roomType: string;
  status: string;
  guestName: string;
  rate: string;
}

export interface IncidentListItemViewModel {
  id: string;
  title: string;
  status: string;
  severity: string;
  category: string;
  occurredAt: string;
}
