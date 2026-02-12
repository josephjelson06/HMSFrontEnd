import type { NextRequest } from "next/server";
import { stubStore } from "@/server/stubs/data";

type JsonRecord = Record<string, unknown>;
type StubReportCollection = typeof stubStore.reports;
type StubReportExport = StubReportCollection["exports"][number];

const JSON_HEADERS = { "content-type": "application/json" };
const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;

function nowIso(): string {
  return new Date().toISOString();
}

function json(data: unknown, status = 200, headers?: HeadersInit): Response {
  const responseHeaders = new Headers(JSON_HEADERS);
  if (headers) {
    const merged = new Headers(headers);
    merged.forEach((value, key) => {
      responseHeaders.append(key, value);
    });
  }
  return new Response(JSON.stringify(data), { status, headers: responseHeaders });
}

function noContent(status = 204, headers?: HeadersInit): Response {
  return new Response(null, { status, headers });
}

function notFound(detail = "Stub route not found"): Response {
  return json({ detail }, 404);
}

function badRequest(detail = "Invalid request payload"): Response {
  return json({ detail }, 400);
}

function parseNumber(value: string | null, fallback: number): number {
  if (!value) return fallback;
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return fallback;
  return Math.floor(n);
}

function parseBoolean(value: string | null): boolean | undefined {
  if (!value) return undefined;
  if (value.toLowerCase() === "true") return true;
  if (value.toLowerCase() === "false") return false;
  return undefined;
}

function pageLimit(request: NextRequest): { page: number; limit: number } {
  const page = parseNumber(request.nextUrl.searchParams.get("page"), DEFAULT_PAGE);
  const limit = parseNumber(request.nextUrl.searchParams.get("limit"), DEFAULT_LIMIT);
  return { page, limit };
}

function paginate<T>(items: T[], page: number, limit: number) {
  const start = (page - 1) * limit;
  const sliced = items.slice(start, start + limit);
  return {
    items: sliced,
    pagination: {
      page,
      limit,
      total: items.length
    }
  };
}

function lc(value: unknown): string {
  if (value === null || value === undefined) return "";
  return String(value).trim().toLowerCase();
}

function includesAny(item: JsonRecord, query: string, fields: string[]): boolean {
  if (!query) return true;
  const q = query.toLowerCase();
  return fields.some((field) => lc(item[field]).includes(q));
}

function filterEquals<T extends JsonRecord>(items: T[], field: string, value: string | null): T[] {
  if (!value) return items;
  const expected = value.toLowerCase();
  return items.filter((item) => lc(item[field]) === expected);
}

function filterContains<T extends JsonRecord>(items: T[], field: string, value: string | null): T[] {
  if (!value) return items;
  const expected = value.toLowerCase();
  return items.filter((item) => lc(item[field]).includes(expected));
}

function dateWithin(value: unknown, from: string | null, to: string | null): boolean {
  const ts = Date.parse(String(value ?? ""));
  if (Number.isNaN(ts)) return true;
  if (from) {
    const f = Date.parse(from);
    if (!Number.isNaN(f) && ts < f) return false;
  }
  if (to) {
    const t = Date.parse(to);
    if (!Number.isNaN(t) && ts > t) return false;
  }
  return true;
}

function byId<T extends { id?: unknown }>(items: T[], id: string): T | null {
  return items.find((item) => lc(item.id) === id.toLowerCase()) ?? null;
}

function removeById<T extends { id?: unknown }>(items: T[], id: string): boolean {
  const index = items.findIndex((item) => lc(item.id) === id.toLowerCase());
  if (index < 0) return false;
  items.splice(index, 1);
  return true;
}

async function readJsonBody(request: NextRequest): Promise<JsonRecord> {
  try {
    const body = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) return {};
    return body as JsonRecord;
  } catch {
    return {};
  }
}

function makeEntity(prefix: string, payload: JsonRecord): JsonRecord {
  return {
    id: payload.id ?? `${prefix}-${Date.now()}`,
    ...payload,
    created_at: payload.created_at ?? nowIso(),
    updated_at: nowIso()
  };
}

