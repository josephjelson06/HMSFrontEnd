# DELIVERABLE 4: FRONTEND WIRING PROMPT

> **Audience**: Codex (or any AI code-gen agent) wiring the Next.js frontend.
> **Reference**: `DELIVERABLE_2_UNIFIED_CONTRACT.md` for ALL endpoint shapes.
> **Prerequisite**: The backend must already implement the unified contract.

---

## ROLE

You are a frontend engineer wiring a Next.js 14+ (App Router) TypeScript frontend to a FastAPI backend. The frontend already has all UI pages, components, and mock data. Your job is to **replace mock data with real API calls** using the existing API client infrastructure.

---

## ARCHITECTURE RULES

1. **API Client**: All API calls go through `lib/api/client.ts` which handles CSRF tokens and cookie-based auth automatically. Never use raw `fetch`.
2. **BFF Proxy**: Every API call from the browser is proxied through Next.js API routes (`app/api/[...path]/route.ts` → `server/api/proxy.ts`) to the backend at `BACKEND_URL` (default `http://localhost:8000`).
3. **Stub Mode**: The app has a `NEXT_PUBLIC_USE_STUBS` env var. Set it to `"false"` to disable mock data. The API modules check this flag.
4. **API Modules**: Located in `lib/api/` — separate files for `auth.ts`, `admin/*.ts`, `hotel/*.ts`. Each exports async functions.
5. **Response Mappers**: If the backend shape differs from the frontend TypeScript interface, create mapper functions in `lib/api/mappers/` — never reshape data in components.
6. **Error Handling**: Use try/catch in API modules. Throw typed errors. Components use loading/error states from hooks or SWR/React Query.

---

## TASK 1: ENVIRONMENT CONFIGURATION

### 1a. Set environment variables

In `.env.local` (or `.env`):

```
NEXT_PUBLIC_USE_STUBS=false
BACKEND_URL=http://localhost:8000
```

### 1b. Verify proxy routing

Confirm `app/api/[...path]/route.ts` correctly proxies all methods (GET, POST, PUT, DELETE) to `BACKEND_URL`. The proxy must:

- Forward all cookies (for auth)
- Forward the `X-CSRF-Token` header
- Forward the `Content-Type` header
- Return the backend's response status code and body verbatim

---

## TASK 2: AUTH INTEGRATION

### 2a. Create a login page

Create `app/(auth)/login/page.tsx` with:

- Email and password input fields
- Submit button that calls `POST /api/auth/login`
- On success: redirect to `/dashboard` (admin) or `/hotel/dashboard` (hotel user) based on `user.user_type`
- On error: show inline error message
- Loading state while authenticating

### 2b. Auth context / provider

Create or update `providers/AuthProvider.tsx`:

```typescript
interface AuthState {
  user: User | null;
  permissions: string[];
  tenant: Tenant | null;
  impersonation: ImpersonationInfo | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
  startImpersonation: (tenantId: string, reason?: string) => Promise<void>;
  stopImpersonation: () => Promise<void>;
}
```

- On mount: call `GET /api/auth/me` to hydrate session
- On 401 from any API call: attempt `POST /api/auth/refresh`, then retry
- On refresh failure: redirect to `/login`

### 2c. Route middleware

Create `middleware.ts` (Next.js middleware):

- For routes under `/(super)/*`: verify user is authenticated (cookie exists). If not, redirect to `/login`.
- For routes under `/(hotel)/*`: verify user is authenticated. If not, redirect to `/login`.
- For `/login`: if already authenticated, redirect to dashboard.
- Lightweight check only (cookie existence), not JWT validation — the backend validates tokens on each API call.

### 2d. Wire logout

Find all logout buttons/menu items and connect them to `auth.logout()` from the auth context. After logout, redirect to `/login`.

### 2e. Wire impersonation

Find the impersonation components (e.g., "View as Hotel" button in super admin). Connect:

- "Start" → `auth.startImpersonation(tenantId)`, then redirect to `/hotel/dashboard`
- "Stop" → `auth.stopImpersonation()`, then redirect to `/dashboard`

---

## TASK 3: API SERVICE LAYER

