import type { AdminDashboardSummary } from "@/lib/types/dashboard";
import type { Hotel } from "@/lib/types/tenant";
import type { Kiosk } from "@/lib/types/kiosks";
import type { Invoice } from "@/lib/types/invoices";
import type {
  AdminMetricViewModel,
  HotelListItemViewModel,
  InvoiceListItemViewModel,
  KioskListItemViewModel
} from "@/lib/view-models/admin";
import { centsToInr, toUiDate, toUiStatus } from "@/lib/adapters/formatters";

export function toDashboardMetrics(summary: AdminDashboardSummary): AdminMetricViewModel[] {
  return [
    {
      label: "Active Hotels",
      value: summary.active_hotels.toLocaleString("en-IN"),
      hint: `${summary.new_hotels_last_30_days} new in last 30 days`
    },
    {
      label: "Monthly Revenue",
      value: centsToInr(summary.monthly_revenue_cents),
      hint: "Projected recurring revenue"
    },
    {
      label: "Outstanding Balance",
      value: centsToInr(summary.outstanding_balance_cents),
      hint: "Pending collections"
    },
    {
      label: "Open Helpdesk",
      value: summary.open_helpdesk_tickets.toLocaleString("en-IN"),
      hint: "Tickets requiring action"
    }
  ];
}

export function toHotelListItem(hotel: Hotel): HotelListItemViewModel {
  return {
    id: hotel.id,
    name: hotel.name,
    owner: hotel.owner_name ?? "N/A",
    email: hotel.email ?? "N/A",
    phone: hotel.mobile ?? "N/A",
    plan: hotel.plan_name ?? hotel.subscription_tier ?? "N/A",
    status: toUiStatus(hotel.status),
    kiosks: hotel.kiosks_count ?? 0,
    mrr: centsToInr(hotel.mrr_cents ?? 0),
    address: hotel.address ?? "N/A",
    gstin: hotel.gstin ?? "N/A"
  };
}

export function toKioskListItem(kiosk: Kiosk): KioskListItemViewModel {
  return {
    id: kiosk.id,
    hotel: kiosk.tenant_name ?? "N/A",
    status: toUiStatus(kiosk.status),
    signal: kiosk.signal ?? 0,
    battery: kiosk.battery ?? 0,
    paper: kiosk.paper ?? 0,
    lastSeen: toUiDate(kiosk.last_seen_at ?? ""),
    firmware: kiosk.firmware ?? "N/A"
  };
}

export function toInvoiceListItem(invoice: Invoice): InvoiceListItemViewModel {
  return {
    id: invoice.invoice_number || invoice.id,
    hotel: invoice.tenant_name ?? "N/A",
    period: invoice.period_label ?? "N/A",
    amount: centsToInr(invoice.amount_cents),
    status: toUiStatus(invoice.status),
    dueDate: toUiDate(invoice.due_at ?? null)
  };
}
