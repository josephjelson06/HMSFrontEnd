'use client';

import React, { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import ImpersonationModal from '@/components/ui/ImpersonationModal';
import ImpersonationBanner from '@/components/ui/ImpersonationBanner';
import { AppProvider, useApp } from '@/providers/AppContext';
import { useTheme } from '@/providers/ThemeProvider';

function SuperLayoutInner({ children }: { children: React.ReactNode }) {
  const { isDarkMode } = useTheme();
  const pathname = usePathname();
  const {
    isSidebarCollapsed,
    isMobileMenuOpen,
    toggleSidebar,
    openMobileMenu,
    closeMobileMenu,
    isImpersonating,
    impersonatedHotel,
    isImpModalOpen,
    cancelImpersonation,
    confirmImpersonation,
    exitImpersonation,
    switchToHotel,
  } = useApp();

  // Close mobile menu on route change
  useEffect(() => {
    closeMobileMenu();
  }, [pathname, closeMobileMenu]);

  return (
    <div className={`
      flex h-screen w-screen overflow-hidden font-sans transition-colors duration-500
      ${isDarkMode ? 'bg-theme-dark' : 'bg-theme-light'}
      ${isImpersonating ? 'pt-12' : ''}
    `}>
      {isImpersonating && impersonatedHotel && (
        <ImpersonationBanner
          hotelName={impersonatedHotel}
          onExit={exitImpersonation}
        />
      )}

      {/* Mobile Backdrop */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden animate-in fade-in duration-300"
          onClick={closeMobileMenu}
        />
      )}

      <Sidebar
        currentRoute={pathname}
        onNavigate={() => {}}
        viewMode="super"
        onSwitchBack={() => {}}
        onSwitchToHotel={switchToHotel}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={toggleSidebar}
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={closeMobileMenu}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <Header
          viewMode="super"
          onOpenMobileMenu={openMobileMenu}
          isSidebarCollapsed={isSidebarCollapsed}
          onToggleSidebar={toggleSidebar}
        />

        <main className="flex-1 overflow-y-auto scroll-smooth p-2 md:p-4 custom-scrollbar">
          <div className="pt-20 md:pt-28 pb-10 max-w-[1600px] mx-auto">
            {children}
          </div>
        </main>
      </div>

      <ImpersonationModal
        isOpen={isImpModalOpen}
        onClose={cancelImpersonation}
        onConfirm={confirmImpersonation}
        hotelName={impersonatedHotel || ''}
      />
    </div>
  );
}

export default function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppProvider viewMode="super">
      <SuperLayoutInner>{children}</SuperLayoutInner>
    </AppProvider>
  );
}