For each domain, create or update the API module to make real HTTP calls. Below is the pattern and each domain's specifics.

### Pattern for each API module

```typescript
// lib/api/admin/hotels.ts
import { apiClient } from "../client";

export async function listHotels(params?: {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
}) {
  const query = new URLSearchParams();
  if (params?.page) query.set("page", String(params.page));
  if (params?.limit) query.set("limit", String(params.limit));
  if (params?.search) query.set("search", params.search);
  if (params?.status) query.set("status", params.status);
  return apiClient.get(`/api/admin/hotels?${query}`);
}

export async function getHotel(id: string) {
  return apiClient.get(`/api/admin/hotels/${id}`);
}

export async function createHotel(data: HotelCreateInput) {
  return apiClient.post("/api/admin/hotels", data);
}

export async function updateHotel(id: string, data: HotelUpdateInput) {
  return apiClient.put(`/api/admin/hotels/${id}`, data);
}

export async function deleteHotel(id: string) {
  return apiClient.delete(`/api/admin/hotels/${id}`);
}
```

### Apply this pattern for ALL domains:

| Module File                      | Functions                                                                                                | Backend Paths                  |
| -------------------------------- | -------------------------------------------------------------------------------------------------------- | ------------------------------ |
| `lib/api/auth.ts`                | `login`, `logout`, `refresh`, `me`, `csrf`, `changePassword`, `startImpersonation`, `stopImpersonation`  | `/api/auth/*`                  |
| `lib/api/admin/dashboard.ts`     | `getDashboardSummary`                                                                                    | `/api/admin/dashboard/summary` |
| `lib/api/admin/hotels.ts`        | `listHotels`, `getHotel`, `createHotel`, `updateHotel`, `deleteHotel`                                    | `/api/admin/hotels/*`          |
| `lib/api/admin/kiosks.ts`        | `listKiosks`, `getKiosk`, `createKiosk`, `updateKiosk`, `deleteKiosk`                                    | `/api/admin/kiosks/*`          |
| `lib/api/admin/plans.ts`         | `listPlans`, `getPlan`, `createPlan`, `updatePlan`, `deletePlan`                                         | `/api/admin/plans/*`           |
| `lib/api/admin/subscriptions.ts` | `listSubscriptions`, `getSubscription`, `createSubscription`, `updateSubscription`, `deleteSubscription` | `/api/admin/subscriptions/*`   |
| `lib/api/admin/invoices.ts`      | `listInvoices`, `getInvoice`, `createInvoice`, `updateInvoice`, `deleteInvoice`                          | `/api/admin/invoices/*`        |
| `lib/api/admin/helpdesk.ts`      | `listTickets`, `getTicket`, `createTicket`, `updateTicket`, `deleteTicket`                               | `/api/admin/helpdesk/*`        |
| `lib/api/admin/users.ts`         | `listUsers`, `getUser`, `createUser`, `updateUser`, `deleteUser`, `listRoles`                            | `/api/admin/users/*`           |
| `lib/api/admin/roles.ts`         | `listRoles`, `getRole`, `createRole`, `updateRole`, `deleteRole`, `listPermissions`                      | `/api/admin/roles/*`           |
| `lib/api/admin/audit.ts`         | `listAuditLogs`, `getAuditLog`                                                                           | `/api/admin/audit/*`           |
| `lib/api/admin/settings.ts`      | `listSettings`, `getSetting`, `createSetting`, `updateSetting`, `deleteSetting`                          | `/api/admin/settings/*`        |
| `lib/api/admin/profile.ts`       | `getProfile`, `updateProfile`                                                                            | `/api/admin/profile/*`         |
| `lib/api/admin/reports.ts`       | `listReports`, `getReport`, `exportReport`, `getExport`                                                  | `/api/admin/reports/*`         |
| `lib/api/hotel/dashboard.ts`     | `getDashboardSummary`                                                                                    | `/api/hotel/dashboard/summary` |
| `lib/api/hotel/rooms.ts`         | `listRooms`, `getRoom`, `createRoom`, `updateRoom`, `deleteRoom`                                         | `/api/hotel/rooms/*`           |
| `lib/api/hotel/guests.ts`        | `listGuests`, `getGuest`, `createGuest`, `updateGuest`, `deleteGuest`                                    | `/api/hotel/guests/*`          |
| `lib/api/hotel/helpdesk.ts`      | `listTickets`, `getTicket`, `createTicket`, `updateTicket`, `deleteTicket`                               | `/api/hotel/helpdesk/*`        |
| `lib/api/hotel/incidents.ts`     | `listIncidents`, `getIncident`, `createIncident`, `updateIncident`, `deleteIncident`                     | `/api/hotel/incidents/*`       |
| `lib/api/hotel/kiosks.ts`        | `listKiosks`, `getKiosk`, `createKiosk`, `updateKiosk`, `deleteKiosk`                                    | `/api/hotel/kiosks/*`          |
| `lib/api/hotel/settings.ts`      | `listSettings`, `getSetting`, `createSetting`, `updateSetting`, `deleteSetting`                          | `/api/hotel/settings/*`        |
| `lib/api/hotel/billing.ts`       | `getBillingSummary`, `listInvoices`, `getInvoice`                                                        | `/api/hotel/billing/*`         |
| `lib/api/hotel/reports.ts`       | `listReports`, `getReport`, `exportReport`, `getExport`                                                  | `/api/hotel/reports/*`         |
| `lib/api/hotel/users.ts`         | `listUsers`, `getUser`, `createUser`, `updateUser`, `deleteUser`, `listRoles`                            | `/api/hotel/users/*`           |
| `lib/api/hotel/roles.ts`         | `listRoles`, `getRole`, `createRole`, `updateRole`, `deleteRole`, `listPermissions`                      | `/api/hotel/roles/*`           |
| `lib/api/hotel/profile.ts`       | `getProfile`, `updateProfile`                                                                            | `/api/hotel/profile/*`         |
| `lib/api/hotel/audit.ts`         | `listAuditLogs`, `getAuditLog`                                                                           | `/api/hotel/audit/*`           |
| `lib/api/hotel/revenue.ts`       | `getRevenueMatrix`, `bulkUpdateRates`, `blockRange`                                                      | `/api/hotel/revenue/*`         |

