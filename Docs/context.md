# Frontend Integration Context Log
Last updated: 2026-02-11

## 1. Objective and Scope
This workstream implemented the frontend integration plan to:
- Remove page-level mock data usage in the Next.js frontend.
- Route all browser API calls through internal Next API routes (`/api/*`).
- Keep the app runnable before backend availability using centralized server-side stubs.
- Make backend hookup Flask-ready via environment-driven proxy mode.

Primary workspace for all implementation work:
- `frontend/`

Documentation target for this log:
- `Docs/context.md`

## 2. Repo Reality and Working Notes
Observed repository shape during implementation:
- The active frontend application is now under `frontend/` (Next.js app router).
- Repo root still contains older deleted paths in git status (legacy tree), while `frontend/` appears as the effective active app subtree.

Important context:
- Build validations were done from `frontend/`.
- No destructive git operations were used.

## 3. Phase-by-Phase Implementation Record

### Phase A - Data Access Foundation (Internal API Gateway + Proxy/Stub Switch)
Implemented a single browser-facing API entrypoint and backend/stub switching behavior.

Files:
- `frontend/src/app/api/[...path]/route.ts`
- `frontend/src/server/api/proxy.ts`
- `frontend/src/server/stubs/router.ts`
- `frontend/src/server/stubs/data.ts`
- `frontend/.env.example`

What was done:
- Added catch-all route handler for `GET/POST/PUT/PATCH/DELETE/OPTIONS`.
- Added `dynamic = "force-dynamic"` for API route behavior consistency.
- Implemented proxy mode in `proxy.ts`:
  - Forwards method, query string, request headers, and request body.
  - Targets `${FLASK_API_ORIGIN}/api/{path}` with default origin fallback.
  - Returns upstream status/body/headers unchanged where possible.
  - Returns `502` JSON response on upstream connectivity failure.
- Implemented stub mode in `router.ts`:
  - Controlled via `API_STUB_MODE` (default effective behavior is stub-on unless explicitly `"false"`).
  - Centralized route dispatch for `auth`, `admin`, and `hotel` scopes.
  - Added pagination/filter helpers and deterministic CRUD-style behavior.
  - Added auth + impersonation + CSRF stub handling.
- Added environment template:
  - `FLASK_API_ORIGIN=http://localhost:5000`
  - `API_STUB_MODE=true`

### Phase B - Frontend HTTP Client Normalization
Standardized client networking so frontend never calls Flask directly from browser code.

File:
- `frontend/src/lib/api/client.ts`

What was done:
- Set API base to internal route by default:
  - `const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "/api"`
- Preserved CSRF workflow:
  - Pre-mutating call to `/auth/csrf`.
  - Injects `X-CSRF-Token` from cookie.
  - Sends credentials for cookie continuity.
- Standardized error surfacing through `toUserFacingApiError`.

### Phase C - DTO to UI Mapping Layer
Added adapter/view-model layer to decouple UI shape from backend DTO churn.

Files:
- `frontend/src/lib/adapters/formatters.ts`
- `frontend/src/lib/adapters/admin.ts`
- `frontend/src/lib/adapters/hotel.ts`
- `frontend/src/lib/view-models/admin.ts`
- `frontend/src/lib/view-models/hotel.ts`

What was done:
- Added common formatters:
  - `centsToInr`
  - `toUiStatus`
  - `toUiDate`
- Added admin mappers for dashboard metrics, hotel list items, kiosk list items, invoices.
- Added hotel mappers for guests, rooms, incidents.
- Added dedicated UI-facing interfaces for mapped list/table rows.

### Phase D - Super Admin Route Integration
Migrated super-admin pages to API-backed loading through `src/lib/api/admin/*`.

Key files:
- `frontend/src/components/Dashboard.tsx`
- `frontend/src/components/Hotels.tsx`
- `frontend/src/components/HotelDetails.tsx`
- `frontend/src/components/KioskFleet.tsx`
- `frontend/src/components/KioskDetail.tsx`
- `frontend/src/components/Plans.tsx`
- `frontend/src/components/Subscriptions.tsx`
- `frontend/src/components/Invoices.tsx`
- `frontend/src/components/Reports.tsx`
- `frontend/src/components/Helpdesk.tsx`
- `frontend/src/components/UsersManagement.tsx`
- `frontend/src/components/AuditLogs.tsx`
- `frontend/src/components/AdminProfile.tsx`
- `frontend/src/components/PlatformSettings.tsx`