function mutateCreate(items: JsonRecord[], prefix: string, payload: JsonRecord): JsonRecord {
  const entity = makeEntity(prefix, payload);
  items.unshift(entity);
  return entity;
}

function mutateUpdate(items: JsonRecord[], id: string, payload: JsonRecord): JsonRecord | null {
  const entity = byId(items, id);
  if (!entity) return null;
  Object.assign(entity, payload, { updated_at: nowIso() });
  return entity;
}

function authTenantContext(tenantId: string) {
  const hotel = (stubStore.adminHotels as JsonRecord[]).find((item) => lc(item.id) === lc(tenantId));
  if (!hotel) return null;
  return {
    id: String(hotel.id),
    name: String(hotel.name ?? ""),
    slug: String(hotel.slug ?? "")
  };
}

function authResponse() {
  return {
    user: stubStore.auth.user,
    permissions: stubStore.auth.permissions,
    tenant: stubStore.auth.tenant,
    impersonation: stubStore.auth.impersonation
  };
}

function authCookieHeaders(active: boolean): Headers {
  const headers = new Headers();
  const maxAge = active ? "Max-Age=86400" : "Max-Age=0";
  headers.append("set-cookie", `access_token=${active ? "stub-access-token" : ""}; Path=/; HttpOnly; SameSite=Lax; ${maxAge}`);
  headers.append("set-cookie", `refresh_token=${active ? "stub-refresh-token" : ""}; Path=/; HttpOnly; SameSite=Lax; ${maxAge}`);
  return headers;
}

async function handleAuth(request: NextRequest, parts: string[]): Promise<Response> {
  const method = request.method.toUpperCase();
  const [resource, action, subAction] = parts;

  if (resource === "csrf" && method === "GET") {
    const token = "stub-csrf-token";
    const cookie = `csrf_token=${token}; Path=/; HttpOnly; SameSite=Lax`;
    return noContent(204, { "set-cookie": cookie });
  }

  if (resource === "login" && method === "POST") {
    return json(authResponse(), 200, authCookieHeaders(true));
  }

  if (resource === "refresh" && method === "POST") {
    return json(authResponse(), 200, authCookieHeaders(true));
  }

  if (resource === "logout" && method === "POST") {
    return json({ success: true }, 200, authCookieHeaders(false));
  }

  if (resource === "me" && method === "GET") {
    return json(authResponse());
  }

  if (resource === "password" && action === "change" && method === "POST") {
    return json({ message: "Password updated successfully" });
  }

  if (resource === "impersonation" && action === "start" && method === "POST") {
    const payload = await readJsonBody(request);
    const tenantId = String(payload.tenant_id ?? "");
    const tenant = authTenantContext(tenantId);
    if (!tenant) return badRequest("Invalid tenant_id for impersonation");

    stubStore.auth.tenant = tenant;
    stubStore.auth.impersonation = {
      active: true,
      tenant_id: tenant.id,
      tenant_name: tenant.name,
      session_id: `imp-${Date.now()}`,
      started_at: nowIso(),
      admin_user_id: String(stubStore.auth.user.id),
      target_user_id: String(payload.target_user_id ?? "")
    };

    return json(authResponse());
  }

  if (resource === "impersonation" && action === "stop" && method === "POST") {
    stubStore.auth.tenant = null;
    stubStore.auth.impersonation = null;
    return json(authResponse());
  }

  return notFound();
}

function reportList(scope: "admin" | "hotel"): StubReportCollection {
  return scope === "admin" ? stubStore.reports : stubStore.hotelReports;
}

function buildExport(code: string, format: string): StubReportExport {
  return {
    id: `exp-${Date.now()}`,
    report_code: code,
    export_format: format,
    status: "completed",
    file_name: `${code}.${format}`,
    download_path: `/downloads/${code}.${format}`,
    created_at: nowIso(),
    completed_at: nowIso()
  };
}

function listAdminDashboard() {
  return {
    ...stubStore.adminDashboard
  };
}

function listHotelDashboard() {
  return {
    ...stubStore.hotelDashboard
  };
}