---

## TASK 4: RESPONSE MAPPERS

Create mappers in `lib/api/mappers/` only where the backend shape differs from the frontend TypeScript interface. Each mapper is a pure function.

### 4a. Incident priority ↔ severity

```typescript
// lib/api/mappers/incidents.ts
export function mapIncidentFromApi(apiIncident: ApiIncidentOut): Incident {
  return {
    ...apiIncident,
    priority: apiIncident.severity, // frontend uses "priority", backend uses "severity"
  };
}

export function mapIncidentToApi(
  formData: IncidentFormData,
): ApiIncidentCreate {
  return {
    ...formData,
    severity: formData.priority,
  };
}
```

### 4b. Money cents → display

Create a utility `lib/utils/format.ts`:

```typescript
export function centsToDisplay(cents: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(
    cents / 100,
  );
}
```

### 4c. Guest full name

```typescript
export function getGuestFullName(guest: {
  first_name: string;
  last_name: string;
}): string {
  return `${guest.first_name} ${guest.last_name}`.trim();
}
```

---

## TASK 5: WIRE PAGES TO API CALLS

For each page, replace mock/static data with real API calls. Use the existing page components — do not rebuild them.

### Pattern:

```typescript
// In a page component or a custom hook
"use client";
import { useEffect, useState } from "react";
import { listHotels } from "@/lib/api/admin/hotels";

export default function HotelsPage() {
  const [hotels, setHotels] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetch() {
      try {
        setLoading(true);
        const res = await listHotels({
          page: pagination.page,
          limit: pagination.limit,
        });
        setHotels(res.items);
        setPagination(res.pagination);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    }
    fetch();
  }, [pagination.page]);

  // ... render using existing components
}
```

### Pages to wire (priority order):

**Authentication:**

1. `/login` — new page (Task 2a)

