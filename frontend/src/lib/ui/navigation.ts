import type { LucideIcon } from "lucide-react";
import {
  Building2,
  CircleHelp,
  ClipboardList,
  CreditCard,
  FileBarChart2,
  FileClock,
  Hotel,
  KeySquare,
  LayoutGrid,
  LifeBuoy,
  MonitorCog,
  Receipt,
  Settings,
  ShieldCheck,
  UserCog,
  Users,
  Wrench
} from "lucide-react";

export type WorkspaceVariant = "admin" | "hotel";

export interface NavItemConfig {
  label: string;
  href: string;
  icon: LucideIcon;
  requiredPermission: string;
}

export interface NavSectionConfig {
  label: string;
  items: NavItemConfig[];
}

const adminNavSections: NavSectionConfig[] = [
  {
    label: "Operations",
    items: [
      { label: "Dashboard", href: "/admin/dashboard", icon: LayoutGrid, requiredPermission: "admin:dashboard:read" },
      { label: "Hotel Registry", href: "/admin/hotels", icon: Hotel, requiredPermission: "admin:hotels:read" },
      { label: "Kiosk Fleet", href: "/admin/kiosks", icon: MonitorCog, requiredPermission: "admin:kiosks:read" }
    ]
  },
  {
    label: "Business",
    items: [
      { label: "Plans", href: "/admin/plans", icon: ClipboardList, requiredPermission: "admin:plans:read" },
      { label: "Subscriptions", href: "/admin/subscriptions", icon: CreditCard, requiredPermission: "admin:subscriptions:read" },
      { label: "Invoices", href: "/admin/invoices", icon: Receipt, requiredPermission: "admin:invoices:read" },
      { label: "Reports", href: "/admin/reports", icon: FileBarChart2, requiredPermission: "admin:reports:read" }
    ]
  },
  {
    label: "Administration",
    items: [
      { label: "User Management", href: "/admin/users", icon: Users, requiredPermission: "admin:users:read" },
      { label: "Role Management", href: "/admin/roles", icon: ShieldCheck, requiredPermission: "admin:roles:read" },
      { label: "Audit Logs", href: "/admin/audit", icon: FileClock, requiredPermission: "admin:audit:read" },
      { label: "HelpDesk", href: "/admin/helpdesk", icon: CircleHelp, requiredPermission: "admin:helpdesk:read" },

    ]
  }
];

const hotelNavSections: NavSectionConfig[] = [
  {
    label: "Operations",
    items: [
      { label: "Dashboard", href: "/hotel/dashboard", icon: LayoutGrid, requiredPermission: "hotel:dashboard:read" },
      { label: "Guest Registry", href: "/hotel/guests", icon: Users, requiredPermission: "hotel:guests:read" },
      { label: "Room Management", href: "/hotel/rooms", icon: Building2, requiredPermission: "hotel:rooms:read" },
      { label: "Incidents Record", href: "/hotel/incidents", icon: Wrench, requiredPermission: "hotel:incidents:read" }
    ]
  },
  {
    label: "Management",
    items: [
      { label: "User Management", href: "/hotel/users", icon: UserCog, requiredPermission: "hotel:users:read" },
      { label: "Role Management", href: "/hotel/roles", icon: ShieldCheck, requiredPermission: "hotel:roles:read" },
      { label: "Kiosk Settings", href: "/hotel/kiosks", icon: MonitorCog, requiredPermission: "hotel:kiosks:read" },
      { label: "Subscription & Billing", href: "/hotel/billing", icon: CreditCard, requiredPermission: "hotel:billing:read" }
    ]
  },
  {
    label: "Insights",
    items: [
      { label: "Help & Support", href: "/hotel/support", icon: LifeBuoy, requiredPermission: "hotel:support:read" },
      { label: "Audit Logs", href: "/hotel/audit", icon: FileClock, requiredPermission: "hotel:audit:read" },
      { label: "Reports", href: "/hotel/reports", icon: FileBarChart2, requiredPermission: "hotel:reports:read" },

    ]
  }
];

export const navSectionsByVariant: Record<WorkspaceVariant, NavSectionConfig[]> = {
  admin: adminNavSections,
  hotel: hotelNavSections
};
