import { getCsrfToken } from "@/lib/utils/csrf";
import { toUserFacingApiError } from "@/lib/ui/errors";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "/api";
const CSRF_ENDPOINT = "/auth/csrf";
const AUTH_REFRESH_ENDPOINT = "/auth/refresh";
const AUTH_LOGIN_ENDPOINT = "/auth/login";
const AUTH_LOGOUT_ENDPOINT = "/auth/logout";
const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);
const REFRESH_EXCLUDED_PATHS = new Set([
  CSRF_ENDPOINT,
  AUTH_REFRESH_ENDPOINT,
  AUTH_LOGIN_ENDPOINT,
  AUTH_LOGOUT_ENDPOINT
]);

let csrfCookieEnsured = false;
let csrfCookiePromise: Promise<void> | null = null;
let refreshPromise: Promise<boolean> | null = null;
let authFailureHandler: (() => void) | null = null;

export class ApiClientError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
  }
}

export function setAuthFailureHandler(handler: (() => void) | null): void {
  authFailureHandler = handler;
}

function canAttemptRefresh(path: string): boolean {
  return !REFRESH_EXCLUDED_PATHS.has(path);
}

async function refreshSession(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const headers = new Headers();
      const csrf = getCsrfToken();
      if (csrf) {
        headers.set("X-CSRF-Token", csrf);
      }

      try {
        const response = await fetch(`${API_BASE}${AUTH_REFRESH_ENDPOINT}`, {
          method: "POST",
          headers,
          credentials: "include"
        });
        return response.ok;
      } catch {
        return false;
      }
    })().finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
}

export async function ensureCsrfCookie(): Promise<void> {
  if (csrfCookieEnsured) {
    return;
  }

  if (!csrfCookiePromise) {
    csrfCookiePromise = (async () => {
      const response = await fetch(`${API_BASE}${CSRF_ENDPOINT}`, {
        method: "GET",
        credentials: "include"
      });
      if (!response.ok) {
        const text = await response.text();
        throw new Error(toUserFacingApiError(response.status, text));
      }
      csrfCookieEnsured = true;
    })().finally(() => {
      csrfCookiePromise = null;
    });
  }

  await csrfCookiePromise;
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${API_BASE}${normalizedPath}`;
  const headers = new Headers(options.headers ?? {});

  const method = options.method?.toUpperCase() ?? "GET";
  const isMutating = MUTATING_METHODS.has(method);

  if (isMutating) {
    if (normalizedPath !== CSRF_ENDPOINT) {
      await ensureCsrfCookie();
    }

    const csrf = getCsrfToken();
    if (csrf) {
      headers.set("X-CSRF-Token", csrf);
    }

    if (
      options.body &&
      !(options.body instanceof FormData) &&
      !headers.has("Content-Type")
    ) {
      headers.set("Content-Type", "application/json");
    }
  }

  const requestOptions: RequestInit = {
    ...options,
    headers,
    credentials: "include"
  };

  let response = await fetch(url, requestOptions);

  if (response.status === 401 && canAttemptRefresh(normalizedPath)) {
    const refreshed = await refreshSession();
    if (refreshed) {
      response = await fetch(url, requestOptions);
    } else {
      authFailureHandler?.();
    }
  }

  if (!response.ok) {
    const text = await response.text();
    throw new ApiClientError(response.status, toUserFacingApiError(response.status, text));
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  if (!text) {
    return undefined as T;
  }

  return JSON.parse(text) as T;
}
