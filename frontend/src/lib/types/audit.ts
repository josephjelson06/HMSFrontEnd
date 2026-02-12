import type { PaginationMeta, PaginatedResponse } from './common';

export interface AuditLogRecord {
  id: string;
  tenant_id?: string | null;
  user_id?: string | null;
  action: string;
  resource_type?: string | null;
  resource_id?: string | null;
  changes?: Record<string, unknown> | null;
  ip_address?: string | null;
  user_agent?: string | null;
  impersonated_by?: string | null;
  actor_name?: string | null;
  module?: string | null;
  description?: string | null;
  is_impersonated?: boolean | null;
  created_at?: string | null;
}

export type AuditLogListResponse = PaginatedResponse<AuditLogRecord>;

// Re-export for convenience
export type { PaginationMeta };
