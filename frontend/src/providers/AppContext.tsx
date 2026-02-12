'use client';

import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthContext } from '@/providers/AuthProvider';

interface AppContextType {
  // View mode
  viewMode: 'super' | 'hotel';

  // Layout
  isSidebarCollapsed: boolean;
  isMobileMenuOpen: boolean;
  toggleSidebar: () => void;
  openMobileMenu: () => void;
  closeMobileMenu: () => void;

  // Impersonation
  isImpersonating: boolean;
  impersonatedHotel: string | null;
  isImpModalOpen: boolean;
  startImpersonation: (tenantId: string, hotelName: string) => void;
  confirmImpersonation: () => void;
  cancelImpersonation: () => void;
  exitImpersonation: () => void;

  // Navigation helpers
  switchToHotel: () => void;
  switchToSuper: () => void;
}

type PendingImpersonation = {
  tenantId: string;
  hotelName: string;
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({
  children,
  viewMode
}: {
  children: React.ReactNode;
  viewMode: 'super' | 'hotel';
}) {
  const router = useRouter();
  const { impersonation, startImpersonation: startAuthImpersonation, stopImpersonation } = useAuthContext();

  // Layout state
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Impersonation modal state
  const [pendingImpersonation, setPendingImpersonation] = useState<PendingImpersonation | null>(null);
  const [isImpModalOpen, setIsImpModalOpen] = useState(false);

  const isImpersonating = Boolean(impersonation?.active);
  const impersonatedHotel =
    impersonation?.tenant_name ?? pendingImpersonation?.hotelName ?? null;

  const toggleSidebar = useCallback(() => setIsSidebarCollapsed((prev) => !prev), []);
  const openMobileMenu = useCallback(() => setIsMobileMenuOpen(true), []);
  const closeMobileMenu = useCallback(() => setIsMobileMenuOpen(false), []);

  const switchToHotel = useCallback(() => {
    router.push('/hotel/dashboard');
  }, [router]);

  const switchToSuper = useCallback(() => {
    const navigate = () => router.push('/dashboard');
    if (!isImpersonating) {
      navigate();
      return;
    }

    void (async () => {
      try {
        await stopImpersonation();
      } finally {
        navigate();
      }
    })();
  }, [isImpersonating, router, stopImpersonation]);

  const startImpersonation = useCallback((tenantId: string, hotelName: string) => {
    setPendingImpersonation({ tenantId, hotelName });
    setIsImpModalOpen(true);
  }, []);

  const confirmImpersonation = useCallback(() => {
    if (!pendingImpersonation?.tenantId) {
      setIsImpModalOpen(false);
      return;
    }

    void (async () => {
      try {
        await startAuthImpersonation(pendingImpersonation.tenantId);
        setIsImpModalOpen(false);
        router.push('/hotel/dashboard');
      } catch {
        // Keep modal open on failure to let user retry/cancel.
      }
    })();
  }, [pendingImpersonation, router, startAuthImpersonation]);

  const cancelImpersonation = useCallback(() => {
    setIsImpModalOpen(false);
    setPendingImpersonation(null);
  }, []);

  const exitImpersonation = useCallback(() => {
    void (async () => {
      try {
        await stopImpersonation();
      } finally {
        setPendingImpersonation(null);
        setIsImpModalOpen(false);
        router.push('/dashboard');
      }
    })();
  }, [router, stopImpersonation]);

  const value = useMemo<AppContextType>(
    () => ({
      viewMode,
      isSidebarCollapsed,
      isMobileMenuOpen,
      toggleSidebar,
      openMobileMenu,
      closeMobileMenu,
      isImpersonating,
      impersonatedHotel,
      isImpModalOpen,
      startImpersonation,
      confirmImpersonation,
      cancelImpersonation,
      exitImpersonation,
      switchToHotel,
      switchToSuper
    }),
    [
      viewMode,
      isSidebarCollapsed,
      isMobileMenuOpen,
      toggleSidebar,
      openMobileMenu,
      closeMobileMenu,
      isImpersonating,
      impersonatedHotel,
      isImpModalOpen,
      startImpersonation,
      confirmImpersonation,
      cancelImpersonation,
      exitImpersonation,
      switchToHotel,
      switchToSuper
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}

