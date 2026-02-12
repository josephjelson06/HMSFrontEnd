# FRONTEND CONTRACT NEEDS REPORT

Generated: 2026-02-11
Project root: `c:\Users\josep\Desktop\PartByPart\FrontEndAPI`
Scope: `frontend/` Next.js frontend (read-only analysis, no code changes)

Important runtime note:
- `frontend/src/server/api/proxy.ts` enables stub mode by default (`API_STUB_MODE` unset => stub ON).
- All frontend API calls currently resolve to mock/in-memory data via `frontend/src/server/stubs/router.ts` unless `API_STUB_MODE=false`.

SECTION 1: PAGE INVENTORY

## Routed Pages (User-facing)

| File Path | URL | What the Page Displays | Dynamic Data Displayed |
|---|---|---|---|
| `frontend/src/app/page.tsx` | `/` | Entry route that redirects to the super dashboard. | No rendered data; immediate redirect target (`/dashboard`). |
| `frontend/src/app/(super)/dashboard/page.tsx` | `/dashboard` | Super admin business overview dashboard with KPI cards, onboarding chart, and critical alerts. | `active_hotels`, `total_hotels`, `new_hotels_last_30_days`, `monthly_revenue_cents`, `outstanding_balance_cents`, derived fleet ratio, onboarding trend points (`month`,`count`), critical alert items (`id`,`type`,`message`,`time`), loading/error states. |
| `frontend/src/app/(super)/hotels/page.tsx` | `/hotels` | Hotels registry table with search/filter/pagination and actions for detail/impersonation. | Hotel list rows mapped from API: `id`,`name`,`owner_name`,`email`,`mobile`,`plan_name/subscription_tier`,`status`,`kiosks_count`,`mrr_cents`,`address`,`gstin`; query state (`search`,`status`,`page`,`limit`,`total`), loading/error. |
| `frontend/src/app/(super)/hotels/[hotelId]/page.tsx` | `/hotels/:hotelId` | Single hotel profile with summary cards plus kiosk, invoice, and audit activity tables. | Hotel core fields (`name`,`address`,`plan_name/subscription_tier`), kiosks (`id`,`status`,`last_seen_at`), invoices (`invoice_number/id`,`status`,`amount_cents`), audit logs (`action`,`resource_type`,`created_at`), derived summary (`activeKiosks`,`totalKiosks`,`totalRevenueCents`), loading/error. |
| `frontend/src/app/(super)/kiosks/page.tsx` | `/kiosks` | Kiosk fleet table with search/filter/pagination and link to detail. | Kiosk rows mapped to UI: `id`,`tenant_name`,`status`,`signal`,`battery`,`paper`,`last_seen_at`,`firmware`; query state (`search`,`status`,`page`,`limit`,`total`), loading/error. |
| `frontend/src/app/(super)/kiosks/[id]/page.tsx` | `/kiosks/:id` | Kiosk detail panel showing telemetry and device metadata. | `id`,`tenant_name`,`location`,`status`,`signal`,`battery`,`paper`,`device_id`,`firmware`,`update_available`,`last_seen_at`, loading/error. |
| `frontend/src/app/(super)/plans/page.tsx` | `/plans` | Plan catalog table. | Plan rows: `id`,`name`,`code`,`price_cents`,`billing_interval`,`is_active`,`subscribers_count`; query state (`search`,`page`,`limit`,`total`), loading/error. |
| `frontend/src/app/(super)/subscriptions/page.tsx` | `/subscriptions` | Subscription lifecycle table with plan/status filters. | Subscription rows: `id`,`tenant_name/tenant_id`,`plan_name/plan_code/plan_id`,`status`,`current_period_start`,`current_period_end`,`auto_renew`,`price_cents`; query state (`search`,`status`,`plan`,`page`,`limit`,`total`), loading/error. |
| `frontend/src/app/(super)/invoices/page.tsx` | `/invoices` | Invoices ledger table with status filter. | Invoice rows: `id`,`invoice_number`,`tenant_name/tenant_id`,`status`,`issued_at`,`due_at`,`paid_at`,`amount_cents`; query state (`search`,`status`,`page`,`limit`,`total`), loading/error. |
| `frontend/src/app/(super)/reports/page.tsx` | `/reports` | Report catalog and drill-down detail grid for a selected report code. | Report cards (`code`,`title`,`description`,`metrics[{label,value}]`), selected report detail (`filters`,`summary`,`columns`,`rows`), selected report code state, loading/error states. |
| `frontend/src/app/(super)/helpdesk/page.tsx` | `/helpdesk` | Platform helpdesk ticket table with status/priority filters. | Ticket rows: `id`,`subject`,`tenant_name`,`priority`,`status`,`assigned_to`,`updated_at`; query state (`search`,`status`,`priority`,`page`,`limit`,`total`), loading/error. |
| `frontend/src/app/(super)/users/page.tsx` | `/users` | Access control screen with two tabs: admin users and roles. | Users tab: `id`,`first_name`,`last_name`,`email`,`roles[]`,`is_active`,`created_at`; Roles tab: `id`,`name`,`display_name`,`description`,`is_system`; query state (`search`,`page`,`limit`,`tab`,`total`), loading/error. |
| `frontend/src/app/(super)/audit-logs/page.tsx` | `/audit-logs` | Platform audit events table filtered by action. | Audit rows: `id`,`action`,`resource_type`,`user_id`,`ip_address`,`created_at`; query state (`action`,`page`,`limit`,`total`), loading/error. |
| `frontend/src/app/(super)/settings/page.tsx` | `/settings` | Editable platform settings list with pagination and inline value editor. | Setting rows: `id`,`key`,`value`,`description`,`updated_at`; local edit state (`selectedId`,`selectedValue`), query state (`search`,`page`,`limit`,`total`), save message, loading/error. |
| `frontend/src/app/(super)/profile/page.tsx` | `/profile` | Admin profile and password change form. | Profile fields: `id`,`email`,`first_name`,`last_name`,`user_type`; form state for names/passwords; save/change-password result message, loading/saving/error. |
| `frontend/src/app/(hotel)/hotel/dashboard/page.tsx` | `/hotel/dashboard` | Property dashboard with operational KPIs and recent incidents. | `total_guests`,`active_guests`,`total_rooms`,`occupied_rooms`,`occupancy_rate`,`open_incidents`,`open_helpdesk_tickets`,`active_kiosks`,`outstanding_balance_cents`,`recent_incidents[{id,title,status,severity,occurred_at}]`, loading/error. |
| `frontend/src/app/(hotel)/hotel/rooms/page.tsx` | `/hotel/rooms` | Room inventory table with status filter and room detail side panel. | Room list mapped fields: `id/number`,`building`,`floor`,`room_type`,`status`,`guest_name`,`updated_at/created_at`,`is_dnd`,`has_incident`,`maintenance_note`,`maintenance_eta`,`housekeeper`; query state (`search`,`status`,`page`,`limit`,`total`), selected room state, loading/error. |
| `frontend/src/app/(hotel)/hotel/guests/page.tsx` | `/hotel/guests` | Guest registry table with status filters, guest detail side panel, and booking wizard modal. | Guest list mapped fields: `id`,`booking_id/ref`,`first_name`,`last_name`,`phone`,`email`,`room_number`,`room_type`,`check_in_at`,`check_out_at`,`kyc_status`,`balance`,`status`,`source`,`nationality`,`loyalty/visitCount`; query state (`search`,`status`,`page`,`limit`,`total`), selected guest state, booking wizard form state. |
| `frontend/src/app/(hotel)/hotel/help/page.tsx` | `/hotel/help` | Hotel helpdesk list with ticket creation modal and ticket detail modal. | Ticket rows: `id`,`subject`,`category`,`priority`,`status`,`created_at`,`updated_at`,`description`; query state (`search`,`status`,`priority`,`page`,`limit`,`total`), selected ticket state, create form state, loading/error. |
| `frontend/src/app/(hotel)/hotel/incidents/page.tsx` | `/hotel/incidents` | Incident record list with create incident modal and incident detail modal. | Incident rows mapped: `id`,`title/subject`,`category`,`severity/priority`,`status`,`room`,`booking_ref`,`guest_name`,`reported_by`,`assigned_to`,`created_at`,`updated_at`,`sla_breached`,`description`; query state (`search`,`status`,`priority`,`page`,`limit`,`total`), selected incident state, create form state, loading/error. |
| `frontend/src/app/(hotel)/hotel/kiosk-settings/page.tsx` | `/hotel/kiosk-settings` | Property kiosk assignment table plus editable kiosk-related settings keys. | Kiosk rows: `id`,`name`,`device_id`,`location`,`status`,`last_seen_at`; setting rows: `id`,`key`,`value`,`description`; query state (`search`,`status`,`page`,`limit`,`total`), per-setting draft/saving state, loading/error. |
| `frontend/src/app/(hotel)/hotel/revenue/page.tsx` | `/hotel/revenue` | Revenue matrix (room types x dates) with bulk rate apply and block/unblock operations. | Matrix: `start_date`,`days`,`room_types[{id,name,total_rooms,rack_rate_cents}]`,`cells[{room_type_id,date,rate_cents,available,is_blocked,booked_count}]`; selected room types, derived date headers, loading/saving/error. |
| `frontend/src/app/(hotel)/hotel/billing/page.tsx` | `/hotel/billing` | Subscription and billing summary with invoice history table. | Billing summary: `subscription`,`plan`,`invoices[]`; displayed `subscription.status`,`current_period_start`,`current_period_end`,`plan.name`,`plan.code`,`plan.price_cents`,`billing_interval`; invoice row fields as in invoices table; loading/error. |
| `frontend/src/app/(hotel)/hotel/reports/page.tsx` | `/hotel/reports` | Hotel report catalog and detail viewer. | Report cards and selected report detail (`summary`,`columns`,`rows`,`filters`) exactly like super reports but from hotel scope; loading/error. |
| `frontend/src/app/(hotel)/hotel/staff/page.tsx` | `/hotel/staff` | Team management with tabs for staff users and hotel roles; includes create user/role modals. | Staff rows: `id`,`email`,`first_name`,`last_name`,`roles[]`,`is_active`,`created_at`,`updated_at`; role rows: `id`,`name`,`display_name`,`description`,`is_system`,`permissions[]`; query state (`search`,`tab`,`page`,`limit`,`totals`), modal form state, loading/error. |
| `frontend/src/app/(hotel)/hotel/roles/page.tsx` | `/hotel/roles` | Wrapper route that opens the same Team Management component preselected to Roles tab. | Same dynamic data as `/hotel/staff` (roles-focused initial state). |
| `frontend/src/app/(hotel)/hotel/settings/page.tsx` | `/hotel/settings` | Editable property settings list with inline value editing. | Setting rows: `id`,`key`,`value`,`description`,`updated_at`; search, paging (`page`,`limit`,`total`), per-row draft/saving state, loading/error. |
| `frontend/src/app/(hotel)/hotel/profile/page.tsx` | `/hotel/profile` | Hotel staff profile editor + password change form. | Profile fields: `id`,`email`,`first_name`,`last_name`,`user_type`; form state for profile and password fields; save/change result message, loading/saving/error. |
| `frontend/src/app/(hotel)/hotel/audit/page.tsx` | `/hotel/audit` | Hotel audit forensics table with action and user filters. | Audit row mapping: `id`,`created_at->timestamp`,`user_id/actor_name`,`action`,`module/resource_type`,`description/resource_id`,`ip_address`; query state (`action`,`user_id`,`page`,`limit`,`total`), loading/error. |