Routing change completed:
- Replaced static hotel details pattern with dynamic route:
  - `frontend/src/app/(super)/hotels/[hotelId]/page.tsx`
  - `frontend/src/app/(super)/hotels/page.tsx` now routes via `/hotels/${hotelId}`.

Route status snapshot:
- `/dashboard`: API-backed (`adminDashboardApi.summary`).
- `/hotels`: API-backed list/filter/pagination (`hotelAdminApi.list`).
- `/hotels/[hotelId]`: API-backed details + tenant-scoped related lists.
- `/kiosks`, `/kiosks/[id]`: API-backed.
- `/plans`, `/subscriptions`, `/invoices`, `/reports`, `/helpdesk`, `/users`, `/audit-logs`: API-backed list/detail reads.
- `/profile`: API-backed read/update.
- `/settings`: API-backed list/update.

### Phase E - Hotel Route Integration
Migrated hotel pages to API-backed loading via `src/lib/api/hotel/*`.

Key files:
- `frontend/src/components/hotel/HotelDashboard.tsx`
- `frontend/src/components/hotel/GuestRegistry.tsx`
- `frontend/src/components/hotel/HotelHelp.tsx`
- `frontend/src/components/hotel/IncidentsRecord.tsx`
- `frontend/src/components/hotel/RoomManagement.tsx`
- `frontend/src/components/hotel/HotelUsers.tsx`
- `frontend/src/components/hotel/HotelAudit.tsx`
- `frontend/src/components/hotel/KioskSettings.tsx`
- `frontend/src/components/hotel/RateInventoryManager.tsx`
- `frontend/src/components/hotel/HotelReports.tsx`
- `frontend/src/components/hotel/PropertySettings.tsx`
- `frontend/src/components/hotel/SubscriptionBilling.tsx`
- `frontend/src/components/hotel/StaffProfile.tsx`

Route status snapshot:
- `/hotel/dashboard`: API-backed (`hotelDashboardApi`).
- `/hotel/guests`: API-backed list/filter (`hotelGuestsApi`) with mapped view rows.
- `/hotel/help`: API-backed list + create ticket.
- `/hotel/incidents`: API-backed list + create incident.
- `/hotel/kiosk-settings`: API-backed kiosk/settings fetch + settings updates.
- `/hotel/profile`: API-backed profile update + password change.
- `/hotel/reports`: API-backed report list/detail.
- `/hotel/revenue`: API-backed matrix + bulk/block actions.
- `/hotel/staff`: API-backed users/roles lists + create flows.
- `/hotel/roles`: wrapper over API-backed `HotelUsers` roles tab.
- `/hotel/rooms`: API-backed room list/filter with mapped rows.
- `/hotel/settings`: API-backed settings list/update.
- `/hotel/billing`: API-backed billing summary/invoices.
- `/hotel/audit`: API-backed audit list/filter.

### Phase F - Modal and Mutation Wiring Completed (Hotel Side)
Added submit-capable modal contracts and parent refresh logic for key hotel flows.

Files:
- `frontend/src/components/hotel/NewTicketModal.tsx`
- `frontend/src/components/hotel/HotelHelp.tsx`
- `frontend/src/components/hotel/NewIncidentModal.tsx`
- `frontend/src/components/hotel/IncidentsRecord.tsx`
- `frontend/src/components/hotel/AddHotelUserModal.tsx`
- `frontend/src/components/hotel/CreateHotelRoleModal.tsx`
- `frontend/src/components/hotel/HotelUsers.tsx`

What was done:
- Added typed `onSubmit` payloads and submit loading states in modals.
- Wired parent components to call API mutations:
  - `hotelHelpdeskApi.create(...)`
  - `hotelIncidentsApi.create(...)`
  - `hotelUsersApi.create(...)`
  - `hotelRolesApi.create(...)`
- Added reload-token refresh pattern to re-fetch datasets after mutation success.

### Phase G - Mock Cleanup and Dead Code Removal
Removed obsolete mock modules and duplicate legacy provider file.

Removed files:
- `frontend/src/lib/api/admin/firmware-mock.ts`
- `frontend/src/lib/api/hotel/billing-mock.ts`
- `frontend/src/lib/api/hotel/incidents-mock.ts`
- `frontend/src/components/hotel/BillingHub.tsx`
- `frontend/src/components/hotel/InvoiceDetail.tsx`
- `frontend/src/components/ThemeProvider.tsx` (duplicate old path)