function collectionRoutes(
  request: NextRequest,
  parts: string[],
  options: {
    key: keyof typeof stubStore;
    prefix: string;
    idField?: string;
    listMode?: "paged" | "array";
    filters?: (items: JsonRecord[]) => JsonRecord[];
  }
): Promise<Response> | Response {
  const method = request.method.toUpperCase();
  const id = parts[0];
  const items = stubStore[options.key] as JsonRecord[];

  if (method === "GET" && !id) {
    const filtered = options.filters ? options.filters([...items]) : [...items];
    if (options.listMode === "array") return json(filtered);
    const { page, limit } = pageLimit(request);
    return json(paginate(filtered, page, limit));
  }

  if (method === "GET" && id) {
    const item = byId(items, id);
    if (!item) return notFound();
    return json(item);
  }

  if (method === "POST" && !id) {
    return readJsonBody(request).then((payload) => json(mutateCreate(items, options.prefix, payload), 201));
  }

  if ((method === "PUT" || method === "PATCH") && id) {
    return readJsonBody(request).then((payload) => {
      const updated = mutateUpdate(items, id, payload);
      if (!updated) return notFound();
      return json(updated);
    });
  }

  if (method === "DELETE" && id) {
    const removed = removeById(items, id);
    if (!removed) return notFound();
    return noContent();
  }

  return notFound();
}