## Layout-level dynamic UI state shared across routes

| File Path | URL Scope | Dynamic Data Displayed |
|---|---|---|
| `frontend/src/app/(super)/layout.tsx` | all `/dashboard`, `/hotels`, `/kiosks`, `/plans`, `/subscriptions`, `/invoices`, `/reports`, `/helpdesk`, `/users`, `/audit-logs`, `/settings`, `/profile` | Sidebar collapse/mobile states, impersonation banner/modal visibility, route path, theme mode. |
| `frontend/src/app/(hotel)/layout.tsx` | all `/hotel/*` routes | Sidebar collapse/mobile states, impersonation banner visibility, route path, theme mode. |

SECTION 2: DATA SHAPES

Notes:
- This section includes all data contracts found in `frontend/src/lib/types/*` and additional page-level local data structures.
- For duplicate names (for example `PaginationMeta`), each definition is listed with its source file.

## Core Domain Contracts (`frontend/src/lib/types`)

### `frontend/src/lib/types/api.ts`
- `AuthResponse`: `user: UserContext`, `permissions: string[]`, `tenant: TenantContext | null`, `impersonation?: ImpersonationContext | null`, `must_reset_password?: boolean`; used by `authApi` methods, expected by auth integration flows (currently not fully wired in routed pages).
- `ImpersonationStartRequest`: `tenant_id?: string`, `target_user_id?: string`, `reason?: string`; used by `authApi.startImpersonation` (not currently called by routed pages).
- `PasswordChangeRequest`: `current_password: string`, `new_password: string`; used by `/profile` and `/hotel/profile` password actions via `authApi.changePassword`.
- `PasswordChangeResponse`: `message: string`; used by `/profile` and `/hotel/profile` success UI.

### `frontend/src/lib/types/auth.ts`
- `UserType` (union): `"platform" | "admin" | "hotel"`; used by `UserContext`.
- `TenantContext`: `id: string`, `name: string`, `slug: string`; used in `AuthResponse`.
- `ImpersonationContext`: `active: boolean`, `tenant_id: string`, `tenant_name: string`, `session_id: string`, `started_at: string`, `admin_user_id?: string`, `target_user_id?: string`; used in `AuthResponse`.
- `UserContext`: `id: string`, `email: string`, `first_name?: string | null`, `last_name?: string | null`, `user_type: UserType`, `tenant_id?: string | null`, `roles: string[]`; used in `AuthResponse`.

### `frontend/src/lib/types/dashboard.ts`
- `RecentHotel` (type): `id: string`, `name: string`, `status: string`, `created_at?: string | null`; used by `AdminDashboardSummary`.
- `AdminDashboardSummary` (type): `total_hotels`, `active_hotels`, `active_subscriptions`, `open_helpdesk_tickets`, `monthly_revenue_cents`, `outstanding_balance_cents`, `new_hotels_last_30_days`, `recent_hotels: RecentHotel[]`; used by `/dashboard`.
- `RecentIncident` (type): `id`, `title`, `status`, `severity`, `occurred_at?`; used by `HotelDashboardSummary`.
- `HotelDashboardSummary` (type): `total_guests`, `active_guests`, `total_rooms`, `occupied_rooms`, `occupancy_rate`, `open_incidents`, `open_helpdesk_tickets`, `active_kiosks`, `outstanding_balance_cents`, `recent_incidents: RecentIncident[]`; used by `/hotel/dashboard`.

### `frontend/src/lib/types/tenant.ts`
- `Hotel`: `id`, `name`, `slug`, `status`, `subscription_tier?`, `created_at?`, `updated_at?`; used by `/hotels`, `/hotels/:hotelId`, and admin hotel APIs.
- `PaginationMeta`: `page`, `limit`, `total`; used by `HotelListResponse`.
- `HotelListResponse`: `items: Hotel[]`, `pagination: PaginationMeta`; used by `hotelAdminApi.list` and `/hotels`.

### `frontend/src/lib/types/kiosks.ts`
- `Kiosk`: `id`, `tenant_id`, `tenant_name?`, `name`, `location?`, `status`, `device_id?`, `token_last4?`, `last_seen_at?`, `issued_token?`, `created_at?`, `updated_at?`; used by `/kiosks`, `/kiosks/:id`, `/hotels/:hotelId`, `/hotel/kiosk-settings`.
- `PaginationMeta`: `page`, `limit`, `total`; used by `KioskListResponse`.
- `KioskListResponse`: `items: Kiosk[]`, `pagination: PaginationMeta`; used by kiosk list APIs.
- `KioskCreate`: `tenant_id`, `name`, `location?`, `status?`, `device_id?`; used by kiosk create APIs (not exposed in routed UI).
- `KioskUpdate`: `name?`, `location?`, `status?`, `device_id?`, `rotate_token?`; used by kiosk update APIs (not exposed in routed UI).

### `frontend/src/lib/types/plans.ts`
- `Plan`: `id`, `name`, `code`, `description?`, `price_cents`, `currency`, `billing_interval`, `is_active`, `created_at?`, `updated_at?`; used by `/plans`, `/hotel/billing`.
- `PaginationMeta`: `page`, `limit`, `total`; used by `PlanListResponse`.
- `PlanListResponse`: `items: Plan[]`, `pagination: PaginationMeta`; used by `adminPlansApi.list`.
- `PlanCreate`: `name`, `code?`, `description?`, `price_cents`, `currency?`, `billing_interval?`, `is_active?`; used by plan create API function.
- `PlanUpdate`: optional mutable fields from `Plan`; used by plan update API function.

### `frontend/src/lib/types/subscriptions.ts`
- `Subscription`: `id`, `tenant_id`, `tenant_name?`, `plan_id`, `plan_name?`, `plan_code?`, `status`, `start_date?`, `current_period_start?`, `current_period_end?`, `cancel_at?`, `canceled_at?`, `created_at?`, `updated_at?`; used by `/subscriptions`, `/hotel/billing`.
- `PaginationMeta`: `page`, `limit`, `total`; used by `SubscriptionListResponse`.
- `SubscriptionListResponse`: `items: Subscription[]`, `pagination: PaginationMeta`; used by `adminSubscriptionsApi.list`.
- `SubscriptionCreate`: `tenant_id`, `plan_id`, `status?`, `start_date?`, `current_period_end?`, `cancel_at?`; used by subscription create API function.
- `SubscriptionUpdate`: optional subscription fields; used by subscription update API function.

### `frontend/src/lib/types/invoices.ts`
- `Invoice`: `id`, `tenant_id`, `tenant_name?`, `subscription_id`, `invoice_number`, `status`, `amount_cents`, `currency`, `issued_at?`, `due_at?`, `paid_at?`, `notes?`, `plan_name?`, `plan_code?`, `created_at?`, `updated_at?`; used by `/invoices`, `/hotels/:hotelId`, `/hotel/billing`.
- `PaginationMeta`: `page`, `limit`, `total`; used by `InvoiceListResponse`.
- `InvoiceListResponse`: `items: Invoice[]`, `pagination: PaginationMeta`; used by `adminInvoicesApi.list`.
- `InvoiceCreate`: `tenant_id`, `subscription_id`, `invoice_number?`, `status?`, `amount_cents`, `currency?`, `issued_at?`, `due_at?`, `paid_at?`, `notes?`; used by invoice create API function.
- `InvoiceUpdate`: optional invoice fields; used by invoice update API function.

