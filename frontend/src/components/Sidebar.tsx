'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Building2,
  MonitorSmartphone,
  FileText,
  CreditCard,
  Receipt,
  BarChart3,
  Users,
  Shield,
  LogOut,
  Zap,
  ChevronLeft,
  Settings,
  ClipboardList,
  DoorOpen,
  History,
  HelpCircle,
  ArrowRightLeft,
  LifeBuoy,
  TrendingUp,
  Settings2,
  ChevronRight,
  PanelLeftClose,
  PanelLeft,
  X,
  LayoutList,
  ShieldCheck
} from 'lucide-react';
import { useAuthContext } from '@/providers/AuthProvider';

interface SidebarProps {
  currentRoute?: string;
  onNavigate?: (route: string) => void;
  viewMode?: 'super' | 'hotel';
  onSwitchBack?: () => void;
  onSwitchToHotel?: () => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

const SidebarItem = ({
  icon: Icon,
  label,
  href,
  active = false,
  collapsed = false
}: {
  icon: any,
  label: string,
  href: string,
  active?: boolean,
  collapsed?: boolean
}) => {
  return (
    <Link
      href={href}
      title={collapsed ? label : undefined}
      className={`
      flex items-center gap-3 px-4 py-3.5 rounded-[1.25rem] cursor-pointer transition-all duration-300 group relative no-underline
      ${active
        ? 'bg-white text-blue-600 shadow-[0_10px_20px_-5px_rgba(0,0,0,0.1)] dark:bg-white/10 dark:text-white dark:shadow-none'
        : 'text-gray-500 dark:text-gray-400 hover:bg-white/50 dark:hover:bg-white/5'
      }
      ${collapsed ? 'justify-center px-0 mx-2' : ''}
    `}>
      <Icon size={collapsed ? 22 : 20} className={`
        ${active ? 'text-blue-600 dark:text-orange-500' : 'group-hover:scale-110 transition-transform text-gray-500 dark:text-gray-400'}
        ${collapsed ? 'shrink-0' : ''}
      `} />
      {!collapsed && (
        <span className={`text-[14px] font-bold whitespace-nowrap transition-all duration-300 ${active ? 'text-blue-600 dark:text-white' : ''}`}>
          {label}
        </span>
      )}
      {collapsed && active && (
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-blue-600 dark:bg-orange-500 rounded-r-full"></div>
      )}
    </Link>
  );
}

const SidebarSection = ({ title, children, collapsed = false }: { title: string, children?: React.ReactNode, collapsed?: boolean }) => (
  <div className={`mb-6 ${collapsed ? 'px-2' : ''}`}>
    {!collapsed ? (
      <h3 className="px-5 text-[11px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] mb-4 opacity-70">
        {title}
      </h3>
    ) : (
      <div className="h-px bg-black/5 dark:bg-white/5 mx-2 mb-4"></div>
    )}
    <div className="space-y-1">
      {children}
    </div>
  </div>
);

const Sidebar: React.FC<SidebarProps> = ({
  viewMode = 'super',
  onSwitchBack,
  onSwitchToHotel,
  isCollapsed = false,
  onToggleCollapse,
  isMobileOpen = false,
  onCloseMobile
}) => {
  const { logout } = useAuthContext();
  const pathname = usePathname();
  const isHotelMode = viewMode === 'hotel';

  const isActive = (href: string) => {
    if (href === '/dashboard' && pathname === '/') return true;
    return pathname === href || pathname.startsWith(href + '/');
  };

  return (
    <>
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-50 flex flex-col h-full sidebar-glass border-r border-black/5 dark:border-white/10 transition-all duration-500 ease-in-out
        ${isCollapsed ? 'w-20' : 'w-72'}
        ${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        lg:rounded-[2.5rem] lg:m-4 lg:h-[calc(100vh-2rem)]
      `}>
        <div className="p-4 md:p-6 h-full flex flex-col overflow-y-auto custom-scrollbar overflow-x-hidden">

          {/* Brand Section */}
          <div className={`flex items-center gap-3 mb-10 mt-2 transition-all duration-300 ${isCollapsed ? 'justify-center px-0' : 'px-2'}`}>
            <div className={`rounded-[1rem] bg-blue-600 dark:bg-orange-500 flex items-center justify-center text-white shadow-xl shadow-blue-600/20 dark:shadow-orange-500/20 transition-all ${isCollapsed ? 'w-10 h-10' : 'w-11 h-11'}`}>
              <Zap size={24} fill="currentColor" />
            </div>
            {!isCollapsed && (
              <span className="text-[22px] font-black text-[#1e293b] dark:text-white tracking-tight whitespace-nowrap animate-in fade-in slide-in-from-left-2 duration-300">
                {isHotelMode ? 'HMS Hotel' : 'ATC Admin'}
              </span>
            )}
          </div>

          {/* Navigation */}
          <div className="flex-1">
            {isHotelMode ? (
              // HOTEL ADMIN NAVIGATION
              <>
                <SidebarSection title="Operations" collapsed={isCollapsed}>
                  <SidebarItem icon={LayoutDashboard} label="Dashboard" href="/hotel/dashboard" active={isActive('/hotel/dashboard')} collapsed={isCollapsed} />
                  <SidebarItem icon={Users} label="Guest Registry" href="/hotel/guests" active={isActive('/hotel/guests')} collapsed={isCollapsed} />
                  <SidebarItem icon={DoorOpen} label="Room Management" href="/hotel/rooms" active={isActive('/hotel/rooms')} collapsed={isCollapsed} />
                  <SidebarItem icon={TrendingUp} label="Revenue Control" href="/hotel/revenue" active={isActive('/hotel/revenue')} collapsed={isCollapsed} />
                  <SidebarItem icon={ClipboardList} label="Incidents Record" href="/hotel/incidents" active={isActive('/hotel/incidents')} collapsed={isCollapsed} />
                </SidebarSection>

                <SidebarSection title="Management" collapsed={isCollapsed}>
                  <SidebarItem icon={Users} label="Staff Registry" href="/hotel/staff" active={isActive('/hotel/staff')} collapsed={isCollapsed} />
                  <SidebarItem icon={MonitorSmartphone} label="Kiosk Settings" href="/hotel/kiosk-settings" active={isActive('/hotel/kiosk-settings')} collapsed={isCollapsed} />
                  <SidebarItem icon={CreditCard} label="Plan & Billing" href="/hotel/billing" active={isActive('/hotel/billing')} collapsed={isCollapsed} />
                </SidebarSection>

                <SidebarSection title="Insights" collapsed={isCollapsed}>
                  <SidebarItem icon={HelpCircle} label="Help & Support" href="/hotel/help" active={isActive('/hotel/help')} collapsed={isCollapsed} />
                  <SidebarItem icon={History} label="Audit Logs" href="/hotel/audit" active={isActive('/hotel/audit')} collapsed={isCollapsed} />
                  <SidebarItem icon={BarChart3} label="Reports" href="/hotel/reports" active={isActive('/hotel/reports')} collapsed={isCollapsed} />
                </SidebarSection>
              </>
            ) : (
              // SUPER ADMIN NAVIGATION
              <>
                <SidebarSection title="Main" collapsed={isCollapsed}>
                  <SidebarItem icon={LayoutDashboard} label="Dashboard" href="/dashboard" active={isActive('/dashboard')} collapsed={isCollapsed} />
                  <SidebarItem icon={Building2} label="Hotels" href="/hotels" active={isActive('/hotels')} collapsed={isCollapsed} />
                  <SidebarItem icon={MonitorSmartphone} label="Kiosk Fleet" href="/kiosks" active={isActive('/kiosks')} collapsed={isCollapsed} />
                </SidebarSection>

                <SidebarSection title="Finance" collapsed={isCollapsed}>
                  <SidebarItem icon={FileText} label="Plans" href="/plans" active={isActive('/plans')} collapsed={isCollapsed} />
                  <SidebarItem icon={CreditCard} label="Subscriptions" href="/subscriptions" active={isActive('/subscriptions')} collapsed={isCollapsed} />
                  <SidebarItem icon={Receipt} label="Invoices" href="/invoices" active={isActive('/invoices')} collapsed={isCollapsed} />
                  <SidebarItem icon={BarChart3} label="Reports" href="/reports" active={isActive('/reports')} collapsed={isCollapsed} />
                </SidebarSection>

                <SidebarSection title="Support" collapsed={isCollapsed}>
                  <SidebarItem icon={LifeBuoy} label="Helpdesk" href="/helpdesk" active={isActive('/helpdesk')} collapsed={isCollapsed} />
                </SidebarSection>

                <SidebarSection title="Settings" collapsed={isCollapsed}>
                  <SidebarItem icon={Shield} label="Users Management" href="/users" active={isActive('/users')} collapsed={isCollapsed} />
                  <SidebarItem icon={History} label="Audit Logs" href="/audit-logs" active={isActive('/audit-logs')} collapsed={isCollapsed} />
                  <SidebarItem icon={Settings} label="Platform Config" href="/settings" active={isActive('/settings')} collapsed={isCollapsed} />
                </SidebarSection>
              </>
            )}
          </div>

          <div className={`mt-4 pt-6 border-t border-black/5 dark:border-white/10 space-y-2 ${isCollapsed ? 'px-0' : ''}`}>
              {!isHotelMode ? (
                <button
                  onClick={onSwitchToHotel}
                  className={`w-full flex items-center gap-3 px-4 py-3 bg-orange-500/10 dark:bg-orange-500 text-orange-600 dark:text-white rounded-xl transition-all shadow-lg shadow-orange-500/10 hover:scale-[1.02] active:scale-95 group ${isCollapsed ? 'justify-center px-0 mx-2 w-auto' : ''}`}
                >
                    <ArrowRightLeft size={18} className="group-hover:rotate-180 transition-transform duration-500" />
                    {!isCollapsed && <span className="text-[13px] font-black uppercase tracking-widest">Hotel Panel</span>}
                </button>
              ) : (
                <button
                  onClick={onSwitchBack}
                  className={`w-full flex items-center gap-3 px-4 py-3 bg-blue-500/10 dark:bg-blue-600 text-blue-600 dark:text-white rounded-xl transition-all shadow-lg shadow-blue-500/10 hover:scale-[1.02] active:scale-95 group ${isCollapsed ? 'justify-center px-0 mx-2 w-auto' : ''}`}
                >
                    <ShieldCheck size={18} className="group-hover:scale-110 transition-transform duration-300" />
                    {!isCollapsed && <span className="text-[13px] font-black uppercase tracking-widest">Admin View</span>}
                </button>
              )}

              <div
                onClick={() => void logout()}
                className={`cursor-pointer flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-xl transition-colors ${isCollapsed ? 'justify-center px-0 mx-2' : ''}`}
              >
                  <LogOut size={20} />
                  {!isCollapsed && <span className="text-[14px] font-black">Log Out</span>}
              </div>
          </div>
        </div>

        {/* Desktop Collapse Toggle (Bottom) */}
        <div className="hidden lg:flex p-4 border-t border-black/5 dark:border-white/10 items-center justify-center">
            <button
                onClick={onToggleCollapse}
                className="p-2.5 rounded-xl bg-black/5 dark:bg-white/5 text-gray-400 hover:text-[#1e293b] dark:hover:text-white hover:bg-black/10 transition-all duration-300"
            >
                {isCollapsed ? <PanelLeft size={20} /> : <PanelLeftClose size={20} />}
            </button>
        </div>
      </aside>

      {/* Mobile Close Button */}
      {isMobileOpen && (
        <button
          onClick={onCloseMobile}
          className="fixed top-4 right-4 z-[60] lg:hidden p-3 rounded-2xl bg-white dark:bg-zinc-900 shadow-2xl text-gray-500 dark:text-gray-300"
        >
          <X size={24} />
        </button>
      )}
    </>
  );
};

export default Sidebar;
