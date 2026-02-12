# MERGE_PLAN

Scope: Merge ORIGINAL visuals from `studio-ai-frontend/` into CURRENT API-wired Next.js app in `frontend/` without breaking existing data flow.

Method used for this plan:
- Full file inventory of ORIGINAL `components/**` and CURRENT `src/components/**` plus all Next routes in `src/app/**/page.tsx`.
- For visual drift, compared per-file utility density (`className` blocks) and key visual tokens (`GlassCard`, `GlassDropdown`, `grid`, `rounded-[`, `shadow`, `backdrop-blur`, `animate-in`, etc.).
- For data flow, extracted CURRENT API client imports/calls (`*Api.*`) and auth actions (`login`, `logout`).

## 1) Side-by-side comparison of every page/component

### 1.1 Route pages (all app routes)

| URL | ORIGINAL visual file | CURRENT data file(s) | ORIGINAL wrappers/classes missing in CURRENT | CURRENT data-fetch code to preserve |
| --- | --- | --- | --- | --- |
| `/` | `components/App.tsx` | `src/app/page.tsx` + `(redirect)` | Preserve redirect(/dashboard). | redirect(/dashboard) |
| `/login` | `components/Login.tsx` | `src/app/(auth)/login/page.tsx` + `(inline page)` | GlassCard(4->0), shadow(6->3), animate-in(1->0), border-white/10(2->0); Note: Preserve AuthProvider login + redirect by user_type. | useAuthContext().login(email,password) + auth redirect handling. |
| `/dashboard` | `components/Dashboard.tsx` | `src/app/(super)/dashboard/page.tsx` + `src/components/Dashboard.tsx` | shadow(1->0) | adminDashboardApi.summary( |
| `/audit-logs` | `components/AuditLogs.tsx` | `src/app/(super)/audit-logs/page.tsx` + `src/components/AuditLogs.tsx` | table(5->3), shadow(1->0), bg-black/5(3->1) | adminAuditApi.list( |
| `/helpdesk` | `components/Helpdesk.tsx` | `src/app/(super)/helpdesk/page.tsx` + `src/components/Helpdesk.tsx` | glass-card(1->0), table(6->2), rounded-[(3->0), shadow(21->0), backdrop-blur(1->0), border-white/10(3->1) | adminHelpdeskApi.list( |
| `/hotels` | `components/Hotels.tsx` | `src/app/(super)/hotels/page.tsx` + `src/components/Hotels.tsx` | GlassDropdown(6->0), glass-card(1->0), grid (4->0), rounded-[(1->0), shadow(4->0), animate-in(3->1), bg-black/5(6->4), border-white/10(4->1) | hotelAdminApi.list( |
| `/hotels/[hotelId]` | `components/HotelDetails.tsx` | `src/app/(super)/hotels/[hotelId]/page.tsx` + `src/components/HotelDetails.tsx` | grid (3->2), shadow(7->2), bg-black/5(4->0), border-white/10(2->0); Note: Preserve route param wiring + impersonation action in page wrapper. | adminAuditApi.list(, adminInvoicesApi.list(, adminKiosksApi.list(, hotelAdminApi.get( |
| `/invoices` | `components/Invoices.tsx` | `src/app/(super)/invoices/page.tsx` + `src/components/Invoices.tsx` | GlassCard(8->6), grid (1->0), shadow(1->0), bg-black/5(4->2), border-white/10(2->1) | adminInvoicesApi.list( |
| `/kiosks` | `components/KioskFleet.tsx` | `src/app/(super)/kiosks/page.tsx` + `src/components/KioskFleet.tsx` | GlassDropdown(5->0), glass-card(2->0), grid (3->0), table(4->2), rounded-[(3->0), shadow(9->0), animate-in(4->1), bg-black/5(4->3); Note: Preserve page-level navigation to detail route. | adminKiosksApi.list( |
| `/kiosks/[id]` | `components/KioskDetail.tsx` | `src/app/(super)/kiosks/[id]/page.tsx` + `src/components/KioskDetail.tsx` | grid (2->1), rounded-[(1->0), shadow(4->0), bg-black/5(5->1), border-white/10(1->0); Note: Preserve `id` param + back-navigation logic in page wrapper. | adminKiosksApi.get( |
| `/plans` | `components/Plans.tsx` | `src/app/(super)/plans/page.tsx` + `src/components/Plans.tsx` | glass-card(1->0), grid (2->0), rounded-[(1->0), shadow(3->0) | adminPlansApi.list( |
| `/profile` | `components/AdminProfile.tsx` | `src/app/(super)/profile/page.tsx` + `src/components/AdminProfile.tsx` | GlassCard(12->6), grid (2->1), rounded-[(1->0), shadow(3->1), border-white/10(4->0) | adminProfileApi.get(, adminProfileApi.update(, authApi.changePassword( |
| `/reports` | `components/Reports.tsx` | `src/app/(super)/reports/page.tsx` + `src/components/Reports.tsx` | GlassCard(20->10), grid (3->2), table(4->2), shadow(1->0), animate-in(7->1), bg-black/5(4->2), border-white/10(1->0) | adminReportsApi.export(, adminReportsApi.get(, adminReportsApi.getExport(, adminReportsApi.list( |
| `/settings` | `components/PlatformSettings.tsx` | `src/app/(super)/settings/page.tsx` + `src/components/PlatformSettings.tsx` | grid (5->0), rounded-[(1->0), shadow(3->1), animate-in(5->1), bg-black/5(5->3), border-white/10(2->1) | adminSettingsApi.list(, adminSettingsApi.update( |
| `/subscriptions` | `components/Subscriptions.tsx` | `src/app/(super)/subscriptions/page.tsx` + `src/components/Subscriptions.tsx` | GlassCard(10->6), GlassDropdown(5->0) | adminSubscriptionsApi.list( |
| `/users` | `components/UsersManagement.tsx` | `src/app/(super)/users/page.tsx` + `src/components/UsersManagement.tsx` | GlassDropdown(4->0), grid (2->0), rounded-[(3->0), shadow(9->0), backdrop-blur(1->0), animate-in(3->1), bg-black/5(7->3), border-white/10(4->1) | adminRolesApi.list(, adminUsersApi.list( |
| `/hotel/dashboard` | `components/hotel/HotelDashboard.tsx` | `src/app/(hotel)/hotel/dashboard/page.tsx` + `src/components/hotel/HotelDashboard.tsx` | GlassCard(16->6), grid (4->1), shadow(3->0), animate-in(2->0), bg-black/5(4->1) | hotelDashboardApi.summary( |
| `/hotel/guests` | `components/hotel/GuestRegistry.tsx` | `src/app/(hotel)/hotel/guests/page.tsx` + `src/components/hotel/GuestRegistry.tsx` | shadow(8->0), backdrop-blur(1->0), animate-in(1->0), border-white/10(4->1) | hotelBookingsApi.create(, hotelGuestsApi.create(, hotelGuestsApi.list(, hotelGuestsApi.update( |
| `/hotel/rooms` | `components/hotel/RoomManagement.tsx` | `src/app/(hotel)/hotel/rooms/page.tsx` + `src/components/hotel/RoomManagement.tsx` | glass-card(1->0), grid (2->0), rounded-[(3->0), shadow(12->0), backdrop-blur(1->0), animate-in(4->0), bg-black/5(6->2), border-white/10(10->1) | hotelRoomsApi.list(, hotelRoomsApi.update( |
| `/hotel/revenue` | `components/hotel/RateInventoryManager.tsx` | `src/app/(hotel)/hotel/revenue/page.tsx` + `src/components/hotel/RateInventoryManager.tsx` | rounded-[(1->0), shadow(10->0), backdrop-blur(1->0), animate-in(2->0), bg-black/5(2->1), border-white/10(4->2) | hotelRevenueApi.blockRange(, hotelRevenueApi.bulkUpdate(, hotelRevenueApi.matrix( |
| `/hotel/incidents` | `components/hotel/IncidentsRecord.tsx` | `src/app/(hotel)/hotel/incidents/page.tsx` + `src/components/hotel/IncidentsRecord.tsx` | GlassCard(8->6), grid (1->0), table(5->2), rounded-[(1->0), shadow(9->0), animate-in(1->0), bg-black/5(7->3), border-white/10(2->1) | hotelIncidentsApi.create(, hotelIncidentsApi.list(, hotelIncidentsApi.update( |
| `/hotel/staff` | `components/hotel/HotelUsers.tsx` | `src/app/(hotel)/hotel/staff/page.tsx` + `src/components/hotel/HotelUsers.tsx` | GlassDropdown(4->0), grid (3->0), rounded-[(4->0), shadow(12->0), backdrop-blur(1->0), animate-in(4->0), bg-black/5(10->3), border-white/10(5->2) | hotelRolesApi.create(, hotelRolesApi.list(, hotelUsersApi.create(, hotelUsersApi.list( |
| `/hotel/roles` | `components/hotel/HotelRoles.tsx` | `src/app/(hotel)/hotel/roles/page.tsx` + `src/components/hotel/HotelRoles.tsx` | No key token loss detected in the selected token set.; Note: Wrapper delegates to `HotelUsers initialTab="ROLES"`; preserve HotelUsers API wiring. | No direct API client call in this route component (uses delegated component logic). |
| `/hotel/kiosk-settings` | `components/hotel/KioskSettings.tsx` | `src/app/(hotel)/hotel/kiosk-settings/page.tsx` + `src/components/hotel/KioskSettings.tsx` | grid (5->1), rounded-[(3->0), shadow(8->0), animate-in(1->0), bg-black/5(8->5), border-white/10(5->4) | hotelKioskConfigApi.kiosks(, hotelKioskConfigApi.settings(, hotelSettingsApi.update( |
| `/hotel/billing` | `components/hotel/BillingHub.tsx + components/hotel/SubscriptionBilling.tsx` | `src/app/(hotel)/hotel/billing/page.tsx` + `src/components/hotel/SubscriptionBilling.tsx` | rounded-[(1->0), shadow(4->0), backdrop-blur(1->0), animate-in(1->0), bg-black/5(6->1), border-white/10(3->2); Note: BillingHub visual shell is missing; route currently uses SubscriptionBilling only. | hotelBillingApi.summary( |
| `/hotel/help` | `components/hotel/HotelHelp.tsx` | `src/app/(hotel)/hotel/help/page.tsx` + `src/components/hotel/HotelHelp.tsx` | GlassCard(8->6), grid (2->0), rounded-[(1->0), shadow(5->0), animate-in(1->0), bg-black/5(5->3), border-white/10(2->1) | hotelHelpdeskApi.create(, hotelHelpdeskApi.list(, hotelHelpdeskApi.update( |
| `/hotel/audit` | `components/hotel/HotelAudit.tsx` | `src/app/(hotel)/hotel/audit/page.tsx` + `src/components/hotel/HotelAudit.tsx` | grid (1->0), table(3->2), rounded-[(2->0), shadow(5->0), animate-in(1->0) | hotelAuditApi.list( |
| `/hotel/reports` | `components/hotel/HotelReports.tsx` | `src/app/(hotel)/hotel/reports/page.tsx` + `src/components/hotel/HotelReports.tsx` | GlassCard(32->10), grid (5->2), rounded-[(2->0), shadow(5->0), animate-in(8->0), border-white/10(3->2) | hotelReportsApi.export(, hotelReportsApi.get(, hotelReportsApi.getExport(, hotelReportsApi.list( |
| `/hotel/profile` | `components/hotel/StaffProfile.tsx` | `src/app/(hotel)/hotel/profile/page.tsx` + `src/components/hotel/StaffProfile.tsx` | GlassCard(12->6), grid (3->2), rounded-[(1->0), shadow(4->0), animate-in(1->0), border-white/10(2->0) | authApi.changePassword(, hotelProfileApi.get(, hotelProfileApi.update( |
| `/hotel/settings` | `components/hotel/PropertySettings.tsx` | `src/app/(hotel)/hotel/settings/page.tsx` + `src/components/hotel/PropertySettings.tsx` | grid (12->1), rounded-[(6->0), shadow(5->0), animate-in(6->0), bg-black/5(4->2), border-white/10(2->1) | hotelSettingsApi.list(, hotelSettingsApi.update( |

### 1.2 Layout shell comparison (app-level)

| ORIGINAL visual shell | CURRENT shell/data orchestration file | Missing visual pieces from ORIGINAL | Data/state code that must be preserved |
| --- | --- | --- | --- |
| `studio-ai-frontend/App.tsx` | `frontend/src/app/(super)/layout.tsx` + `frontend/src/app/(hotel)/layout.tsx` + `frontend/src/providers/AppContext.tsx` | Shell styling mostly retained (`bg-theme-*`, `sidebar-glass`, `custom-scrollbar`). Main loss is ORIGINAL single-file orchestration of route-level view transitions in one place. | Preserve AppContext navigation/impersonation state (`startImpersonation`, `confirmImpersonation`, `exitImpersonation`) and route-aware sidebar/header behavior. |
| `studio-ai-frontend/components/Login.tsx` | `frontend/src/app/(auth)/login/page.tsx` | ORIGINAL used `GlassCard` login shell and reusable login component. CURRENT moved to inline page-level JSX (different visual implementation). | Preserve auth flow: `useAuthContext().login`, loading/error state, redirect to `/dashboard` or `/hotel/dashboard`. |

### 1.3 Exhaustive component inventory (every ORIGINAL component file)

| ORIGINAL component | CURRENT counterpart | Visual status | CURRENT data wiring to preserve |
| --- | --- | --- | --- |
| `components/Access.tsx` | `src/components/Access.tsx` | Mostly preserved visual density (48->48 class blocks). | No API calls in this component file. |
| `components/AddHotelModal.tsx` | `src/components/AddHotelModal.tsx` | Mostly preserved visual density (72->72 class blocks). | No API calls in this component file. |
| `components/AddUserModal.tsx` | `src/components/AddUserModal.tsx` | Mostly preserved visual density (34->34 class blocks). | No API calls in this component file. |
| `components/AdminProfile.tsx` | `src/components/AdminProfile.tsx` | Gutted visual density (68->26 class blocks). | adminProfileApi.get(, adminProfileApi.update(, authApi.changePassword( |
| `components/AlertList.tsx` | `src/components/AlertList.tsx` | Mostly preserved visual density (18->18 class blocks). | No API calls in this component file. |
| `components/App.tsx` | `frontend/src/app/(super)/layout.tsx + frontend/src/app/(hotel)/layout.tsx + frontend/src/providers/AppContext.tsx` | Missing in CURRENT component tree. | Preserve behavior by wiring replacement target to existing CURRENT API/auth context where applicable. |
| `components/AuditLogs.tsx` | `src/components/AuditLogs.tsx` | Gutted visual density (52->24 class blocks). | adminAuditApi.list( |
| `components/charts\CheckInTrend.tsx` | `src/components/charts\CheckInTrend.tsx` | Mostly preserved visual density (1->1 class blocks). | No API calls in this component file. |
| `components/charts\KioskStatus.tsx` | `src/components/charts\KioskStatus.tsx` | Mostly preserved visual density (2->2 class blocks). | No API calls in this component file. |
| `components/charts\SystemHealth.tsx` | `src/components/charts\SystemHealth.tsx` | Mostly preserved visual density (1->1 class blocks). | No API calls in this component file. |
| `components/charts\TenantOnboardingTrend.tsx` | `src/components/charts\TenantOnboardingTrend.tsx` | Mostly preserved visual density (2->2 class blocks). | No API calls in this component file. |
| `components/CreatePlanPanel.tsx` | `src/components/CreatePlanPanel.tsx` | Mostly preserved visual density (45->45 class blocks). | No API calls in this component file. |
| `components/CreateRoleModal.tsx` | `src/components/CreateRoleModal.tsx` | Mostly preserved visual density (24->24 class blocks). | No API calls in this component file. |
| `components/CriticalAlertsFeed.tsx` | `src/components/CriticalAlertsFeed.tsx` | Mostly preserved visual density (18->17 class blocks). | No API calls in this component file. |
| `components/Dashboard.tsx` | `src/components/Dashboard.tsx` | Reduced visual density (29->25 class blocks). | adminDashboardApi.summary( |
| `components/Header.tsx` | `src/components/Header.tsx` | Mostly preserved visual density (24->24 class blocks). | logout( |
| `components/Helpdesk.tsx` | `src/components/Helpdesk.tsx` | Gutted visual density (66->31 class blocks). | adminHelpdeskApi.list( |
| `components/HelpdeskDetailModal.tsx` | `src/components/HelpdeskDetailModal.tsx` | Mostly preserved visual density (71->71 class blocks). | No API calls in this component file. |
| `components/hotel\AddHotelUserModal.tsx` | `src/components/hotel\AddHotelUserModal.tsx` | Reduced visual density (38->28 class blocks). | No API calls in this component file. |
| `components/hotel\BillingHub.tsx` | `No CURRENT counterpart found.` | Missing in CURRENT component tree. | Preserve behavior by wiring replacement target to existing CURRENT API/auth context where applicable. |
| `components/hotel\BulkRateModal.tsx` | `src/components/hotel\BulkRateModal.tsx` | Mostly preserved visual density (52->52 class blocks). | No API calls in this component file. |
| `components/hotel\CreateHotelRoleModal.tsx` | `src/components/hotel\CreateHotelRoleModal.tsx` | Reduced visual density (22->19 class blocks). | No API calls in this component file. |
| `components/hotel\GuestDetailPanel.tsx` | `src/components/hotel\GuestDetailPanel.tsx` | Mostly preserved visual density (79->80 class blocks). | No API calls in this component file. |
| `components/hotel\GuestRegistry.tsx` | `src/components/hotel\GuestRegistry.tsx` | Reduced visual density (56->36 class blocks). | hotelBookingsApi.create(, hotelGuestsApi.create(, hotelGuestsApi.list(, hotelGuestsApi.update( |
| `components/hotel\HotelAudit.tsx` | `src/components/hotel\HotelAudit.tsx` | Gutted visual density (55->28 class blocks). | hotelAuditApi.list( |
| `components/hotel\HotelDashboard.tsx` | `src/components/hotel\HotelDashboard.tsx` | Gutted visual density (92->26 class blocks). | hotelDashboardApi.summary( |
| `components/hotel\HotelHelp.tsx` | `src/components/hotel\HotelHelp.tsx` | Gutted visual density (57->32 class blocks). | hotelHelpdeskApi.create(, hotelHelpdeskApi.list(, hotelHelpdeskApi.update( |
| `components/hotel\HotelReports.tsx` | `src/components/hotel\HotelReports.tsx` | Gutted visual density (104->42 class blocks). | hotelReportsApi.export(, hotelReportsApi.get(, hotelReportsApi.getExport(, hotelReportsApi.list( |
| `components/hotel\HotelRoles.tsx` | `src/components/hotel\HotelRoles.tsx` | No className blocks in either file (wrapper/delegator component). | No API calls in this component file. |
| `components/hotel\HotelTicketDetailModal.tsx` | `src/components/hotel\HotelTicketDetailModal.tsx` | Mostly preserved visual density (57->59 class blocks). | No API calls in this component file. |
| `components/hotel\HotelUsers.tsx` | `src/components/hotel\HotelUsers.tsx` | Gutted visual density (87->50 class blocks). | hotelRolesApi.create(, hotelRolesApi.list(, hotelUsersApi.create(, hotelUsersApi.list( |
| `components/hotel\IncidentDetailModal.tsx` | `src/components/hotel\IncidentDetailModal.tsx` | Mostly preserved visual density (74->75 class blocks). | No API calls in this component file. |
| `components/hotel\IncidentsRecord.tsx` | `src/components/hotel\IncidentsRecord.tsx` | Gutted visual density (67->34 class blocks). | hotelIncidentsApi.create(, hotelIncidentsApi.list(, hotelIncidentsApi.update( |
| `components/hotel\InvoiceDetail.tsx` | `No CURRENT counterpart found.` | Missing in CURRENT component tree. | Preserve behavior by wiring replacement target to existing CURRENT API/auth context where applicable. |
| `components/hotel\KioskSettings.tsx` | `src/components/hotel\KioskSettings.tsx` | Gutted visual density (84->40 class blocks). | hotelKioskConfigApi.kiosks(, hotelKioskConfigApi.settings(, hotelSettingsApi.update( |
| `components/hotel\NewBookingWizard.tsx` | `src/components/hotel\NewBookingWizard.tsx` | Mostly preserved visual density (102->103 class blocks). | No API calls in this component file. |
| `components/hotel\NewIncidentModal.tsx` | `src/components/hotel\NewIncidentModal.tsx` | Mostly preserved visual density (43->40 class blocks). | No API calls in this component file. |
| `components/hotel\NewPOSBillModal.tsx` | `src/components/hotel\NewPOSBillModal.tsx` | Mostly preserved visual density (40->40 class blocks). | No API calls in this component file. |
| `components/hotel\NewTicketModal.tsx` | `src/components/hotel\NewTicketModal.tsx` | Mostly preserved visual density (39->40 class blocks). | No API calls in this component file. |
| `components/hotel\NightAuditWizard.tsx` | `src/components/hotel\NightAuditWizard.tsx` | Mostly preserved visual density (110->110 class blocks). | No API calls in this component file. |
| `components/hotel\OccupancyGauge.tsx` | `src/components/hotel\OccupancyGauge.tsx` | Mostly preserved visual density (3->3 class blocks). | No API calls in this component file. |
| `components/hotel\PropertySettings.tsx` | `src/components/hotel\PropertySettings.tsx` | Gutted visual density (142->17 class blocks). | hotelSettingsApi.list(, hotelSettingsApi.update( |
| `components/hotel\RateInventoryManager.tsx` | `src/components/hotel\RateInventoryManager.tsx` | Gutted visual density (71->30 class blocks). | hotelRevenueApi.blockRange(, hotelRevenueApi.bulkUpdate(, hotelRevenueApi.matrix( |
| `components/hotel\RoomDetailPanel.tsx` | `src/components/hotel\RoomDetailPanel.tsx` | Mostly preserved visual density (78->79 class blocks). | No API calls in this component file. |
| `components/hotel\RoomManagement.tsx` | `src/components/hotel\RoomManagement.tsx` | Gutted visual density (77->31 class blocks). | hotelRoomsApi.list(, hotelRoomsApi.update( |
| `components/hotel\StaffProfile.tsx` | `src/components/hotel\StaffProfile.tsx` | Gutted visual density (68->30 class blocks). | authApi.changePassword(, hotelProfileApi.get(, hotelProfileApi.update( |
| `components/hotel\SubscriptionBilling.tsx` | `src/components/hotel\SubscriptionBilling.tsx` | Gutted visual density (80->37 class blocks). | hotelBillingApi.summary( |
| `components/HotelDetails.tsx` | `src/components/HotelDetails.tsx` | Reduced visual density (79->62 class blocks). | adminAuditApi.list(, adminInvoicesApi.list(, adminKiosksApi.list(, hotelAdminApi.get( |
| `components/Hotels.tsx` | `src/components/Hotels.tsx` | Gutted visual density (106->39 class blocks). | hotelAdminApi.list( |
| `components/InvoiceDetailModal.tsx` | `src/components/InvoiceDetailModal.tsx` | Mostly preserved visual density (77->77 class blocks). | No API calls in this component file. |
| `components/Invoices.tsx` | `src/components/Invoices.tsx` | Reduced visual density (50->30 class blocks). | adminInvoicesApi.list( |
| `components/KioskDetail.tsx` | `src/components/KioskDetail.tsx` | Gutted visual density (81->32 class blocks). | adminKiosksApi.get( |
| `components/KioskFleet.tsx` | `src/components/KioskFleet.tsx` | Gutted visual density (91->35 class blocks). | adminKiosksApi.list( |
| `components/Login.tsx` | `frontend/src/app/(auth)/login/page.tsx` | Missing in CURRENT component tree. | Preserve behavior by wiring replacement target to existing CURRENT API/auth context where applicable. |
| `components/Plans.tsx` | `src/components/Plans.tsx` | Gutted visual density (52->26 class blocks). | adminPlansApi.list( |
| `components/PlatformSettings.tsx` | `src/components/PlatformSettings.tsx` | Gutted visual density (89->29 class blocks). | adminSettingsApi.list(, adminSettingsApi.update( |
| `components/QuickAccess.tsx` | `src/components/QuickAccess.tsx` | Mostly preserved visual density (9->9 class blocks). | No API calls in this component file. |
| `components/Reports.tsx` | `src/components/Reports.tsx` | Gutted visual density (96->40 class blocks). | adminReportsApi.export(, adminReportsApi.get(, adminReportsApi.getExport(, adminReportsApi.list( |
| `components/Sidebar.tsx` | `src/components/Sidebar.tsx` | Mostly preserved visual density (26->26 class blocks). | logout( |
| `components/Subscriptions.tsx` | `src/components/Subscriptions.tsx` | Gutted visual density (62->31 class blocks). | adminSubscriptionsApi.list( |
| `components/Team.tsx` | `src/components/Team.tsx` | Mostly preserved visual density (30->30 class blocks). | No API calls in this component file. |
| `components/ThemeProvider.tsx` | `frontend/src/providers/ThemeProvider.tsx` | Missing in CURRENT component tree. | Preserve behavior by wiring replacement target to existing CURRENT API/auth context where applicable. |
| `components/ui\GlassCard.tsx` | `src/components/ui\GlassCard.tsx` | Mostly preserved visual density (2->2 class blocks). | No API calls in this component file. |
| `components/ui\GlassDatePicker.tsx` | `src/components/ui\GlassDatePicker.tsx` | Mostly preserved visual density (25->25 class blocks). | No API calls in this component file. |
| `components/ui\GlassDropdown.tsx` | `src/components/ui\GlassDropdown.tsx` | Mostly preserved visual density (8->8 class blocks). | No API calls in this component file. |
| `components/ui\ImpersonationBanner.tsx` | `src/components/ui\ImpersonationBanner.tsx` | Mostly preserved visual density (9->9 class blocks). | No API calls in this component file. |
| `components/ui\ImpersonationModal.tsx` | `src/components/ui\ImpersonationModal.tsx` | Mostly preserved visual density (27->27 class blocks). | No API calls in this component file. |
| `components/ui\Pagination.tsx` | `src/components/ui\Pagination.tsx` | Mostly preserved visual density (17->17 class blocks). | No API calls in this component file. |
| `components/UsersManagement.tsx` | `src/components/UsersManagement.tsx` | Reduced visual density (61->40 class blocks). | adminRolesApi.list(, adminUsersApi.list( |

## 2) Shared UI components from ORIGINAL and status in CURRENT

| Shared UI component/pattern in ORIGINAL | Status in CURRENT | Notes |
| --- | --- | --- |
| `components/ui/GlassCard.tsx` | Exists | Core glass wrapper preserved; safe to reuse for visual restoration. |
| `components/ui/GlassDropdown.tsx` | Exists | Preserved with minor SSR mount guard in CURRENT. |
| `components/ui/GlassDatePicker.tsx` | Exists | Preserved. |
| `components/ui/Pagination.tsx` | Exists | Preserved. |
| `components/ui/ImpersonationModal.tsx` | Exists | Preserved. |
| `components/ui/ImpersonationBanner.tsx` | Exists | Preserved. |
| `components/Sidebar.tsx` | Exists | Styling largely preserved; routing converted to Next links. |
| `components/Header.tsx` | Exists | Styling largely preserved; wired to AuthProvider logout/navigation. |
| Modal family (`AddHotelModal`, `AddUserModal`, `CreateRoleModal`, `HelpdeskDetailModal`, `InvoiceDetailModal`, hotel detail modals) | Mostly exists | Most are visually retained; some are now less frequently used from flattened parent pages. |
| Chart components (`charts/*`) | Exists | Mostly preserved; now fed from live data props in CURRENT. |
| Inline visual primitives in ORIGINAL page files (`StatusBadge`, `PlanBadge`, `WarRoomCard`, `KPIBadge`, `CheckInRow`, etc.) | Gutted/missing in many CURRENT pages | These were not centralized components; they were removed during data wiring refactors and should be reintroduced while keeping live data sources. |
| `components/Login.tsx` | Missing as standalone component | Replaced by Next route file `src/app/(auth)/login/page.tsx`. |
| `components/ThemeProvider.tsx` | Moved | Replaced by `src/providers/ThemeProvider.tsx`. |
| `components/hotel/BillingHub.tsx` | Missing | Billing route currently uses `SubscriptionBilling`; original richer billing hub visuals need restoration. |
| `components/hotel/InvoiceDetail.tsx` | Missing | No direct CURRENT counterpart file. |

## 3) CSS/style/theme files/config from ORIGINAL missing in CURRENT

| ORIGINAL style/config source | CURRENT status | Gap/Action in merge |
| --- | --- | --- |
| `studio-ai-frontend/index.html` inline `<style>` block (glass variables, `.bg-theme-*`, `.sidebar-glass`, `.glass-card`, scrollbar styles, animation keyframes) | Migrated to `frontend/src/app/globals.css` | Core styles are present; do not rewrite. Reuse as-is while restoring per-page class usage. |
| `studio-ai-frontend/index.html` runtime Tailwind CDN config script | Replaced by `frontend/tailwind.config.ts` | Not missing functionally; build-time Tailwind is already configured. |
| `studio-ai-frontend/components/ThemeProvider.tsx` | Replaced by `frontend/src/providers/ThemeProvider.tsx` | Theme class toggling is present; preserve CURRENT provider wiring. |
| Vite SPA entry shell styles (`studio-ai-frontend/App.tsx` layout-level utility usage) | Split across Next layouts | Visual shell exists, but many route components stopped using original dense card/list utility patterns. |

Direct CSS-variable diff result (`--*` tokens): no missing variables between ORIGINAL style block and CURRENT `globals.css`.

## 4) ORIGINAL package component-library dependencies missing from CURRENT

| Package from ORIGINAL `studio-ai-frontend/package.json` | Missing in CURRENT `frontend/package.json`? | Notes |
| --- | --- | --- |
| `react` | No | Present in CURRENT. |
| `react-dom` | No | Present in CURRENT. |
| `lucide-react` | No | Present in CURRENT. |
| `recharts` | No | Present in CURRENT (different version line). |

Non-component-library toolchain packages from ORIGINAL devDependencies that are not in CURRENT: `vite`, `@vitejs/plugin-react` (expected because CURRENT is Next.js).

---

This plan is analysis-only. No frontend source files were modified in this phase.