### `frontend/src/lib/types/helpdesk.ts`
- `HelpdeskTicket`: `id`, `tenant_id?`, `tenant_name?`, `requester_name?`, `requester_email?`, `subject`, `description?`, `status`, `priority`, `assigned_to?`, `assignee_email?`, `closed_at?`, `created_at?`, `updated_at?`; used by `/helpdesk` and `/hotel/help`.
- `PaginationMeta`: `page`, `limit`, `total`; used by `HelpdeskListResponse`.
- `HelpdeskListResponse`: `items: HelpdeskTicket[]`, `pagination: PaginationMeta`; used by helpdesk list APIs.
- `HelpdeskCreate`: `tenant_id?`, `requester_name?`, `requester_email?`, `subject`, `description?`, `status?`, `priority?`, `assigned_to?`; used by create ticket actions.
- `HelpdeskUpdate`: optional ticket fields plus `closed_at?`; used by update API function (not called in routed pages).

### `frontend/src/lib/types/incidents.ts`
- `Incident`: `id`, `tenant_id`, `title`, `description?`, `status`, `severity`, `category?`, `occurred_at?`, `resolved_at?`, `reported_by?`, `created_at?`, `updated_at?`; used by `/hotel/incidents` and `/hotel/dashboard` (recent incidents type variant).
- `PaginationMeta`: `page`, `limit`, `total`; used by `IncidentListResponse`.
- `IncidentListResponse`: `items: Incident[]`, `pagination: PaginationMeta`; used by incident list API.
- `IncidentCreate`: `title`, `description?`, `status?`, `severity?`, `category?`, `occurred_at?`, `resolved_at?`, `reported_by?`; used by incident create action on `/hotel/incidents`.
- `IncidentUpdate`: optional incident fields; used by update API function (not called in routed pages).

### `frontend/src/lib/types/rooms.ts`
- `Room`: `id`, `tenant_id`, `building?`, `number`, `room_type`, `floor?`, `status`, `capacity?`, `rate_cents?`, `currency`, `description?`, `created_at?`, `updated_at?`; used by room API and `/hotel/rooms` mapping.
- `PaginationMeta`: `page`, `limit`, `total`; used by `RoomListResponse`.
- `RoomListResponse`: `items: Room[]`, `pagination: PaginationMeta`; used by room list API.
- `RoomCreate`: `building?`, `number`, `room_type`, `floor?`, `status?`, `capacity?`, `rate_cents?`, `currency?`, `description?`; used by room create API function.
- `RoomUpdate`: optional mutable room fields; used by room update API function.

### `frontend/src/lib/types/guests.ts`
- `Guest`: `id`, `tenant_id`, identity fields (`first_name`,`last_name`,`nationality?`,`passport_number?`,`dob?`), contact fields (`email?`,`phone?`,`address?`), stay fields (`booking_id?`,`room_number?`,`status`,`check_in_at?`,`check_out_at?`,`actual_check_in?`,`actual_check_out?`), financial fields (`balance?`,`room_rate?`,`total_charges?`,`total_paid?`,`payment_method_last4?`,`currency?`), marketing fields (`source?`,`loyalty_tier?`,`marketing_opt_in?`), metadata (`notes?`,`created_by_name?`,`created_at?`,`updated_at?`); used by `/hotel/guests` and `guest-export`.
- `PaginationMeta`: `page`, `limit`, `total`; used by `GuestListResponse`.
- `GuestListResponse`: `items: Guest[]`, `pagination: PaginationMeta`; used by guest list API.
- `GuestCreate`: `first_name`, `last_name`, `email?`, `phone?`, `status?`, `check_in_at?`, `check_out_at?`, `notes?`; used by guest create API function.
- `GuestUpdate`: optional guest fields from create shape; used by guest update API function.

### `frontend/src/lib/types/billing.ts`
- `BillingSummary`: `subscription: Subscription | null`, `plan: Plan | null`, `invoices: Invoice[]`; used by `/hotel/billing`.

### `frontend/src/lib/types/bookings.ts`
- `Booking`: `id`, `room_id`, `room_number`, `guest_name`, `status` (`booked|checked_in|checked_out|maintenance`), `start_date`, `end_date`; defined for booking APIs (wizard UI currently not wired to this API).
- `BookingCreate`: `Omit<Booking,'id'>`; used by booking create API function.
- `BookingUpdate`: `Partial<BookingCreate>`; used by booking update API function.

### `frontend/src/lib/types/reports.ts`
- `ReportMetric`: `label`, `value` (`string | number`); used by report card/detail summary rendering.
- `ReportCard`: `code`, `title`, `description`, `metrics: ReportMetric[]`; used by `/reports` and `/hotel/reports` list screens.
- `ReportsListResponse`: `items: ReportCard[]`; used by reports list APIs.
- `ReportColumn`: `key`, `label`; used by report detail tables.
- `ReportDetail`: `code`, `title`, `description`, `filters: Record<string,string|null>`, `summary: ReportMetric[]`, `columns: ReportColumn[]`, `rows: Record<string,string|number|null>[]`; used by report detail pages.
- `ReportExport`: `id`, `report_code`, `export_format`, `status`, `file_name?`, `download_path?`, `error_message?`, `created_at?`, `completed_at?`; used by export APIs (not surfaced in routed UI).
- `ReportExportFormat`: `"csv" | "pdf" | "excel"`; used by export request.
- `ReportSortOrder`: `"asc" | "desc"`; used by filters.
- `ReportFilters`: `date_from?`, `date_to?`, `status?`, `sort_by?`, `sort_order?`; used by reports APIs.
- `ReportExportRequest`: `format`, `date_from?`, `date_to?`, `status?`, `sort_by?`, `sort_order?`; used by export APIs.

### `frontend/src/lib/types/audit.ts`
- `AuditLogRecord`: `id`, `tenant_id?`, `user_id?`, `action`, `resource_type?`, `resource_id?`, `changes?`, `ip_address?`, `user_agent?`, `impersonated_by?`, `created_at?`; used by `/audit-logs`, `/hotel/audit`, `/hotels/:hotelId`.
- `PaginationMeta`: `page`, `limit`, `total`; used by `AuditLogListResponse`.
- `AuditLogListResponse`: `items: AuditLogRecord[]`, `pagination: PaginationMeta`; used by audit list APIs.

### `frontend/src/lib/types/settings.ts`
- `JsonValue`: `Record<string,unknown> | unknown[] | string | number | boolean | null`; used by settings payloads.
- `Setting`: `id`, `key`, `value: JsonValue`, `description?`, `updated_by?`, `created_at?`, `updated_at?`; used by `/settings`, `/hotel/settings`, `/hotel/kiosk-settings`.
- `PaginationMeta`: `page`, `limit`, `total`; used by `SettingListResponse`.
- `SettingListResponse`: `items: Setting[]`, `pagination: PaginationMeta`; used by settings list APIs.
- `SettingCreate`: `key`, `value`, `description?`; used by settings create API functions.
- `SettingUpdate`: `value?`, `description?`; used by settings update actions.

### `frontend/src/lib/types/profile.ts`
- `Profile`: `id`, `email`, `first_name?`, `last_name?`, `user_type`, `created_at?`, `updated_at?`; used by `/profile` and `/hotel/profile`.
- `ProfileUpdate`: `first_name?`, `last_name?`; used by profile update actions.

### `frontend/src/lib/types/roles.ts`
- `PermissionOption`: `id`, `code`, `name`, `description?`, `resource`, `action`; used by admin role permission APIs.
- `AdminRole`: `id`, `name`, `display_name`, `description?`, `is_system`, `permissions: string[]`, `created_at?`, `updated_at?`; used in `/users` roles tab and admin role APIs.
- `AdminRoleCreate`: `name`, `display_name`, `description?`, `permissions`; used by admin role create API.
- `AdminRoleUpdate`: optional role fields; used by admin role update API.

### `frontend/src/lib/types/hotel-roles.ts`
- `HotelRole`: `id`, `name`, `display_name`, `description?`, `is_system`, `tenant_id?`, `permissions: string[]`; used by `/hotel/staff` and `/hotel/roles`.
- `HotelRoleCreate`: `name`, `display_name`, `description?`, `permissions`; used by create role modal action.
- `HotelRoleUpdate`: optional role fields; used by update role API function.
- `PermissionOption`: same field shape as admin permissions, hotel scope; used by hotel role permissions API.

### `frontend/src/lib/types/hotel-users.ts`
- `HotelRole` (lightweight role reference): `id`, `name`, `display_name`, `description?`; used by `hotelUsersApi.roles`.
- `HotelUser`: `id`, `email`, `first_name?`, `last_name?`, `is_active`, `roles: string[]`, `created_at?`, `updated_at?`; used by `/hotel/staff`.
- `PaginationMeta`: `page`, `limit`, `total`; used by `HotelUserListResponse`.
- `HotelUserListResponse`: `items: HotelUser[]`, `pagination: PaginationMeta`; used by `hotelUsersApi.list`.