**Super Admin pages:** 2. `/dashboard` — call `getDashboardSummary()` 3. `/hotels` — call `listHotels()`, wire create/edit/delete modals 4. `/kiosks` — call `listKiosks()`, wire CRUD 5. `/plans` — call `listPlans()`, wire CRUD 6. `/subscriptions` — call `listSubscriptions()`, wire CRUD 7. `/invoices` — call `listInvoices()`, wire CRUD 8. `/helpdesk` — call `listTickets()`, wire CRUD 9. `/users` — call `listUsers()`, wire CRUD 10. `/roles` — call `listRoles()`, wire CRUD + permissions 11. `/audit` — call `listAuditLogs()` 12. `/settings` — call `listSettings()`, wire CRUD 13. `/profile` — call `getProfile()`, wire update 14. `/reports` — call `listReports()`, wire detail + export

**Hotel pages:** 15. `/hotel/dashboard` — call `getDashboardSummary()` 16. `/hotel/rooms` — call `listRooms()`, wire CRUD 17. `/hotel/guests` — call `listGuests()`, wire CRUD 18. `/hotel/helpdesk` — call `listTickets()`, wire CRUD 19. `/hotel/incidents` — call `listIncidents()`, wire CRUD (use severity↔priority mapper) 20. `/hotel/kiosks` — call `listKiosks()`, wire CRUD 21. `/hotel/billing` — call `getBillingSummary()` 22. `/hotel/reports` — call `listReports()`, wire detail + export 23. `/hotel/users` — call `listUsers()`, wire CRUD 24. `/hotel/roles` — call `listRoles()`, wire CRUD + permissions 25. `/hotel/settings` — call `listSettings()`, wire CRUD 26. `/hotel/profile` — call `getProfile()`, wire update 27. `/hotel/audit` — call `listAuditLogs()` 28. `/hotel/revenue` — call `getRevenueMatrix()`, wire bulk update + block range

---

## TASK 6: FORM ACTIONS

For every form in the app (create, edit, delete), wire the submit handler:

### Create forms:

```typescript
async function handleCreate(data: FormData) {
  try {
    await createHotel(data);
    toast.success("Hotel created");
    router.refresh(); // or re-fetch list
  } catch (e) {
    toast.error(e.message);
  }
}
```

### Edit forms:

```typescript
async function handleUpdate(id: string, data: FormData) {
  try {
    await updateHotel(id, data);
    toast.success("Hotel updated");
    router.refresh();
  } catch (e) {
    toast.error(e.message);
  }
}
```

### Delete confirmations:

```typescript
async function handleDelete(id: string) {
  if (!confirm("Are you sure?")) return;
  try {
    await deleteHotel(id);
    toast.success("Hotel deleted");
    router.refresh();
  } catch (e) {
    toast.error(e.message);
  }
}
```

---

## TASK 7: PAGINATION HOOKUP

All list pages already render pagination UI. Wire pagination to API calls:

1. When user clicks page N, update the `page` state.
2. Pass `{ page, limit }` to the API function.
3. Update the pagination display with `pagination.total`, `pagination.page`, `pagination.limit` from the API response.

---

## TASK 8: SEARCH & FILTER HOOKUP

All list pages have search bars and filter dropdowns. Wire them:

1. When user types in search, debounce to 300ms, then call the API with `{ search: term, page: 1 }`.
2. When user selects a filter (e.g., status dropdown), call the API with the filter param and reset to page 1.

---

## TASK 9: VERIFY

1. Run `npm run build` — must succeed with no TypeScript errors.
2. Run `npm run dev` and manually test:
   - Login flow works and redirects correctly
   - Dashboard shows real data
   - All list pages load data with pagination
   - Search filters results
   - CRUD operations (create, read, update, delete) work on at least one domain
   - Logout clears session and redirects to login
   - 401 triggers token refresh

---

## IMPORTANT CONSTRAINTS

- **Never modify component markup/styling.** Only change data source (mock → API).
- **Preserve all existing TypeScript interfaces.** If the backend uses different field names, use a mapper.
- **All API calls must go through the BFF proxy** — never call the backend directly from the browser.
- **CSRF**: Before any mutating request, ensure `GET /api/auth/csrf` has been called. The API client should handle this automatically.
- **Do not break stub mode.** Keep the stub-mode check so that setting `NEXT_PUBLIC_USE_STUBS=true` reverts to mock data for development without backend.
