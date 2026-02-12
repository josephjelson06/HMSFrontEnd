import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

const LOGIN_ROUTE = '/login';

const SUPER_ROUTE_PREFIXES = [
  '/dashboard',
  '/hotels',
  '/kiosks',
  '/plans',
  '/subscriptions',
  '/invoices',
  '/reports',
  '/helpdesk',
  '/users',
  '/audit-logs',
  '/settings',
  '/profile'
];

function hasAuthCookie(request: NextRequest): boolean {
  return request.cookies.getAll().some((cookie) => {
    const name = cookie.name.toLowerCase();
    if (name === 'csrf_token') return false;
    return (
      name.includes('access') ||
      name.includes('refresh') ||
      name.includes('session') ||
      name.includes('auth')
    );
  });
}

function isProtectedPath(pathname: string): boolean {
  if (pathname === '/hotel' || pathname.startsWith('/hotel/')) {
    return true;
  }

  return SUPER_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const authenticated = hasAuthCookie(request);

  if (pathname === LOGIN_ROUTE) {
    return NextResponse.next();
  }

  if (isProtectedPath(pathname) && !authenticated) {
    const loginUrl = new URL(LOGIN_ROUTE, request.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)']
};