### `frontend/src/lib/types/revenue.ts`
- `RevenueRoomType`: `id`, `name`, `total_rooms`, `rack_rate_cents`; used by `/hotel/revenue`.
- `RevenueCell`: `room_type_id`, `date`, `rate_cents`, `available`, `is_blocked`, `booked_count`; used by `/hotel/revenue`.
- `RevenueMatrix`: `start_date`, `days`, `room_types: RevenueRoomType[]`, `cells: RevenueCell[]`; used by `/hotel/revenue`.
- `RevenueBulkUpdatePayload`: `room_type_ids: string[]`, `date_from`, `date_to`, `rate_cents?`, `is_blocked?`; used by rack-rate apply action.
- `RevenueBlockRangePayload`: `room_type_id`, `date_from`, `date_to`, `is_blocked`; used by block/unblock action.

### `frontend/src/lib/types/kiosk-config.ts`
- `HotelKioskConfigPayload`: `kiosks: Kiosk[]`, `settings: Setting[]`; conceptual combined payload for kiosk configuration screens.

### `frontend/src/lib/types/user.ts`
- `AdminRole` (lightweight role reference): `id`, `name`, `display_name`, `description?`; used by `adminUsersApi.roles`.
- `AdminUser`: `id`, `email`, `first_name?`, `last_name?`, `is_active`, `roles: string[]`, `created_at?`, `updated_at?`; used by `/users` users tab.
- `PaginationMeta`: `page`, `limit`, `total`; used by `AdminUserListResponse`.
- `AdminUserListResponse`: `items: AdminUser[]`, `pagination: PaginationMeta`; used by `adminUsersApi.list`.

### `frontend/src/lib/types/firmware.ts` (defined, not currently used by routed pages)
- `FirmwareVersion`: `id`, `version`, `release_date`, `status`, `applicable_models`, `description?`, `download_url?`, `checksum?`; used by stub firmware endpoint path.
- `CreateFirmwarePayload`: `version`, `status`, `applicable_models`, `description?`; used by firmware create API concept (no routed UI).

## View-model Shapes (`frontend/src/lib/view-models`)

### `frontend/src/lib/view-models/admin.ts`
- `AdminMetricViewModel`: `label`, `value`, `hint?`; produced in dashboard adapter and used by `/dashboard` rendering.
- `HotelListItemViewModel`: `id`,`name`,`owner`,`email`,`phone`,`plan`,`status`,`kiosks`,`mrr`,`address`,`gstin`; used by `/hotels` table.
- `KioskListItemViewModel`: `id`,`hotel`,`status`,`signal`,`battery`,`paper`,`lastSeen`,`firmware`; used by `/kiosks` table.
- `InvoiceListItemViewModel`: `id`,`hotel`,`period`,`amount`,`status`,`dueDate`; produced by adapter but not currently rendered by routed invoice page.

### `frontend/src/lib/view-models/hotel.ts`
- `GuestListItemViewModel`: `id`,`ref`,`name`,`room`,`status`,`kyc`,`source`,`balance`; produced by adapter (not used directly; `/hotel/guests` maps locally).
- `RoomListItemViewModel`: `id`,`building`,`roomNumber`,`roomType`,`status`,`guestName`,`rate`; produced by adapter (not used directly; `/hotel/rooms` maps locally).
- `IncidentListItemViewModel`: `id`,`title`,`status`,`severity`,`category`,`occurredAt`; produced by adapter (not used directly; `/hotel/incidents` maps locally).

## Page-local and Component-local Data Structures

### Super workspace component shapes
- `HotelsProps` (`frontend/src/components/Hotels.tsx`): `onSelectHotel(hotelId)`, `onLoginAsAdmin?(hotelName)`; used by `/hotels` route wrapper.
- `HotelDetailsProps` (`frontend/src/components/HotelDetails.tsx`): `hotelId`, `onBack`, `onLoginAsAdmin?`; used by `/hotels/:hotelId`.
- `KioskFleetProps` (`frontend/src/components/KioskFleet.tsx`): `onNavigateDetail?`; used by `/kiosks`.
- `KioskDetailProps` (`frontend/src/components/KioskDetail.tsx`): `kioskId`, `onBack`; used by `/kiosks/:id`.
- `Tab` union (`frontend/src/components/UsersManagement.tsx`): `"users" | "roles"`; controls `/users` tab state.
- `CriticalAlertItem` (`frontend/src/components/CriticalAlertsFeed.tsx`): `id`,`type`,`message`,`time`; used by `/dashboard` alerts feed.
- `TenantOnboardingPoint` (`frontend/src/components/charts/TenantOnboardingTrend.tsx`): `month`,`count`; used by `/dashboard` trend chart.

### Hotel workspace component shapes
- `RoomStatus` (`frontend/src/components/hotel/RoomManagement.tsx`): `CLEAN_VACANT | DIRTY_VACANT | CLEAN_OCCUPIED | DIRTY_OCCUPIED | MAINTENANCE`; used by `/hotel/rooms`.
- `ViewMode` (`frontend/src/components/hotel/RoomManagement.tsx`): `GRID | LIST | TIMELINE` (currently not active in routed UI).
- `Room` (`frontend/src/components/hotel/RoomManagement.tsx`): `id`,`building`,`floor`,`category`,`status`,`guestName?`,`lastUpdate`,`isDND?`,`hasIncident?`,`maintenanceNote?`,`maintenanceETA?`,`type`,`housekeeper?`; used by `/hotel/rooms` table and detail panel.
- `KYCStatus` (`frontend/src/components/hotel/GuestRegistry.tsx`): `Verified | Pending | Manual Review | Failed`; used by `/hotel/guests`.
- `GuestStatus` (`frontend/src/components/hotel/GuestRegistry.tsx`): `Reserved | Checked-In | Checked-Out | Cancelled | No-Show`; used by `/hotel/guests`.
- `Guest` (`frontend/src/components/hotel/GuestRegistry.tsx` local UI shape): `id`,`refId`,`name`,`mobile`,`email`,`room`,`roomCategory`,`checkIn`,`checkOut`,`kycStatus`,`balance`,`status`,`source`,`nationality`,`isReturning`,`visitCount?`,`checkedInAt?`; used by `/hotel/guests` and `GuestDetailPanel`.
- `TicketCategory`/`TicketPriority`/`TicketStatus` (`frontend/src/components/hotel/HotelHelp.tsx`): hotel helpdesk UI enums.
- `Ticket` (`frontend/src/components/hotel/HotelHelp.tsx`): `id`,`subject`,`category`,`priority`,`status`,`createdAt`,`updatedAt`,`description`; used by `/hotel/help` and `HotelTicketDetailModal`.
- `IncidentCategory`/`IncidentPriority`/`IncidentStatus` (`frontend/src/components/hotel/IncidentsRecord.tsx`): incident UI enums.
- `Incident` (`frontend/src/components/hotel/IncidentsRecord.tsx` local UI shape): `id`,`category`,`subject`,`room`,`bookingRef?`,`guestName?`,`priority`,`status`,`reportedBy`,`assignedTo`,`createdAt`,`updatedAt`,`slaBreached`,`description`; used by `/hotel/incidents` and `IncidentDetailModal`.
- `AuditRow` (`frontend/src/components/hotel/HotelAudit.tsx`): `id`,`timestamp`,`userId`,`action`,`module`,`description`,`ip`; used by `/hotel/audit`.
- `Tab` union (`frontend/src/components/hotel/HotelUsers.tsx`): `STAFF | ROLES`; used by `/hotel/staff` and `/hotel/roles` wrapper.

### Modal payload shapes wired to backend
- `AddHotelUserModal` submit payload (`frontend/src/components/hotel/AddHotelUserModal.tsx`): `email`,`password`,`first_name?`,`last_name?`,`role_id`,`is_active?`; consumed by `/hotel/staff` create user action.
- `CreateHotelRoleModal` submit payload (`frontend/src/components/hotel/CreateHotelRoleModal.tsx`): `name`,`display_name`,`description?`,`permissions:string[]`; consumed by `/hotel/staff` create role action.
- `NewTicketModal` submit payload (`frontend/src/components/hotel/NewTicketModal.tsx`): `subject`,`description`,`priority`; mapped into `HelpdeskCreate`.
- `NewIncidentModal` submit payload (`frontend/src/components/hotel/NewIncidentModal.tsx`): `category`,`priority`,`room`,`assignedTo`,`subject`,`description`; mapped into `IncidentCreate`.

### App/layout/supporting state shapes
- `AppContextType` (`frontend/src/providers/AppContext.tsx`): view mode, sidebar/mobile flags, impersonation flags (`isImpersonating`,`impersonatedHotel`,`isImpModalOpen`) and action functions (`startImpersonation`,`confirmImpersonation`,`exitImpersonation`, etc.); used by both super/hotel layouts.
- `ThemeContextType` (`frontend/src/providers/ThemeProvider.tsx`): `isDarkMode`, `toggleTheme`; used across all pages.
- `RouteContext` (`frontend/src/app/api/[...path]/route.ts`): `params.path?: string[]`; used by API catch-all route.
- `JsonRecord` (`frontend/src/server/stubs/router.ts`): `Record<string, unknown>`; used by stub handlers for mock payload mutation/filtering.

## Hook and Utility Structures Relevant to Data Loading

