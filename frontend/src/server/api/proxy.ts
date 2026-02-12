import type { NextRequest } from "next/server";
import { handleStubRequest } from "@/server/stubs/router";

const DEFAULT_FLASK_ORIGIN = "http://localhost:8000";
const API_PREFIX = "/api";
const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

function getBackendOrigin(): string {
  return (
    process.env.BACKEND_URL ??
    process.env.FLASK_API_ORIGIN ??
    DEFAULT_FLASK_ORIGIN
  ).replace(/\/+$/, "");
}

function isStubModeEnabled(): boolean {
  const publicValue = process.env.NEXT_PUBLIC_USE_STUBS;
  if (publicValue) {
    return publicValue.toLowerCase() !== "false";
  }

  const legacyValue = process.env.API_STUB_MODE;
  if (legacyValue) {
    return legacyValue.toLowerCase() !== "false";
  }

  return true;
}

function buildTargetUrl(pathSegments: string[], search: string): string {
  const origin = getBackendOrigin();
  const normalizedPath = pathSegments.join("/");
  const basePath = normalizedPath ? `${API_PREFIX}/${normalizedPath}` : API_PREFIX;
  return `${origin}${basePath}${search}`;
}

function cloneHeadersForProxy(request: NextRequest): Headers {
  const headers = new Headers(request.headers);
  headers.delete("host");
  headers.delete("content-length");
  // The backend applies strict Origin/Referer checks for auth POST routes.
  // Requests are same-origin to Next.js, so forwarding browser Origin/Referer
  // can incorrectly fail CSRF checks when host aliases differ (localhost vs 127.0.0.1).
  headers.delete("origin");
  headers.delete("referer");
  // Ensure cookies are forwarded to the backend
  const cookieHeader = request.headers.get("cookie");
  if (cookieHeader) {
    headers.set("cookie", cookieHeader);
  }
  return headers;
}

function rewriteLocationHeader(location: string, backendOrigin: string): string {
  try {
    const backend = new URL(backendOrigin);
    const target = new URL(location, backendOrigin);
    if (target.origin !== backend.origin) {
      return location;
    }
    return `${target.pathname}${target.search}${target.hash}`;
  } catch {
    return location;
  }
}

function buildProxyResponseHeaders(upstreamHeaders: Headers, backendOrigin: string): Headers {
  const responseHeaders = new Headers();

  // Forward all headers from upstream, with special handling for Set-Cookie
  upstreamHeaders.forEach((value, key) => {
    if (key.toLowerCase() === "location") {
      responseHeaders.append(key, rewriteLocationHeader(value, backendOrigin));
      return;
    }
    responseHeaders.append(key, value);
  });

  // Explicitly forward all Set-Cookie headers (critical for JWT + CSRF cookies)
  // The Headers API may merge Set-Cookie; use getSetCookie if available
  const setCookies = (upstreamHeaders as any).getSetCookie?.() as string[] | undefined;
  if (setCookies && setCookies.length > 0) {
    // Clear any merged Set-Cookie and re-append individually
    responseHeaders.delete("set-cookie");
    for (const cookie of setCookies) {
      responseHeaders.append("set-cookie", cookie);
    }
  }

  return responseHeaders;
}

function proxyErrorResponse(error: unknown): Response {
  const message = error instanceof Error ? error.message : "Proxy request failed";
  return Response.json(
    {
      detail: "Unable to reach backend service",
      error: message
    },
    {
      status: 502
    }
  );
}

export async function handleApiRequest(request: NextRequest, pathSegments: string[]): Promise<Response> {
  if (isStubModeEnabled()) {
    return handleStubRequest(request, pathSegments);
  }

  const backendOrigin = getBackendOrigin();
  const targetUrl = buildTargetUrl(pathSegments, request.nextUrl.search);
  const headers = cloneHeadersForProxy(request);
  const method = request.method.toUpperCase();

  try {
    const body = MUTATING_METHODS.has(method) ? await request.arrayBuffer() : undefined;

    const upstreamResponse = await fetch(targetUrl, {
      method,
      headers,
      body,
      redirect: "follow"
    });

    const responseHeaders = buildProxyResponseHeaders(upstreamResponse.headers, backendOrigin);

    return new Response(upstreamResponse.body, {
      status: upstreamResponse.status,
      headers: responseHeaders
    });
  } catch (error: unknown) {
    return proxyErrorResponse(error);
  }
}