async function handleAdmin(request: NextRequest, parts: string[]): Promise<Response> {
  const method = request.method.toUpperCase();
  const [resource, ...rest] = parts;
  const params = request.nextUrl.searchParams;

  if (resource === "dashboard" && rest[0] === "summary" && method === "GET") {
    return json(listAdminDashboard());
  }

  if (resource === "reports") {
    const reportData = reportList("admin");
    const [code, action, id] = rest;

    if (!code && method === "GET") {
      return json({ items: reportData.list });
    }

    if (code === "exports" && action && method === "GET") {
      const exported = byId(reportData.exports, action);
      if (!exported) return notFound();
      return json(exported);
    }

    if (code && !action && method === "GET") {
      const detail = reportData.details[code];
      if (!detail) return notFound();
      return json(detail);
    }

    if (code && action === "export" && method === "POST") {
      const payload = await readJsonBody(request);
      const exported = buildExport(code, String(payload.format ?? "csv"));
      reportData.exports.unshift(exported);
      return json(exported, 201);
    }

    return notFound();
  }

  if (resource === "profile") {
    if (method === "GET") return json(stubStore.adminProfile);
    if (method === "PUT" || method === "PATCH") {
      const payload = await readJsonBody(request);
      Object.assign(stubStore.adminProfile, payload, { updated_at: nowIso() });
      return json(stubStore.adminProfile);
    }
    return notFound();
  }

  if (resource === "roles") {
    if (rest[0] === "permissions" && method === "GET") {
      return json(stubStore.permissions);
    }
    return collectionRoutes(request, rest, {
      key: "adminRoles",
      prefix: "role",
      listMode: "array"
    }) as Response;
  }

  if (resource === "users") {
    if (rest[0] === "roles" && method === "GET") {
      return json(stubStore.adminRoles);
    }
    return collectionRoutes(request, rest, {
      key: "adminUsers",
      prefix: "usr",
      listMode: "paged",
      filters: (items) => {
        const search = lc(params.get("search"));
        const roleId = lc(params.get("role_id"));
        const isActive = parseBoolean(params.get("is_active"));

        let filtered = items.filter((item) =>
          includesAny(item, search, ["email", "first_name", "last_name", "role_label", "id"])
        );

        if (roleId) {
          filtered = filtered.filter(
            (item) =>
              lc(item.role_id) === roleId ||
              lc(item.role_label) === roleId ||
              (Array.isArray(item.roles) && (item.roles as unknown[]).map(lc).includes(roleId))
          );
        }

        if (isActive !== undefined) {
          filtered = filtered.filter((item) => Boolean(item.is_active) === isActive);
        }

        return filtered;
      }
    }) as Response;
  }

  if (resource === "hotels") {
    return collectionRoutes(request, rest, {
      key: "adminHotels",
      prefix: "hotel",
      listMode: "paged",
      filters: (items) => {
        const search = lc(params.get("search"));
        const status = lc(params.get("status"));
        const plan = lc(params.get("plan"));

        let filtered = items.filter((item) =>
          includesAny(item, search, ["name", "slug", "owner_name", "email", "mobile", "address", "gstin"])
        );
        if (status) filtered = filtered.filter((item) => lc(item.status) === status);
        if (plan) {
          filtered = filtered.filter(
            (item) => lc(item.plan_name) === plan || lc(item.subscription_tier) === plan
          );
        }
        return filtered;
      }
    }) as Response;
  }

  if (resource === "kiosks") {
    return collectionRoutes(request, rest, {
      key: "adminKiosks",
      prefix: "kiosk",
      listMode: "paged",
      filters: (items) => {
        const search = lc(params.get("search"));
        const status = lc(params.get("status"));
        const tenantId = lc(params.get("tenant_id"));
        const hotel = lc(params.get("hotel"));

        let filtered = items.filter((item) =>
          includesAny(item, search, ["id", "device_id", "tenant_name", "name", "location"])
        );
        if (status) filtered = filtered.filter((item) => lc(item.status) === status || lc(item.health_status) === status);
        if (tenantId) filtered = filtered.filter((item) => lc(item.tenant_id) === tenantId);
        if (hotel) filtered = filtered.filter((item) => lc(item.tenant_name).includes(hotel));
        return filtered;
      }
    }) as Response;
  }

  if (resource === "plans") {
    return collectionRoutes(request, rest, {
      key: "adminPlans",
      prefix: "plan",
      listMode: "paged",
      filters: (items) => {
        const search = lc(params.get("search"));
        const status = lc(params.get("status"));

        let filtered = items.filter((item) => includesAny(item, search, ["name", "code", "description"]));
        if (status) {
          filtered = filtered.filter((item) =>
            status === "active" ? Boolean(item.is_active) : !Boolean(item.is_active)
          );
        }
        return filtered;
      }
    }) as Response;
  }

  if (resource === "subscriptions") {
    return collectionRoutes(request, rest, {
      key: "adminSubscriptions",
      prefix: "sub",
      listMode: "paged",
      filters: (items) => {
        const search = lc(params.get("search"));
        const status = lc(params.get("status"));
        const plan = lc(params.get("plan"));

        let filtered = items.filter((item) =>
          includesAny(item, search, ["tenant_name", "id", "plan_name", "plan_code"])
        );
        if (status) filtered = filtered.filter((item) => lc(item.status) === status);
        if (plan) {
          filtered = filtered.filter((item) => lc(item.plan_name) === plan || lc(item.plan_code) === plan);
        }
        return filtered;
      }
    }) as Response;
  }

  if (resource === "invoices") {
    return collectionRoutes(request, rest, {
      key: "adminInvoices",
      prefix: "inv",
      listMode: "paged",
      filters: (items) => {
        const search = lc(params.get("search"));
        const status = lc(params.get("status"));
        const tenantId = lc(params.get("tenant_id"));
        const dateFrom = params.get("date_from");
        const dateTo = params.get("date_to");

        let filtered = items.filter((item) =>
          includesAny(item, search, ["invoice_number", "tenant_name", "id", "plan_name"])
        );
        if (status) filtered = filtered.filter((item) => lc(item.status) === status);
        if (tenantId) filtered = filtered.filter((item) => lc(item.tenant_id) === tenantId);
        filtered = filtered.filter((item) => dateWithin(item.issued_at ?? item.created_at, dateFrom, dateTo));
        return filtered;
      }
    }) as Response;
  }

  if (resource === "helpdesk") {
    return collectionRoutes(request, rest, {
      key: "adminHelpdesk",
      prefix: "ticket",
      listMode: "paged",
      filters: (items) => {
        const search = lc(params.get("search"));
        const status = lc(params.get("status"));
        const priority = lc(params.get("priority"));
        const tenantId = lc(params.get("tenant_id"));
        const assignee = lc(params.get("assigned_to"));

        let filtered = items.filter((item) =>
          includesAny(item, search, ["id", "subject", "tenant_name", "requester_name", "requester_email"])
        );
        if (status) filtered = filtered.filter((item) => lc(item.status) === status);
        if (priority) filtered = filtered.filter((item) => lc(item.priority) === priority);
        if (tenantId) filtered = filtered.filter((item) => lc(item.tenant_id) === tenantId);
        if (assignee) filtered = filtered.filter((item) => lc(item.assigned_to).includes(assignee));
        return filtered;
      }
    }) as Response;
  }

  if (resource === "audit") {
    return collectionRoutes(request, rest, {
      key: "adminAudit",
      prefix: "audit",
      listMode: "paged",
      filters: (items) => {
        const tenantId = lc(params.get("tenant_id"));
        const userId = lc(params.get("user_id"));
        const action = lc(params.get("action"));
        const resourceType = lc(params.get("resource_type"));
        const dateFrom = params.get("date_from");
        const dateTo = params.get("date_to");

        let filtered = [...items];
        if (tenantId) filtered = filtered.filter((item) => lc(item.tenant_id) === tenantId);
        if (userId) filtered = filtered.filter((item) => lc(item.user_id) === userId);
        if (action) filtered = filtered.filter((item) => lc(item.action) === action);
        if (resourceType) filtered = filtered.filter((item) => lc(item.resource_type) === resourceType);
        filtered = filtered.filter((item) => dateWithin(item.created_at, dateFrom, dateTo));
        return filtered;
      }
    }) as Response;
  }

  if (resource === "settings") {
    return collectionRoutes(request, rest, {
      key: "adminSettings",
      prefix: "set",
      listMode: "paged",
      filters: (items) => {
        const search = lc(params.get("search"));
        return items.filter((item) => includesAny(item, search, ["key", "description"]));
      }
    }) as Response;
  }

  if (resource === "firmware") {
    return collectionRoutes(request, rest, {
      key: "firmwareVersions",
      prefix: "fw",
      listMode: "array"
    }) as Response;
  }

  return notFound();
}