- `CrudApi<T,TCreatePayload,TUpdatePayload>` (`frontend/src/lib/hooks/use-crud-page.ts`): required methods `list/create/update/remove` signatures for CRUD pages.
- `UseCrudPageConfig` (`frontend/src/lib/hooks/use-crud-page.ts`): `api`, `defaultForm`, `entityName`, transformers (`toCreatePayload`,`toUpdatePayload`,`toForm`), optional `limit`.
- `UseCrudPageReturn` (`frontend/src/lib/hooks/use-crud-page.ts`): standardized list/form/delete/search/pagination state and handlers.
- `UsePaginatedFetchConfig<T,TParams>` (`frontend/src/lib/hooks/use-paginated-fetch.ts`): `fetchFn`, `limit?`, `defaultParams?`, `entityName?`, `fetchOnMount?`.
- `UsePaginatedFetchReturn<T,TParams>` (`frontend/src/lib/hooks/use-paginated-fetch.ts`): `items`, `loading`, `error`, `page`, `limit`, `total`, `setPage`, `refresh`, `updateParams`.

## Additional types defined but currently not wired to routed page contracts

- `frontend/src/types/index.ts`: `ThemeContextType`, `StatCardProps`, `ChartData` (legacy/shared UI typing, not directly imported by routed pages).
- `frontend/src/lib/ui/navigation.ts`: `WorkspaceVariant`, `NavItemConfig`, `NavSectionConfig` (navigation config model; file currently not driving the active sidebar component).
- `frontend/src/lib/hooks/use-auth.ts`: references missing module `@/components/providers/auth-provider`; indicates incomplete auth context integration.

## Section 2 Completeness Addendum (previously omitted named interfaces/types)

All entries below include explicit `field: type` detail and where they are used.

### `frontend/src/components/Header.tsx`
- `HeaderProps`
  - `viewMode?: 'super' | 'hotel'`
  - `onNavigate?: (route: string) => void`
  - `onOpenMobileMenu?: () => void`
  - `isSidebarCollapsed?: boolean`
  - `onToggleSidebar?: () => void`
  - Used by: `Header` component, mounted in `frontend/src/app/(super)/layout.tsx` and `frontend/src/app/(hotel)/layout.tsx`.

### `frontend/src/components/Sidebar.tsx`
- `SidebarProps`
  - `currentRoute?: string`
  - `onNavigate?: (route: string) => void`
  - `viewMode?: 'super' | 'hotel'`
  - `onSwitchBack?: () => void`
  - `onSwitchToHotel?: () => void`
  - `isCollapsed?: boolean`
  - `onToggleCollapse?: () => void`
  - `isMobileOpen?: boolean`
  - `onCloseMobile?: () => void`
  - Used by: `Sidebar` component, mounted in `frontend/src/app/(super)/layout.tsx` and `frontend/src/app/(hotel)/layout.tsx`.

### `frontend/src/components/ui/Pagination.tsx`
- `PaginationProps`
  - `currentPage: number`
  - `totalPages: number`
  - `onPageChange: (page: number) => void`
  - `itemsPerPage: number`
  - `onItemsPerPageChange: (num: number) => void`
  - `totalItems: number`
  - Used by: routed list pages/components (`Hotels`, `KioskFleet`, `Plans`, `Subscriptions`, `Invoices`, `Helpdesk`, `UsersManagement`, `AuditLogs`, `PlatformSettings`, `RoomManagement`, `GuestRegistry`, `HotelHelp`, `IncidentsRecord`, `KioskSettings`, `PropertySettings`, `HotelUsers`, `HotelAudit`).

### `frontend/src/components/ui/GlassCard.tsx`
- `GlassCardProps`
  - `children: React.ReactNode`
  - `className?: string`
  - `noPadding?: boolean`
  - `style?: React.CSSProperties`
  - `onClick?: () => void`
  - `clipContent?: boolean`
  - Used by: shared across nearly all routed page components (cards, filters, tables, modals).

### `frontend/src/components/ui/GlassDropdown.tsx`
- `DropdownItem`
  - `icon?: React.ElementType`
  - `label: string`
  - `onClick?: () => void`
  - `variant?: 'default' | 'danger' | 'warning' | 'primary' | 'highlight' | 'selected'`
  - `hasSeparatorAfter?: boolean`
  - Used by: header menu action definitions in `frontend/src/components/Header.tsx`.
- `GlassDropdownProps`
  - `trigger: React.ReactNode`
  - `items: DropdownItem[]`
  - `align?: 'left' | 'right'`
  - `className?: string`
  - Used by: `Header` user-menu dropdown in both workspace layouts.

### `frontend/src/components/ui/ImpersonationBanner.tsx`
- `ImpersonationBannerProps`
  - `hotelName: string`
  - `onExit: () => void`
  - Used by: `frontend/src/app/(super)/layout.tsx`, `frontend/src/app/(hotel)/layout.tsx`.

### `frontend/src/components/ui/ImpersonationModal.tsx`
- `ImpersonationModalProps`
  - `isOpen: boolean`
  - `onClose: () => void`
  - `onConfirm: () => void`
  - `hotelName: string`
  - Used by: super workspace layout (`frontend/src/app/(super)/layout.tsx`) during impersonation confirmation.

### `frontend/src/components/CriticalAlertsFeed.tsx`
- `CriticalAlertsFeedProps`
  - `alerts: CriticalAlertItem[]`
  - Used by: `frontend/src/components/Dashboard.tsx` (`/dashboard` route).

### `frontend/src/components/charts/TenantOnboardingTrend.tsx`
- `TenantOnboardingTrendProps`
  - `data: TenantOnboardingPoint[]`
  - Used by: `frontend/src/components/Dashboard.tsx` (`/dashboard` route).

### `frontend/src/components/hotel/GuestDetailPanel.tsx`
- `GuestDetailPanelProps`
  - `isOpen: boolean`
  - `guest: Guest | null` (local `Guest` shape from `frontend/src/components/hotel/GuestRegistry.tsx`)
  - `onClose: () => void`
  - Used by: `GuestRegistry` (`/hotel/guests`).

### `frontend/src/components/hotel/RoomDetailPanel.tsx`
- `RoomDetailPanelProps`
  - `isOpen: boolean`
  - `room: Room | null` (local `Room` shape from `frontend/src/components/hotel/RoomManagement.tsx`)
  - `onClose: () => void`
  - Used by: `RoomManagement` (`/hotel/rooms`).

### `frontend/src/components/hotel/HotelTicketDetailModal.tsx`
- `HotelTicketDetailModalProps`
  - `isOpen: boolean`
  - `ticket: Ticket | null` (local `Ticket` shape from `frontend/src/components/hotel/HotelHelp.tsx`)
  - `onClose: () => void`
  - Used by: `HotelHelp` (`/hotel/help`).

### `frontend/src/components/hotel/IncidentDetailModal.tsx`
- `IncidentDetailModalProps`
  - `isOpen: boolean`
  - `incident: Incident | null` (local `Incident` shape from `frontend/src/components/hotel/IncidentsRecord.tsx`)
  - `onClose: () => void`
  - Used by: `IncidentsRecord` (`/hotel/incidents`).

### `frontend/src/components/hotel/NewTicketModal.tsx`
- `NewTicketModalProps`
  - `isOpen: boolean`
  - `onClose: () => void`
  - `onSubmit?: (payload: { subject: string; description: string; priority: 'low' | 'medium' | 'high' | 'critical' }) => Promise<void> | void`
  - `submitting?: boolean`
  - Used by: `HotelHelp` (`/hotel/help`).

### `frontend/src/components/hotel/NewIncidentModal.tsx`
- `NewIncidentModalProps`
  - `isOpen: boolean`
  - `onClose: () => void`
  - `onSubmit?: (payload: { category: string; priority: 'low' | 'medium' | 'high' | 'critical'; room: string; assignedTo: string; subject: string; description: string }) => Promise<void> | void`
  - `submitting?: boolean`
  - Used by: `IncidentsRecord` (`/hotel/incidents`).

### `frontend/src/components/hotel/NewBookingWizard.tsx`
- `NewBookingWizardProps`
  - `isOpen: boolean`
  - `onClose: () => void`
  - Used by: `GuestRegistry` (`/hotel/guests`).

### `frontend/src/components/hotel/AddHotelUserModal.tsx`
- `AddHotelUserModalProps`
  - `isOpen: boolean`
  - `onClose: () => void`
  - `roles: HotelRole[]`
  - `onSubmit?: (payload: { email: string; password: string; first_name?: string; last_name?: string; role_id: string; is_active?: boolean }) => Promise<void> | void`
  - `submitting?: boolean`
  - Used by: `HotelUsers` (`/hotel/staff` and `/hotel/roles` wrapper).

### `frontend/src/components/hotel/CreateHotelRoleModal.tsx`
- `CreateHotelRoleModalProps`
  - `isOpen: boolean`
  - `onClose: () => void`
  - `onSubmit?: (payload: { name: string; display_name: string; description?: string; permissions: string[] }) => Promise<void> | void`
  - `submitting?: boolean`
  - Used by: `HotelUsers` (`/hotel/staff` and `/hotel/roles` wrapper).

