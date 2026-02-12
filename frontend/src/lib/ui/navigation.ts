import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  Building2,
  ClipboardList,
  CreditCard,
  DoorOpen,
  FileText,
  HelpCircle,
  History,
  LayoutDashboard,
  LifeBuoy,
  MonitorSmartphone,
  Receipt,
  Settings,
  Shield,
  TrendingUp,
  Users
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

/**
 * Admin (super) nav — routes resolve under `/(super)/` group.
 * The (super) group is a parenthesized route group — it does NOT appear in the URL.
 * Actual paths: /dashboard, /hotels, /kiosks, etc.
 */
const adminNavSections: NavSectionConfig[] = [
  {
    label: "Main",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, requiredPermission: "admin:dashboard:read" },
      { label: "Hotels", href: "/hotels", icon: Building2, requiredPermission: "admin:hotels:read" },
      { label: "Kiosk Fleet", href: "/kiosks", icon: MonitorSmartphone, requiredPermission: "admin:kiosks:read" }
    ]
  },
  {
    label: "Finance",
    items: [
      { label: "Plans", href: "/plans", icon: FileText, requiredPermission: "admin:plans:read" },
      { label: "Subscriptions", href: "/subscriptions", icon: CreditCard, requiredPermission: "admin:subscriptions:read" },
      { label: "Invoices", href: "/invoices", icon: Receipt, requiredPermission: "admin:invoices:read" },
      { label: "Reports", href: "/reports", icon: BarChart3, requiredPermission: "admin:reports:read" }
    ]
  },
  {
    label: "Support",
    items: [
      { label: "Helpdesk", href: "/helpdesk", icon: LifeBuoy, requiredPermission: "admin:helpdesk:read" }
    ]
  },
  {
    label: "Settings",
    items: [
      { label: "Users Management", href: "/users", icon: Shield, requiredPermission: "admin:users:read" },
      { label: "Audit Logs", href: "/audit-logs", icon: History, requiredPermission: "admin:audit:read" },
      { label: "Platform Config", href: "/settings", icon: Settings, requiredPermission: "admin:settings:read" }
    ]
  }
];

/**
 * Hotel admin nav — routes resolve under `/(hotel)/hotel/`.
 * The (hotel) group is parenthesized — it does NOT appear in the URL.
 * Actual paths: /hotel/dashboard, /hotel/guests, /hotel/rooms, etc.
 */
const hotelNavSections: NavSectionConfig[] = [
  {
    label: "Operations",
    items: [
      { label: "Dashboard", href: "/hotel/dashboard", icon: LayoutDashboard, requiredPermission: "hotel:dashboard:read" },
      { label: "Guest Registry", href: "/hotel/guests", icon: Users, requiredPermission: "hotel:guests:read" },
      { label: "Room Management", href: "/hotel/rooms", icon: DoorOpen, requiredPermission: "hotel:rooms:read" },
      { label: "Revenue Control", href: "/hotel/revenue", icon: TrendingUp, requiredPermission: "hotel:revenue:read" },
      { label: "Incidents Record", href: "/hotel/incidents", icon: ClipboardList, requiredPermission: "hotel:incidents:read" }
    ]
  },
  {
    label: "Management",
    items: [
      { label: "Staff Registry", href: "/hotel/staff", icon: Users, requiredPermission: "hotel:users:read" },
      { label: "Kiosk Settings", href: "/hotel/kiosk-settings", icon: MonitorSmartphone, requiredPermission: "hotel:kiosks:read" },
      { label: "Plan & Billing", href: "/hotel/billing", icon: CreditCard, requiredPermission: "hotel:billing:read" }
    ]
  },
  {
    label: "Insights",
    items: [
      { label: "Help & Support", href: "/hotel/help", icon: HelpCircle, requiredPermission: "hotel:support:read" },
      { label: "Audit Logs", href: "/hotel/audit", icon: History, requiredPermission: "hotel:audit:read" },
      { label: "Reports", href: "/hotel/reports", icon: BarChart3, requiredPermission: "hotel:reports:read" }
    ]
  }
];

export const navSectionsByVariant: Record<WorkspaceVariant, NavSectionConfig[]> = {
  admin: adminNavSections,
  hotel: hotelNavSections
};