Kept active provider:
- `frontend/src/providers/ThemeProvider.tsx`

Verification performed:
- Explicit file existence checks confirm removed targets are absent.
- Scan of `src/components` and `src/lib/api` for mock markers did not return remaining direct `mock/fixture` markers outside stub system.

## 4. Validation and Evidence

### Build Verification
Command run:
- `npm run build` (from `frontend/`)

Result:
- Build successful.
- App routes generated, including:
  - Dynamic API route: `/api/[...path]`
  - Dynamic hotel details route: `/hotels/[hotelId]`
  - Full super and hotel route sets.

### Structural Verification
Commands used for validation included:
- File inventory scans: `rg --files ...`
- API usage scans: `rg -n "from '@/lib/api" ...`
- Endpoint inventory scans: `rg -n "apiFetch\\(" src/lib/api`
- Removed-file checks with `Test-Path`.

## 5. Current State Summary (Done vs Pending)

### Done
- Browser API access is centralized under internal `/api/*`.
- Stub/proxy switch exists and is env-driven.
- Most page-bound components now fetch from `src/lib/api/*` modules.
- Dynamic hotel detail route is in place and linked from hotel list.
- Core hotel create flows (helpdesk/incidents/users/roles) are wired.
- Major page-level mock datasets have been removed from primary route components.
- Production build is currently passing.

### Remaining Work
The following are still pending to fully complete the original broad integration plan:

1. Remaining mutation flows not yet wired (mainly super-admin side)
- Super-admin create/update/delete flows in modal workflows are still partial or read-only in several screens (users/roles/hotels/plans/helpdesk, etc.).

2. Booking creation workflow
- `frontend/src/components/hotel/NewBookingWizard.tsx` remains UI-only and is not yet wired to `hotelBookingsApi.create(...)`.

3. Detail modals/panels still mostly presentation-only
- `frontend/src/components/hotel/GuestDetailPanel.tsx`
- `frontend/src/components/hotel/RoomDetailPanel.tsx`
- `frontend/src/components/hotel/IncidentDetailModal.tsx`
- `frontend/src/components/hotel/HotelTicketDetailModal.tsx`
- These still include local/static display logic and are not yet fully mutation-backed.

4. Some auxiliary hotel modals are still UI shells
- `frontend/src/components/hotel/NewPOSBillModal.tsx`
- `frontend/src/components/hotel/NightAuditWizard.tsx`

5. Automated tests for new integration layer
- Route-level proxy/stub tests and adapter unit tests are not yet added in this workspace snapshot.

## 6. Backend Bring-Up Checklist (Flask Integration)
Use this when backend is ready:

1. Configure environment
- Set `FLASK_API_ORIGIN` to actual Flask base URL.
- Set `API_STUB_MODE=false`.

2. Implement backend endpoints matching frontend contracts
- Auth scope: `/api/auth/*`
- Admin scope: `/api/admin/*`
- Hotel scope: `/api/hotel/*`
- Ensure response shapes match `frontend/src/lib/types/**`.

3. Verify cookie/CSRF interoperability
- `/api/auth/csrf` should issue CSRF cookie used by mutating calls.
- Mutating endpoints should accept forwarded `X-CSRF-Token` and session cookies.

4. Run smoke checks page-by-page
- Confirm list/filter/pagination responses.
- Confirm mutation responses where already wired.
- Confirm error payloads map cleanly to frontend `toUserFacingApiError`.

## 7. Known Technical Notes
- `next build` output currently reports "Skipping validation of types" and "Skipping linting". Build pass confirms runtime bundling, but not strict lint/type conformance.
- Stub mode is intentionally centralized under `frontend/src/server/stubs/**`; this is now the only intended temporary mock source.

## 8. Recommended Next Execution Phases
If continuing implementation immediately, run in this order:

Phase 1:
- Wire `NewBookingWizard` to `hotelBookingsApi.create`.
- Add post-create refresh in `GuestRegistry`.

Phase 2:
- Add update/close/reassign actions in incident/helpdesk detail modals.
- Add room action mutations from `RoomDetailPanel`.

Phase 3:
- Complete super-admin mutation workflows (users/roles/hotels/plans/helpdesk).

Phase 4:
- Add integration tests for:
  - proxy mode forwarding
  - stub mode determinism
  - adapter mapping edge cases
  - page mutation refresh behavior