### Non-routed prototype component prop shapes (defined in repo, not mounted by current routes)
- `AddHotelModalProps` (`frontend/src/components/AddHotelModal.tsx`)
  - `isOpen: boolean`
  - `onClose: () => void`
  - Used by: `AddHotelModal` prototype flow.
- `AddUserModalProps` (`frontend/src/components/AddUserModal.tsx`)
  - `isOpen: boolean`
  - `onClose: () => void`
  - Used by: `AddUserModal` prototype flow.
- `CreateRoleModalProps` (`frontend/src/components/CreateRoleModal.tsx`)
  - `isOpen: boolean`
  - `onClose: () => void`
  - Used by: `CreateRoleModal` prototype flow.
- `CreatePlanPanelProps` (`frontend/src/components/CreatePlanPanel.tsx`)
  - `isOpen: boolean`
  - `onClose: () => void`
  - Used by: `CreatePlanPanel` prototype flow.
- `HelpdeskDetailModalProps` (`frontend/src/components/HelpdeskDetailModal.tsx`)
  - `isOpen: boolean`
  - `ticket: any`
  - `onClose: () => void`
  - Used by: `HelpdeskDetailModal` prototype flow.
- `InvoiceDetailModalProps` (`frontend/src/components/InvoiceDetailModal.tsx`)
  - `isOpen: boolean`
  - `invoice: any`
  - `onClose: () => void`
  - Used by: `InvoiceDetailModal` prototype flow.
- `BulkRateModalProps` (`frontend/src/components/hotel/BulkRateModal.tsx`)
  - `isOpen: boolean`
  - `onClose: () => void`
  - Used by: `BulkRateModal` prototype flow (separate from routed revenue manager implementation).
- `NewPOSBillModalProps` (`frontend/src/components/hotel/NewPOSBillModal.tsx`)
  - `isOpen: boolean`
  - `onClose: () => void`
  - Used by: `NewPOSBillModal` prototype flow.
- `NightAuditWizardProps` (`frontend/src/components/hotel/NightAuditWizard.tsx`)
  - `isOpen: boolean`
  - `onClose: () => void`
  - Used by: `NightAuditWizard` prototype flow.
- `OccupancyGaugeProps` (`frontend/src/components/hotel/OccupancyGauge.tsx`)
  - `percentage: number`
  - Used by: `OccupancyGauge` prototype dashboard widget.

### External imported type (not locally defined)
- `ClassValue` in `frontend/src/lib/utils/cn.ts` is imported from `clsx` (`import { clsx, type ClassValue } from "clsx"`), so it is an external library type rather than a local frontend data shape.

SECTION 3: DATA FETCHING

## A. Core fetch transport and API route plumbing

| File | Function | Calls | Expected Shape | Current Data Source |
|---|---|---|---|---|
| `frontend/src/lib/api/client.ts` | `ensureCsrfCookie()` | `GET {API_BASE}/auth/csrf` via browser `fetch` | no JSON body (204 expected), sets CSRF cookie | Mock/stub by default (`/api/auth/csrf`) unless stub mode disabled. |
| `frontend/src/lib/api/client.ts` | `apiFetch<T>(path, options)` | `fetch({API_BASE}{path})` with credentials + optional CSRF header | generic `T` JSON | Mock/stub by default through Next API catch-all. |
| `frontend/src/app/api/[...path]/route.ts` | `GET/POST/PUT/PATCH/DELETE/OPTIONS` handlers | delegates to `handleApiRequest` | passthrough response | Routes all frontend API calls under `/api/*`. |
| `frontend/src/server/api/proxy.ts` | `handleApiRequest(request,pathSegments)` | In stub mode: `handleStubRequest`; non-stub mode: `fetch(FLASK_API_ORIGIN + /api/{path})` | passthrough of upstream/stub payload | Stub ON by default unless `API_STUB_MODE=false`. |

## B. Auth API module (`frontend/src/lib/api/auth.ts`)

| Function | Path | Expected Response | Mock vs Real |
|---|---|---|---|
| `login(email,password)` | `POST /auth/login` | `AuthResponse` | Stub by default. |
| `refresh()` | `POST /auth/refresh` | `AuthResponse` | Stub by default. |
| `logout()` | `POST /auth/logout` | `{ success: boolean }` | Stub by default. |
| `me()` | `GET /auth/me` | `AuthResponse` | Stub by default. |
| `changePassword(payload)` | `POST /auth/password/change` | `PasswordChangeResponse` | Stub by default; called by `/profile` and `/hotel/profile`. |
| `startImpersonation(payload)` | `POST /auth/impersonation/start` | `AuthResponse` | Stub by default; API exists but not called by routed impersonation UI. |
| `stopImpersonation()` | `POST /auth/impersonation/stop` | `AuthResponse` | Stub by default; API exists but not called by routed impersonation UI. |

## C. Admin API modules (`frontend/src/lib/api/admin/*`)

| File | Function(s) | Path(s) | Expected Shape | Mock vs Real |
|---|---|---|---|---|
| `dashboard.ts` | `summary` | `GET /admin/dashboard/summary` | `AdminDashboardSummary` | Stub default; used by `/dashboard`. |
| `hotels.ts` | `list/get/create/update/remove` | `GET /admin/hotels`, `GET /admin/hotels/:id`, `POST /admin/hotels`, `PUT /admin/hotels/:id`, `DELETE /admin/hotels/:id` | `HotelListResponse`, `Hotel`, `Hotel`, `Hotel`, `void` | Stub default; `list/get` used by `/hotels` and `/hotels/:hotelId`. |
| `kiosks.ts` | `list/get/create/update/remove` | `GET /admin/kiosks`, `GET /admin/kiosks/:id`, `POST /admin/kiosks`, `PUT /admin/kiosks/:id`, `DELETE /admin/kiosks/:id` | `KioskListResponse`, `Kiosk`, `Kiosk`, `Kiosk`, `void` | Stub default; `list/get` used by `/kiosks`, `/kiosks/:id`, `/hotels/:hotelId`. |
| `plans.ts` | `list/get/create/update/remove` | `/admin/plans`, `/admin/plans/:id` | `PlanListResponse`, `Plan`, `Plan`, `Plan`, `void` | Stub default; `list` used by `/plans`. |
| `subscriptions.ts` | `list/get/create/update/remove` | `/admin/subscriptions`, `/admin/subscriptions/:id` | `SubscriptionListResponse`, `Subscription`, `Subscription`, `Subscription`, `void` | Stub default; `list` used by `/subscriptions`. |
| `invoices.ts` | `list/get/create/update/remove` | `/admin/invoices`, `/admin/invoices/:id` | `InvoiceListResponse`, `Invoice`, `Invoice`, `Invoice`, `void` | Stub default; `list` used by `/invoices` and `/hotels/:hotelId`. |
| `helpdesk.ts` | `list/get/create/update/remove` | `/admin/helpdesk`, `/admin/helpdesk/:id` | `HelpdeskListResponse`, `HelpdeskTicket`, `HelpdeskTicket`, `HelpdeskTicket`, `void` | Stub default; `list` used by `/helpdesk`. |
| `users.ts` | `list/get/create/update/remove/roles` | `/admin/users`, `/admin/users/:id`, `/admin/users/roles` | `AdminUserListResponse`, `AdminUser`, `AdminUser`, `AdminUser`, `void`, `AdminRole[]` | Stub default; `list` used by `/users`. |
| `roles.ts` | `list/get/create/update/remove/permissions` | `/admin/roles`, `/admin/roles/:id`, `/admin/roles/permissions` | `AdminRole[]`, `AdminRole`, `AdminRole`, `AdminRole`, `void`, `PermissionOption[]` | Stub default; `list` used by `/users` roles tab. |
| `audit.ts` | `list/get` | `GET /admin/audit`, `GET /admin/audit/:id` | `AuditLogListResponse`, `AuditLogRecord` | Stub default; `list` used by `/audit-logs` and `/hotels/:hotelId`. |
| `settings.ts` | `list/get/create/update/remove` | `/admin/settings`, `/admin/settings/:id` | `SettingListResponse`, `Setting`, `Setting`, `Setting`, `void` | Stub default; `list/update` used by `/settings`. |
| `profile.ts` | `get/update` | `GET /admin/profile`, `PUT /admin/profile` | `Profile`, `Profile` | Stub default; used by `/profile`. |
| `reports.ts` | `list/get/export/getExport` | `GET /admin/reports`, `GET /admin/reports/:code`, `POST /admin/reports/:code/export`, `GET /admin/reports/exports/:id` | `ReportsListResponse`, `ReportDetail`, `ReportExport`, `ReportExport` | Stub default; `list/get` used by `/reports`. |

## D. Hotel API modules (`frontend/src/lib/api/hotel/*`)

