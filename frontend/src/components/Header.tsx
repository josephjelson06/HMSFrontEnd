'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Search, Bell, Moon, Sun, ChevronDown, User, LogOut, Settings, Menu, PanelLeftClose, PanelLeft } from 'lucide-react';
import { useTheme } from '@/providers/ThemeProvider';
import { useAuthContext } from '@/providers/AuthProvider';
import GlassDropdown from '@/components/ui/GlassDropdown';

interface HeaderProps {
  viewMode?: 'super' | 'hotel';
  onNavigate?: (route: string) => void;
  onOpenMobileMenu?: () => void;
  isSidebarCollapsed?: boolean;
  onToggleSidebar?: () => void;
}

const Header: React.FC<HeaderProps> = ({
  viewMode = 'super',
  onNavigate,
  onOpenMobileMenu,
  isSidebarCollapsed,
  onToggleSidebar
}) => {
  const { isDarkMode, toggleTheme } = useTheme();
  const { logout } = useAuthContext();
  const router = useRouter();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const mainContent = document.querySelector('main');
    if (!mainContent) return;

    const handleScroll = () => {
      if (mainContent.scrollTop > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    mainContent.addEventListener('scroll', handleScroll);
    return () => mainContent.removeEventListener('scroll', handleScroll);
  }, []);

  const navigateTo = (route: string) => {
    if (viewMode === 'hotel') {
      if (route === 'hotel-profile') router.push('/hotel/profile');
      else if (route === 'hotel-settings') router.push('/hotel/settings');
      else router.push(`/hotel/${route}`);
    } else {
      if (route === 'profile') router.push('/profile');
      else if (route === 'platform-settings') router.push('/settings');
      else router.push(`/${route}`);
    }
  };

  return (
    <header className={`
      absolute top-0 left-0 right-0 z-30 flex items-center justify-between px-4 md:px-8 py-4 md:py-6
      bg-transparent transition-all duration-500 ease-in-out
      ${isScrolled
        ? 'opacity-0 -translate-y-8 scale-95 pointer-events-none backdrop-blur-0'
        : 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
      }
      hover:opacity-100 hover:translate-y-0 hover:scale-100 hover:pointer-events-auto
    `}>

      {/* Left: Mobile Menu & Desktop Toggle */}
      <div className="flex items-center gap-4">
        <button
          onClick={onOpenMobileMenu}
          className="lg:hidden p-3 rounded-xl text-gray-500 dark:text-gray-300 bg-white/80 dark:bg-black/40 border border-white/60 dark:border-white/5 shadow-sm backdrop-blur-md"
        >
          <Menu size={22} />
        </button>

        {/* Desktop Mini Brand / Toggle - Shows when sidebar is collapsed */}
        {isSidebarCollapsed && (
          <button
            onClick={onToggleSidebar}
            className="hidden lg:flex p-2.5 rounded-xl text-orange-500 bg-orange-500/10 border border-orange-500/20 hover:scale-105 transition-all animate-in zoom-in duration-300"
          >
            <PanelLeft size={20} />
          </button>
        )}

        {/* Search Bar - hidden on small mobile */}
        <div className="relative w-64 xl:w-96 hidden md:block group">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400 group-focus-within:text-blue-500 dark:group-focus-within:text-orange-500 transition-colors" />
          </div>
          <input
            type="text"
            className="block w-full pl-11 pr-4 py-2.5 border border-white/60 rounded-2xl leading-5 bg-white/60 dark:bg-black/40 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10 dark:focus:ring-orange-500/10 sm:text-sm transition-all shadow-sm backdrop-blur-md"
            placeholder="Search command..."
          />
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-2 md:gap-5">

        {/* Context Badge for Hotel View - Hidden on very small screens */}
        {viewMode === 'hotel' && (
          <div className="hidden sm:flex flex-col items-end mr-2 md:mr-4">
            <span className="text-[9px] font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400 leading-none mb-1">Sapphire Unit</span>
            <span className="text-[11px] font-bold text-gray-800 dark:text-white uppercase tracking-tighter">Terminal Active</span>
          </div>
        )}

        <div className="flex items-center gap-1.5 md:gap-3">
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2.5 md:p-3 rounded-xl text-gray-500 dark:text-gray-300 bg-white/80 dark:bg-black/40 border border-white/60 dark:border-white/5 hover:shadow-md transition-all duration-300 backdrop-blur-md"
          >
            {isDarkMode ? <Sun size={18} className="md:w-5 md:h-5" /> : <Moon size={18} className="md:w-5 md:h-5" />}
          </button>

          {/* Notifications */}
          <button className="relative p-2.5 md:p-3 rounded-xl text-gray-500 dark:text-gray-300 bg-white/80 dark:bg-black/40 border border-white/60 dark:border-white/5 hover:shadow-md transition-all duration-300 backdrop-blur-md">
            <Bell size={18} className="md:w-5 md:h-5" />
            <span className="absolute top-2.5 right-2.5 md:right-3 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-white dark:ring-black" />
          </button>
        </div>

        {/* User Profile - Compact Initial Display */}
        <GlassDropdown
          trigger={
            <div className="flex items-center gap-2 md:gap-3 pl-1 md:pl-2 cursor-pointer group">
                <div className={`w-8 h-8 md:w-10 md:h-10 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden border-2 shadow-sm transition-all group-hover:scale-105 ${viewMode === 'hotel' ? 'border-orange-500' : 'border-white dark:border-gray-600'}`}>
                     {/* eslint-disable-next-line @next/next/no-img-element */}
                     <img src={viewMode === 'hotel' ? "https://ui-avatars.com/api/?name=Riya+Mehta&background=f97316&color=fff" : "https://ui-avatars.com/api/?name=Vikram+Patel&background=0D8ABC&color=fff"} alt="Profile" />
                </div>
                <div className="hidden lg:block">
                  <p className="text-xs font-black dark:text-white leading-tight uppercase tracking-tighter">
                    {viewMode === 'hotel' ? 'RM' : 'VP'}
                  </p>
                </div>
                <ChevronDown size={14} className="text-gray-400 hidden sm:block" />
            </div>
          }
          items={[
            { icon: User, label: 'My Profile', onClick: () => navigateTo(viewMode === 'hotel' ? 'hotel-profile' : 'profile') },
            { icon: Settings, label: 'Settings', onClick: () => navigateTo(viewMode === 'hotel' ? 'hotel-settings' : 'platform-settings'), hasSeparatorAfter: true },
            { icon: LogOut, label: 'Log Out', variant: 'danger' as const, onClick: () => void logout() },
          ]}
        />

      </div>
    </header>
  );
};

export default Header;
