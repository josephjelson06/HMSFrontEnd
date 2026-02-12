import type { PaginationMeta, PaginatedResponse } from './common';

export interface Invoice {
  id: string;
  tenant_id: string;
  tenant_name?: string | null;
  subscription_id?: string | null;
  invoice_number: string;
  status: string;
  amount_cents: number;
  tax_cents?: number | null;
  base_amount_cents?: number | null;
  currency: string;
  issued_at?: string | null;
  due_at?: string | null;
  paid_at?: string | null;
  plan_name?: string | null;
  plan_code?: string | null;
  period_label?: string | null;
  days_overdue?: number | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export type InvoiceListResponse = PaginatedResponse<Invoice>;

export interface InvoiceCreate {
  tenant_id: string;
  subscription_id?: string;
  invoice_number?: string;
  status?: string;
  amount_cents: number;
  tax_cents?: number;
  currency?: string;
  issued_at?: string;
  due_at?: string;
}

export interface InvoiceUpdate {
  status?: string;
  amount_cents?: number;
  tax_cents?: number;
  paid_at?: string;
  due_at?: string;
}

// Re-export for convenience
export type { PaginationMeta };