| File | Function(s) | Path(s) | Expected Shape | Mock vs Real |
|---|---|---|---|---|
| `dashboard.ts` | `summary` | `GET /hotel/dashboard/summary` | `HotelDashboardSummary` | Stub default; used by `/hotel/dashboard`. |
| `rooms.ts` | `list/get/create/update/remove` | `/hotel/rooms`, `/hotel/rooms/:id` | `RoomListResponse`, `Room`, `Room`, `Room`, `void` | Stub default; `list` used by `/hotel/rooms`. |
| `guests.ts` | `list/get/create/update/remove` | `/hotel/guests`, `/hotel/guests/:id` | `GuestListResponse`, `Guest`, `Guest`, `Guest`, `void` | Stub default; `list` used by `/hotel/guests`. |
| `helpdesk.ts` | `list/get/create/update/remove` | `/hotel/helpdesk`, `/hotel/helpdesk/:id` | `HelpdeskListResponse`, `HelpdeskTicket`, `HelpdeskTicket`, `HelpdeskTicket`, `void` | Stub default; `list/create` used by `/hotel/help`. |
| `incidents.ts` | `list/get/create/update/remove` | `/hotel/incidents`, `/hotel/incidents/:id` | `IncidentListResponse`, `Incident`, `Incident`, `Incident`, `void` | Stub default; `list/create` used by `/hotel/incidents`. |
| `kiosk-config.ts` | `kiosks/settings` | `GET /hotel/kiosks`, `GET /hotel/settings?...&search=kiosk.` | `KioskListResponse`, `SettingListResponse` | Stub default; used by `/hotel/kiosk-settings`. |
| `kiosks.ts` | `list/get/create/update/remove` | `/hotel/kiosks`, `/hotel/kiosks/:id` | `KioskListResponse`, `Kiosk`, `Kiosk`, `Kiosk`, `void` | Stub default; not directly called by routed page (kiosk-config wrapper is used). |
| `settings.ts` | `list/get/create/update/remove` | `/hotel/settings`, `/hotel/settings/:id` | `SettingListResponse`, `Setting`, `Setting`, `Setting`, `void` | Stub default; used by `/hotel/settings` and `/hotel/kiosk-settings` updates. |
| `users.ts` | `list/get/create/update/remove/roles` | `/hotel/users`, `/hotel/users/:id`, `/hotel/users/roles` | `HotelUserListResponse`, `HotelUser`, `HotelUser`, `HotelUser`, `void`, `HotelRole[]` | Stub default; `list/create` used by `/hotel/staff`. |
| `roles.ts` | `list/get/create/update/remove/permissions` | `/hotel/roles`, `/hotel/roles/:id`, `/hotel/roles/permissions` | `HotelRole[]`, `HotelRole`, `HotelRole`, `HotelRole`, `void`, `PermissionOption[]` | Stub default; `list/create` used by `/hotel/staff` and `/hotel/roles`. |
| `profile.ts` | `get/update` | `GET /hotel/profile`, `PUT /hotel/profile` | `Profile`, `Profile` | Stub default; used by `/hotel/profile`. |
| `audit.ts` | `list/get` | `GET /hotel/audit`, `GET /hotel/audit/:id` | `AuditLogListResponse`, `AuditLogRecord` | Stub default; used by `/hotel/audit`. |
| `reports.ts` | `list/get/export/getExport` | `GET /hotel/reports`, `GET /hotel/reports/:code`, `POST /hotel/reports/:code/export`, `GET /hotel/reports/exports/:id` | `ReportsListResponse`, `ReportDetail`, `ReportExport`, `ReportExport` | Stub default; `list/get` used by `/hotel/reports`. |
| `billing.ts` | `summary/invoices/invoice` | `GET /hotel/billing/summary`, `GET /hotel/billing/invoices`, `GET /hotel/billing/invoices/:id` | `BillingSummary`, `Invoice[]`, `Invoice` | Stub default; `summary` used by `/hotel/billing`. |
| `revenue.ts` | `matrix/bulkUpdate/blockRange` | `GET /hotel/revenue/matrix`, `POST /hotel/revenue/bulk-update`, `POST /hotel/revenue/block-range` | `RevenueMatrix`, `{success,updated_at}`, `{success,updated_at}` | Stub default; all 3 used by `/hotel/revenue`. |
| `bookings.ts` | `list/get/create/update/remove` | `/hotel/bookings`, `/hotel/bookings/:id` | `Booking[]`, `Booking`, `Booking`, `Booking`, `void` | Stub default; API exists but routed booking wizard is not yet wired to it. |

## E. Stub/mock data providers and hardcoded return functions

| File | Function/Data | Behavior | Real vs Mock |
|---|---|---|---|
| `frontend/src/server/stubs/router.ts` | `handleStubRequest`, `handleAuth`, `handleAdmin`, `handleHotel`, `collectionRoutes` | In-memory CRUD, filtering, and pagination for all `/auth`, `/admin`, `/hotel` endpoints. | Pure mock/hardcoded behavior. |
| `frontend/src/server/stubs/data.ts` | `stubStore` payload trees | Hardcoded entities for hotels, kiosks, plans, subscriptions, invoices, users, roles, settings, reports, billing, revenue matrix, etc. | Pure mock/hardcoded data store. |
| `frontend/src/lib/hooks/use-crud-page.ts` | internal `fetchData` callback using configurable `api.list` | Generic expected-fetch hook for CRUD pages. | Fetch-capable scaffold; currently not used by routed pages. |
| `frontend/src/lib/hooks/use-paginated-fetch.ts` | `refresh()` via injected `fetchFn` | Generic expected-fetch hook for paginated lists. | Fetch-capable scaffold; currently not used by routed pages. |

## F. Route components and hooks that currently trigger loading

All routed pages load data using `useEffect` + API module functions:
- Super routes: `/dashboard`, `/hotels`, `/hotels/:hotelId`, `/kiosks`, `/kiosks/:id`, `/plans`, `/subscriptions`, `/invoices`, `/reports`, `/helpdesk`, `/users`, `/audit-logs`, `/settings`, `/profile`.
- Hotel routes: `/hotel/dashboard`, `/hotel/rooms`, `/hotel/guests`, `/hotel/help`, `/hotel/incidents`, `/hotel/kiosk-settings`, `/hotel/revenue`, `/hotel/billing`, `/hotel/reports`, `/hotel/staff`, `/hotel/roles`, `/hotel/settings`, `/hotel/profile`, `/hotel/audit`.

SECTION 4: USER ACTIONS

## A. Implemented actions already calling backend endpoints

| File / Component | User Action | Data Sent | UI Expected Response |
|---|---|---|---|
| `frontend/src/components/AdminProfile.tsx` (`AdminProfile`) | Click `Save Changes` for profile | `PUT /admin/profile` with `{ first_name, last_name }` | Updated `Profile` object; show success message. |
| `frontend/src/components/AdminProfile.tsx` (`AdminProfile`) | Click `Update Password` | `POST /auth/password/change` with `{ current_password, new_password }` | `PasswordChangeResponse.message`; clear password fields. |
| `frontend/src/components/PlatformSettings.tsx` (`PlatformSettings`) | Edit setting and click `Save Setting` | `PUT /admin/settings/:id` with parsed `{ value }` | Updated setting; list reload and success message. |
| `frontend/src/components/hotel/HotelHelp.tsx` (`HotelHelp`) | Submit `Raise Ticket` modal | `POST /hotel/helpdesk` with `{ subject, description, priority, status:'open' }` | New ticket created; list reload. |
| `frontend/src/components/hotel/IncidentsRecord.tsx` (`IncidentsRecord`) | Submit `Raise Incident` modal | `POST /hotel/incidents` with mapped `{ title, description, status:'open', severity, category, reported_by }` | New incident created; list reload. |
| `frontend/src/components/hotel/KioskSettings.tsx` (`KioskSettings`) | Save kiosk setting row | `PUT /hotel/settings/:id` with parsed `{ value }` | Updated setting; refetch data. |
| `frontend/src/components/hotel/PropertySettings.tsx` (`PropertySettings`) | Save property setting row | `PUT /hotel/settings/:id` with parsed `{ value }` | Updated setting; refetch data. |
| `frontend/src/components/hotel/HotelUsers.tsx` (`HotelUsers`) | Submit `Add Staff` modal | `POST /hotel/users` with `{ email, password, first_name?, last_name?, role_id, is_active? }` | New user created; users list reload. |
| `frontend/src/components/hotel/HotelUsers.tsx` (`HotelUsers`) | Submit `Create Role` modal | `POST /hotel/roles` with `{ name, display_name, description?, permissions[] }` | New role created; roles list reload. |
| `frontend/src/components/hotel/StaffProfile.tsx` (`StaffProfile`) | Click `Save Profile` | `PUT /hotel/profile` with `{ first_name, last_name }` | Updated `Profile`; success message. |
| `frontend/src/components/hotel/StaffProfile.tsx` (`StaffProfile`) | Click `Change Password` | `POST /auth/password/change` with `{ current_password, new_password }` | Success message; clear password fields. |
| `frontend/src/components/hotel/RateInventoryManager.tsx` (`RateInventoryManager`) | Click `Apply Rack Rate` | one or more `POST /hotel/revenue/bulk-update` with `{ room_type_ids, date_from, date_to, rate_cents }` | `{ success, updated_at }`; matrix reload. |
| `frontend/src/components/hotel/RateInventoryManager.tsx` (`RateInventoryManager`) | Click matrix cell to block/unblock | `POST /hotel/revenue/block-range` with `{ room_type_id, date_from, date_to, is_blocked }` | `{ success, updated_at }`; matrix reload. |

## B. UI actions that should call backend but currently do not

