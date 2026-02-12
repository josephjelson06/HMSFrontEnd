export interface AdminMetricViewModel {
  label: string;
  value: string;
  hint?: string;
}

export interface HotelListItemViewModel {
  id: string;
  name: string;
  owner: string;
  email: string;
  phone: string;
  plan: string;
  status: string;
  kiosks: number;
  mrr: string;
  address: string;
  gstin: string;
}

export interface KioskListItemViewModel {
  id: string;
  hotel: string;
  status: string;
  signal: number;
  battery: number;
  paper: number;
  lastSeen: string;
  firmware: string;
}

export interface InvoiceListItemViewModel {
  id: string;
  hotel: string;
  period: string;
  amount: string;
  status: string;
  dueDate: string;
}
