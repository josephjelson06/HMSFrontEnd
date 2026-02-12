import type { PaginationMeta, PaginatedResponse } from './common';

export interface HelpdeskTicket {
  id: string;
  tenant_id?: string | null;
  tenant_name?: string | null;
  requester_name?: string | null;
  requester_email?: string | null;
  subject: string;
  description?: string | null;
  status: string;
  priority: string;
  assigned_to?: string | null;
  assignee_email?: string | null;
  category?: string | null;
  linked_kiosk?: string | null;
  sla_breached?: boolean | null;
  closed_at?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export type HelpdeskListResponse = PaginatedResponse<HelpdeskTicket>;

export interface HelpdeskCreate {
  tenant_id?: string;
  requester_name?: string;
  requester_email?: string;
  subject: string;
  description?: string;
  status?: string;
  priority?: string;
  assigned_to?: string;
}

export interface HelpdeskUpdate {
  tenant_id?: string;
  requester_name?: string;
  requester_email?: string;
  subject?: string;
  description?: string;
  status?: string;
  priority?: string;
  assigned_to?: string;
  closed_at?: string;
}

// Re-export for convenience
export type { PaginationMeta };