| File / Component | User Action | Data That Should Be Sent | Response UI Expects |
|---|---|---|---|
| `frontend/src/providers/AppContext.tsx` + `/hotels` and `/hotels/:hotelId` flows | Confirm impersonation / exit impersonation | Should call `POST /auth/impersonation/start` with `tenant_id` (and optional reason/target), and `POST /auth/impersonation/stop` | Updated auth/tenant/impersonation context; route switch with authoritative session state. |
| `frontend/src/components/Header.tsx` and `frontend/src/components/Sidebar.tsx` | Click `Log Out` | Should call `POST /auth/logout` | Clear session/cookies, redirect to login/entry route. |
| `frontend/src/components/KioskDetail.tsx` | Click `Refresh Telemetry` | Likely `POST /admin/kiosks/:id/refresh` or `POST /admin/kiosks/:id/commands` | Fresh kiosk telemetry snapshot and updated timestamps. |
| `frontend/src/components/hotel/NewBookingWizard.tsx` | Click `Activate Check-In` | Should create booking/guest/payment records (`POST /hotel/bookings`, optional `POST /hotel/guests`, billing/preauth endpoint) | Booking reference, assigned room state, guest status update, payment confirmation. |
| `frontend/src/components/hotel/GuestDetailPanel.tsx` | `Check-In Now`, `Settle & Check-Out`, C-form resubmit, ledger/history actions | Should send booking status transitions, settlement/payment payloads, compliance updates | Updated guest/booking statuses, invoice/settlement state, compliance IDs/timestamps. |
| `frontend/src/components/hotel/RoomDetailPanel.tsx` | Change housekeeping status, assign housekeeper, DND toggle, maintenance mark/resolve, report incident | Should call room update + maintenance/incident endpoints | Updated room state and room audit timeline. |
| `frontend/src/components/hotel/HotelTicketDetailModal.tsx` | Send reply, reassign owner, mark resolved | Should call ticket comment/update endpoints (`PUT /hotel/helpdesk/:id` plus thread endpoint) | Updated ticket thread, status, assignment metadata. |
| `frontend/src/components/hotel/IncidentDetailModal.tsx` | Send updates, reassign, resolve/close incident | Should call incident update/comment endpoints (`PUT /hotel/incidents/:id`) | Updated incident timeline/status/owner and SLA state. |

## C. Additional backend-needing actions in non-routed prototype components

These components are in the repo and represent likely future workflows, but are not mounted by current routes:
- `frontend/src/components/AddHotelModal.tsx`: tenant onboarding wizard implies hotel create + contact/subscription/kiosk assignment endpoints.
- `frontend/src/components/AddUserModal.tsx`: admin user invite/create endpoint.
- `frontend/src/components/CreateRoleModal.tsx`: admin role creation and permission assignment endpoint.
- `frontend/src/components/CreatePlanPanel.tsx`: plan create/publish endpoint.
- `frontend/src/components/HelpdeskDetailModal.tsx`: ticket thread, reassignment, resolution endpoints.
- `frontend/src/components/InvoiceDetailModal.tsx`: invoice void/reminder/mark-paid endpoints.
- `frontend/src/components/hotel/BulkRateModal.tsx`: bulk revenue update/block endpoints (logic exists in separate routed page).
- `frontend/src/components/hotel/NightAuditWizard.tsx`: night audit commit endpoint and compliance override logging endpoint.
- `frontend/src/components/hotel/NewPOSBillModal.tsx`: POS bill create/pay endpoint.

SECTION 5: AUTHENTICATION

Current auth status: partially scaffolded, not fully implemented in routed UI.

Implemented pieces:
- Auth API contract exists in `frontend/src/lib/api/auth.ts` for login/refresh/logout/me/password-change/impersonation start-stop.
- CSRF + cookie-aware request transport exists in `frontend/src/lib/api/client.ts`:
  - Mutating requests auto-bootstrap CSRF via `GET /auth/csrf`.
  - Sends `X-CSRF-Token` from cookie and includes credentials.
- Backend proxy/catch-all exists (`frontend/src/app/api/[...path]/route.ts`, `frontend/src/server/api/proxy.ts`).
- Stub auth handlers exist (`frontend/src/server/stubs/router.ts`) for all auth endpoints.

Missing or incomplete pieces:
- No login page route exists in `frontend/src/app/*`.
- No auth middleware/route guard/protected route wrapper is present.
- Super and hotel routes are URL-accessible without a verified session gate.
- `frontend/src/lib/hooks/use-auth.ts` depends on missing file `@/components/providers/auth-provider`.
- Impersonation UI currently uses local React state only (`AppContext`) and does not call auth impersonation APIs.
- Logout UI controls do not call `authApi.logout`.

Assessment:
- Authentication is not absent, but it is incomplete end-to-end.
- API contract and transport are present.
- Route-level enforcement and real session wiring are currently missing.

SECTION 6: SUMMARY TABLE

| Page Name | URL | Data Endpoints Needed | Action Endpoints Needed | Current State (real data / mock data / no data) |
|---|---|---|---|---|
| Home Redirect | `/` | none | none | no data (redirect only) |
| Business Overview | `/dashboard` | `GET /admin/dashboard/summary` | none | mock data by default (real-capable via proxy) |
| Hotels Registry | `/hotels` | `GET /admin/hotels` | `POST /auth/impersonation/start` needed for real impersonation flow (currently not wired) | mock data by default |
| Hotel Detail | `/hotels/:hotelId` | `GET /admin/hotels/:id`, `GET /admin/kiosks?tenant_id=:id`, `GET /admin/invoices?tenant_id=:id`, `GET /admin/audit?tenant_id=:id` | `POST /auth/impersonation/start` needed (currently local-only impersonation) | mock data by default |
| Kiosk Fleet | `/kiosks` | `GET /admin/kiosks` | none currently exposed | mock data by default |
| Kiosk Detail | `/kiosks/:id` | `GET /admin/kiosks/:id` | telemetry refresh endpoint needed (not wired) | mock data by default |
| Plans | `/plans` | `GET /admin/plans` | create/update/delete plan endpoints exist but no routed action UI | mock data by default |
| Subscriptions | `/subscriptions` | `GET /admin/subscriptions` | create/update/delete subscription endpoints exist but no routed action UI | mock data by default |
| Invoices | `/invoices` | `GET /admin/invoices` | mark-paid/void/reminder endpoints needed for future detail actions | mock data by default |
| Reports | `/reports` | `GET /admin/reports`, `GET /admin/reports/:code` | optional `POST /admin/reports/:code/export` not currently wired in routed UI | mock data by default |
| Platform Helpdesk | `/helpdesk` | `GET /admin/helpdesk` | update/reassign/resolve actions not wired in routed page | mock data by default |
| Access Control | `/users` | `GET /admin/users`, `GET /admin/roles` | user/role create/update/delete endpoints exist but not surfaced in routed UI | mock data by default |
| Audit Logs | `/audit-logs` | `GET /admin/audit` | none | mock data by default |
| Platform Settings | `/settings` | `GET /admin/settings` | `PUT /admin/settings/:id` | mock data by default |
| Admin Profile | `/profile` | `GET /admin/profile` | `PUT /admin/profile`, `POST /auth/password/change` | mock data by default |
| Hotel Dashboard | `/hotel/dashboard` | `GET /hotel/dashboard/summary` | none | mock data by default |
| Room Management | `/hotel/rooms` | `GET /hotel/rooms` | room update/status/assignment/maintenance endpoints needed for panel controls (not wired) | mock data by default |
| Guest Registry | `/hotel/guests` | `GET /hotel/guests` | booking/check-in/check-out/compliance/payment endpoints needed for wizard/panel actions (not wired) | mock data by default |
| Hotel Helpdesk | `/hotel/help` | `GET /hotel/helpdesk` | `POST /hotel/helpdesk` implemented; ticket thread/reassign/resolve endpoints needed for detail modal | mock data by default |
| Incident Records | `/hotel/incidents` | `GET /hotel/incidents` | `POST /hotel/incidents` implemented; incident update/reassign/resolve/close endpoints needed in detail modal | mock data by default |
| Kiosk Settings | `/hotel/kiosk-settings` | `GET /hotel/kiosks`, `GET /hotel/settings?search=kiosk.` | `PUT /hotel/settings/:id` | mock data by default |
| Revenue Matrix | `/hotel/revenue` | `GET /hotel/revenue/matrix` | `POST /hotel/revenue/bulk-update`, `POST /hotel/revenue/block-range` | mock data by default |
| Subscription & Billing | `/hotel/billing` | `GET /hotel/billing/summary` | no routed write action; invoice pay workflows would need billing actions | mock data by default |
| Hotel Reports | `/hotel/reports` | `GET /hotel/reports`, `GET /hotel/reports/:code` | optional `POST /hotel/reports/:code/export` not currently wired in routed UI | mock data by default |
| Staff Registry | `/hotel/staff` | `GET /hotel/users`, `GET /hotel/roles` | `POST /hotel/users`, `POST /hotel/roles` implemented; update/delete not exposed in routed UI | mock data by default |
| Role Management Wrapper | `/hotel/roles` | same as `/hotel/staff` roles tab | same as `/hotel/staff` roles tab | mock data by default |
| Property Settings | `/hotel/settings` | `GET /hotel/settings` | `PUT /hotel/settings/:id` | mock data by default |
| Hotel Profile | `/hotel/profile` | `GET /hotel/profile` | `PUT /hotel/profile`, `POST /auth/password/change` | mock data by default |
| Hotel Audit | `/hotel/audit` | `GET /hotel/audit` | none | mock data by default |
