'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { authApi } from '@/lib/api/auth';
import { ApiClientError, setAuthFailureHandler } from '@/lib/api/client';
import type { AuthResponse } from '@/lib/types/api';
import type { ImpersonationContext, TenantContext, UserContext } from '@/lib/types/auth';

const LOGIN_ROUTE = '/login';
const SUPER_DASHBOARD_ROUTE = '/dashboard';
const HOTEL_DASHBOARD_ROUTE = '/hotel/dashboard';

export interface AuthState {
  user: UserContext | null;
  permissions: string[];
  tenant: TenantContext | null;
  impersonation: ImpersonationContext | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
  startImpersonation: (tenantId: string, reason?: string) => Promise<void>;
  stopImpersonation: () => Promise<void>;
}

const AuthContext = createContext<AuthState | undefined>(undefined);

function resolvePostLoginRoute(userType: string): string {
  if (userType === 'hotel') {
    return HOTEL_DASHBOARD_ROUTE;
  }
  return SUPER_DASHBOARD_ROUTE;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  const [user, setUser] = useState<UserContext | null>(null);
  const [permissions, setPermissions] = useState<string[]>([]);
  const [tenant, setTenant] = useState<TenantContext | null>(null);
  const [impersonation, setImpersonation] = useState<ImpersonationContext | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const applyAuthResponse = useCallback((payload: AuthResponse) => {
    setUser(payload.user ?? null);
    setPermissions(payload.permissions ?? []);
    setTenant(payload.tenant ?? null);
    setImpersonation(payload.impersonation ?? null);
  }, []);

  const clearAuthState = useCallback(() => {
    setUser(null);
    setPermissions([]);
    setTenant(null);
    setImpersonation(null);
  }, []);

  const refresh = useCallback(async () => {
    const response = await authApi.refresh();
    applyAuthResponse(response);
  }, [applyAuthResponse]);

  useEffect(() => {
    let mounted = true;

    const hydrate = async () => {
      setIsLoading(true);
      try {
        const response = await authApi.me();
        if (!mounted) return;
        applyAuthResponse(response);
      } catch (error: unknown) {
        if (!mounted) return;
        if (error instanceof ApiClientError && error.status === 401) {
          clearAuthState();
        } else {
          clearAuthState();
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    void hydrate();
    return () => {
      mounted = false;
    };
  }, [applyAuthResponse, clearAuthState]);

  useEffect(() => {
    setAuthFailureHandler(() => {
      clearAuthState();
      if (pathname !== LOGIN_ROUTE) {
        router.replace(LOGIN_ROUTE);
      }
    });

    return () => {
      setAuthFailureHandler(null);
    };
  }, [clearAuthState, pathname, router]);

  const login = useCallback(
    async (email: string, password: string) => {
      setIsLoading(true);
      try {
        const response = await authApi.login(email, password);
        applyAuthResponse(response);
        router.replace(resolvePostLoginRoute(response.user?.user_type ?? 'platform'));
      } finally {
        setIsLoading(false);
      }
    },
    [applyAuthResponse, router]
  );

  const logout = useCallback(async () => {
    setIsLoading(true);
    try {
      await authApi.logout();
    } catch {
      // Ignore network/logout failures and force-clear local auth state.
    } finally {
      clearAuthState();
      setIsLoading(false);
      router.replace(LOGIN_ROUTE);
    }
  }, [clearAuthState, router]);

  const startImpersonation = useCallback(
    async (tenantId: string, reason?: string) => {
      const response = await authApi.startImpersonation({
        tenant_id: tenantId,
        reason
      });
      applyAuthResponse(response);
    },
    [applyAuthResponse]
  );

  const stopImpersonation = useCallback(async () => {
    const response = await authApi.stopImpersonation();
    applyAuthResponse(response);
  }, [applyAuthResponse]);

  const value = useMemo<AuthState>(
    () => ({
      user,
      permissions,
      tenant,
      impersonation,
      isLoading,
      isAuthenticated: Boolean(user),
      login,
      logout,
      refresh,
      startImpersonation,
      stopImpersonation
    }),
    [
      impersonation,
      isLoading,
      login,
      logout,
      permissions,
      refresh,
      startImpersonation,
      stopImpersonation,
      tenant,
      user
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext(): AuthState {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuthContext must be used within an AuthProvider');
  }
  return context;
}