async function handleHotel(request: NextRequest, parts: string[]): Promise<Response> {
  const method = request.method.toUpperCase();
  const [resource, ...rest] = parts;
  const params = request.nextUrl.searchParams;

  if (resource === "dashboard" && rest[0] === "summary" && method === "GET") {
    return json(listHotelDashboard());
  }

  if (resource === "reports") {
    const reportData = reportList("hotel");
    const [code, action] = rest;

    if (!code && method === "GET") {
      return json({ items: reportData.list });
    }

    if (code === "exports" && action && method === "GET") {
      const exported = byId(reportData.exports, action);
      if (!exported) return notFound();
      return json(exported);
    }

    if (code && !action && method === "GET") {
      const detail = reportData.details[code];
      if (!detail) return notFound();
      return json(detail);
    }

    if (code && action === "export" && method === "POST") {
      const payload = await readJsonBody(request);
      const exported = buildExport(code, String(payload.format ?? "csv"));
      reportData.exports.unshift(exported);
      return json(exported, 201);
    }

    return notFound();
  }

  if (resource === "profile") {
    if (method === "GET") return json(stubStore.hotelProfile);
    if (method === "PUT" || method === "PATCH") {
      const payload = await readJsonBody(request);
      Object.assign(stubStore.hotelProfile, payload, { updated_at: nowIso() });
      return json(stubStore.hotelProfile);
    }
    return notFound();
  }

  if (resource === "settings") {
    return collectionRoutes(request, rest, {
      key: "hotelSettings",
      prefix: "hset",
      listMode: "paged",
      filters: (items) => {
        const search = lc(params.get("search"));
        return items.filter((item) => includesAny(item, search, ["key", "description"]));
      }
    }) as Response;
  }

  if (resource === "users") {
    if (rest[0] === "roles" && method === "GET") {
      return json(stubStore.hotelRoles);
    }
    return collectionRoutes(request, rest, {
      key: "hotelUsers",
      prefix: "staff",
      listMode: "paged",
      filters: (items) => {
        const search = lc(params.get("search"));
        const roleId = lc(params.get("role_id"));
        const isActive = parseBoolean(params.get("is_active"));

        let filtered = items.filter((item) =>
          includesAny(item, search, ["email", "first_name", "last_name", "role_label", "id"])
        );

        if (roleId) {
          filtered = filtered.filter(
            (item) =>
              lc(item.role_id) === roleId ||
              lc(item.role_label) === roleId ||
              (Array.isArray(item.roles) && (item.roles as unknown[]).map(lc).includes(roleId))
          );
        }

        if (isActive !== undefined) {
          filtered = filtered.filter((item) => Boolean(item.is_active) === isActive);
        }
        return filtered;
      }
    }) as Response;
  }

  if (resource === "roles") {
    if (rest[0] === "permissions" && method === "GET") {
      return json(stubStore.permissions);
    }
    return collectionRoutes(request, rest, {
      key: "hotelRoles",
      prefix: "hrole",
      listMode: "array"
    }) as Response;
  }

  if (resource === "rooms") {
    return collectionRoutes(request, rest, {
      key: "hotelRooms",
      prefix: "room",
      listMode: "paged",
      filters: (items) => {
        const search = lc(params.get("search"));
        const status = lc(params.get("status"));
        const building = lc(params.get("building"));
        const floor = lc(params.get("floor"));

        let filtered = items.filter((item) =>
          includesAny(item, search, ["id", "number", "room_type", "guest_name", "building"])
        );
        if (status) filtered = filtered.filter((item) => lc(item.status) === status);
        if (building) filtered = filtered.filter((item) => lc(item.building) === building);
        if (floor) filtered = filtered.filter((item) => lc(item.floor) === floor);
        return filtered;
      }
    }) as Response;
  }

  if (resource === "bookings") {
    return collectionRoutes(request, rest, {
      key: "hotelBookings",
      prefix: "book",
      listMode: "array",
      filters: (items) => {
        const search = lc(params.get("search"));
        const status = lc(params.get("status"));
        let filtered = items.filter((item) =>
          includesAny(item, search, ["id", "room_number", "guest_name"])
        );
        if (status) filtered = filtered.filter((item) => lc(item.status) === status);
        return filtered;
      }
    }) as Response;
  }

  if (resource === "guests") {
    return collectionRoutes(request, rest, {
      key: "hotelGuests",
      prefix: "guest",
      listMode: "paged",
      filters: (items) => {
        const search = lc(params.get("search"));
        const status = lc(params.get("status"));
        const roomNumber = lc(params.get("room_number"));
        let filtered = items.filter((item) =>
          includesAny(item, search, ["id", "first_name", "last_name", "email", "phone", "booking_id", "room_number"])
        );
        if (status) filtered = filtered.filter((item) => lc(item.status) === status);
        if (roomNumber) filtered = filtered.filter((item) => lc(item.room_number) === roomNumber);
        return filtered;
      }
    }) as Response;
  }

  if (resource === "helpdesk") {
    return collectionRoutes(request, rest, {
      key: "hotelHelpdesk",
      prefix: "hticket",
      listMode: "paged",
      filters: (items) => {
        const search = lc(params.get("search"));
        const status = lc(params.get("status"));
        const priority = lc(params.get("priority"));

        let filtered = items.filter((item) => includesAny(item, search, ["id", "subject", "description"]));
        if (status) filtered = filtered.filter((item) => lc(item.status) === status);
        if (priority) filtered = filtered.filter((item) => lc(item.priority) === priority);
        return filtered;
      }
    }) as Response;
  }

  if (resource === "incidents") {
    return collectionRoutes(request, rest, {
      key: "hotelIncidents",
      prefix: "inc",
      listMode: "paged",
      filters: (items) => {
        const search = lc(params.get("search"));
        const status = lc(params.get("status"));
        const severity = lc(params.get("severity"));

        let filtered = items.filter((item) =>
          includesAny(item, search, ["id", "title", "description", "room", "guest_name", "booking_ref"])
        );
        if (status) filtered = filtered.filter((item) => lc(item.status) === status);
        if (severity) filtered = filtered.filter((item) => lc(item.severity) === severity);
        return filtered;
      }
    }) as Response;
  }

  if (resource === "audit") {
    return collectionRoutes(request, rest, {
      key: "hotelAudit",
      prefix: "haudit",
      listMode: "paged",
      filters: (items) => {
        const userId = lc(params.get("user_id"));
        const action = lc(params.get("action"));
        const dateFrom = params.get("date_from");
        const dateTo = params.get("date_to");

        let filtered = [...items];
        if (userId) filtered = filtered.filter((item) => lc(item.user_id) === userId);
        if (action) filtered = filtered.filter((item) => lc(item.action) === action);
        filtered = filtered.filter((item) => dateWithin(item.created_at, dateFrom, dateTo));
        return filtered;
      }
    }) as Response;
  }

  if (resource === "kiosks") {
    return collectionRoutes(request, rest, {
      key: "hotelKiosks",
      prefix: "hkiosk",
      listMode: "paged",
      filters: (items) => {
        const search = lc(params.get("search"));
        const status = lc(params.get("status"));
        let filtered = items.filter((item) =>
          includesAny(item, search, ["id", "device_id", "name", "location"])
        );
        if (status) filtered = filtered.filter((item) => lc(item.status) === status);
        return filtered;
      }
    }) as Response;
  }

  if (resource === "billing") {
    const [sub, id] = rest;
    const billing = stubStore.hotelBilling as {
      subscription: JsonRecord | null;
      plan: JsonRecord | null;
      invoices: JsonRecord[];
    };

    if (sub === "summary" && method === "GET") {
      return json(billing);
    }

    if (sub === "invoices" && method === "GET" && !id) {
      const limit = parseNumber(params.get("limit"), 20);
      return json(billing.invoices.slice(0, limit));
    }

    if (sub === "invoices" && method === "GET" && id) {
      const invoice = byId(billing.invoices, id);
      if (!invoice) return notFound();
      return json(invoice);
    }

    return notFound();
  }

  if (resource === "revenue") {
    const [action] = rest;
    const matrix = stubStore.hotelRevenueMatrix as {
      start_date: string;
      days: number;
      room_types: JsonRecord[];
      cells: JsonRecord[];
    };

    if (action === "matrix" && method === "GET") {
      return json(matrix);
    }

    if (action === "bulk-update" && method === "POST") {
      const payload = await readJsonBody(request);
      const roomTypeIds = Array.isArray(payload.room_type_ids) ? (payload.room_type_ids as unknown[]).map(String) : [];
      const from = String(payload.date_from ?? "");
      const to = String(payload.date_to ?? "");
      const rate = Number(payload.rate_cents ?? 0);
      const block = payload.is_blocked;

      for (const cell of matrix.cells) {
        const date = String(cell.date ?? "");
        const typeId = String(cell.room_type_id ?? "");
        if (roomTypeIds.length > 0 && !roomTypeIds.includes(typeId)) continue;
        if (from && date < from) continue;
        if (to && date > to) continue;
        if (Number.isFinite(rate) && rate > 0) cell.rate_cents = rate;
        if (typeof block === "boolean") cell.is_blocked = block;
      }

      return json({ success: true, updated_at: nowIso() });
    }

    if (action === "block-range" && method === "POST") {
      const payload = await readJsonBody(request);
      const roomTypeId = String(payload.room_type_id ?? "");
      const from = String(payload.date_from ?? "");
      const to = String(payload.date_to ?? "");
      const blocked = Boolean(payload.is_blocked ?? true);

      for (const cell of matrix.cells) {
        const date = String(cell.date ?? "");
        if (roomTypeId && String(cell.room_type_id ?? "") !== roomTypeId) continue;
        if (from && date < from) continue;
        if (to && date > to) continue;
        cell.is_blocked = blocked;
      }

      return json({ success: true, updated_at: nowIso() });
    }

    return notFound();
  }

  return notFound();
}

export async function handleStubRequest(request: NextRequest, pathSegments: string[]): Promise<Response> {
  const method = request.method.toUpperCase();

  if (method === "OPTIONS") {
    return noContent(204, {
      allow: "GET,POST,PUT,PATCH,DELETE,OPTIONS"
    });
  }

  if (pathSegments.length === 0) {
    return notFound();
  }

  const [scope, ...parts] = pathSegments;

  if (scope === "auth") {
    return handleAuth(request, parts);
  }

  if (scope === "admin") {
    return handleAdmin(request, parts);
  }

  if (scope === "hotel") {
    return handleHotel(request, parts);
  }

  return notFound();
}
