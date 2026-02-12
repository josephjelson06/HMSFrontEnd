import type { ReportDetail, ReportExport, ReportMetric } from "@/lib/types/reports";

const nowIso = () => new Date().toISOString();

const asDate = (value: string) => new Date(value).toISOString();

const reportSummaryMetrics: ReportMetric[] = [
  { label: "MRR", value: "INR 531000" },
  { label: "Active Hotels", value: 47 },
  { label: "Open Critical Alerts", value: 3 }
];

const reportRows = [
  {
    hotel_name: "Royal Orchid Bangalore",
    plan: "Enterprise",
    revenue_cents: 1500000,
    invoices_pending: 0
  },
  {
    hotel_name: "Lemon Tree Premier",
    plan: "Professional",
    revenue_cents: 850000,
    invoices_pending: 1
  },
  {
    hotel_name: "Taj Palace",
    plan: "Enterprise",
    revenue_cents: 2500000,
    invoices_pending: 1
  }
];

const reportDetailsByCode: Record<string, ReportDetail> = {
  revenue: {
    code: "revenue",
    title: "Revenue Report",
    description: "Revenue by tenant and plan",
    filters: {
      date_from: null,
      date_to: null,
      status: null,
      sort_by: null,
      sort_order: null
    },
    summary: reportSummaryMetrics,
    columns: [
      { key: "hotel_name", label: "Hotel Name" },
      { key: "plan", label: "Plan" },
      { key: "revenue_cents", label: "Revenue (Cents)" },
      { key: "invoices_pending", label: "Pending Invoices" }
    ],
    rows: reportRows
  },
  growth: {
    code: "growth",
    title: "Tenant Growth Report",
    description: "Monthly acquisition and churn",
    filters: {
      date_from: null,
      date_to: null,
      status: null,
      sort_by: null,
      sort_order: null
    },
    summary: [
      { label: "New Hotels", value: 12 },
      { label: "Churned Hotels", value: 2 },
      { label: "Net Growth", value: 10 }
    ],
    columns: [
      { key: "month", label: "Month" },
      { key: "signups", label: "Signups" },
      { key: "churn", label: "Churn" },
      { key: "net", label: "Net" }
    ],
    rows: [
      { month: "Sep", signups: 4, churn: 1, net: 3 },
      { month: "Oct", signups: 7, churn: 0, net: 7 },
      { month: "Nov", signups: 5, churn: 2, net: 3 },
      { month: "Dec", signups: 8, churn: 1, net: 7 },
      { month: "Jan", signups: 10, churn: 3, net: 7 },
      { month: "Feb", signups: 3, churn: 1, net: 2 }
    ]
  }
};

const reportCards = [
  {
    code: "revenue",
    title: "Revenue Report",
    description: "Total revenue and plan mix",
    metrics: reportSummaryMetrics
  },
  {
    code: "growth",
    title: "Tenant Growth Report",
    description: "Signups and churn trend",
    metrics: [
      { label: "Signups", value: 37 },
      { label: "Churn", value: 8 },
      { label: "Net", value: 29 }
    ]
  },
  {
    code: "health",
    title: "Kiosk Health Report",
    description: "Online/offline device status",
    metrics: [
      { label: "Online", value: 62 },
      { label: "Offline", value: 3 },
      { label: "Critical", value: 1 }
    ]
  },
  {
    code: "ar",
    title: "Outstanding Receivables",
    description: "Aging bucket summary",
    metrics: [
      { label: "Current", value: "INR 45000" },
      { label: "1-15 Days", value: "INR 28500" },
      { label: "60+ Days", value: "INR 16000" }
    ]
  },
  {
    code: "churn",
    title: "Subscription Churn",
    description: "Reason-coded churn report",
    metrics: [
      { label: "Churn Rate", value: "2.4%" },
      { label: "Revenue Lost", value: "INR 60000" },
      { label: "Accounts", value: 3 }
    ]
  }
];

const reportExports: ReportExport[] = [
  {
    id: "exp-0001",
    report_code: "revenue",
    export_format: "csv",
    status: "completed",
    file_name: "revenue-report.csv",
    download_path: "/downloads/revenue-report.csv",
    created_at: asDate("2026-02-11T09:30:00Z"),
    completed_at: asDate("2026-02-11T09:31:00Z")
  }
];

const billingSummary = {
  subscription: {
    id: "sub-001",
    tenant_id: "hotel-001",
    tenant_name: "Royal Orchid Bangalore",
    plan_id: "plan-enterprise",
    plan_name: "Enterprise",
    plan_code: "enterprise",
    status: "active",
    start_date: "2025-06-01",
    current_period_start: "2026-02-01",
    current_period_end: "2026-02-28",
    created_at: asDate("2025-06-01T00:00:00Z"),
    updated_at: nowIso()
  },
  plan: {
    id: "plan-enterprise",
    name: "Enterprise",
    code: "enterprise",
    description: "Unlimited scale",
    price_cents: 1500000,
    currency: "INR",
    billing_interval: "monthly",
    is_active: true,
    created_at: asDate("2024-01-01T00:00:00Z"),
    updated_at: nowIso()
  },
  invoices: [
    {
      id: "inv-hotel-001",
      tenant_id: "hotel-001",
      tenant_name: "Royal Orchid Bangalore",
      subscription_id: "sub-001",
      invoice_number: "INV-ATC-2026-01-004",
      status: "paid",
      amount_cents: 1770000,
      currency: "INR",
      issued_at: asDate("2026-01-01T00:00:00Z"),
      due_at: asDate("2026-01-10T00:00:00Z"),
      paid_at: asDate("2026-01-10T00:00:00Z"),
      plan_name: "Enterprise",
      plan_code: "enterprise",
      created_at: asDate("2026-01-01T00:00:00Z"),
      updated_at: nowIso()
    },
    {
      id: "inv-hotel-002",
      tenant_id: "hotel-001",
      tenant_name: "Royal Orchid Bangalore",
      subscription_id: "sub-001",
      invoice_number: "INV-ATC-2025-12-003",
      status: "paid",
      amount_cents: 1770000,
      currency: "INR",
      issued_at: asDate("2025-12-01T00:00:00Z"),
      due_at: asDate("2025-12-12T00:00:00Z"),
      paid_at: asDate("2025-12-12T00:00:00Z"),
      plan_name: "Enterprise",
      plan_code: "enterprise",
      created_at: asDate("2025-12-01T00:00:00Z"),
      updated_at: nowIso()
    }
  ]
};

const dashboardAlerts = [
  {
    id: "alert-001",
    type: "critical",
    message: "Kiosk ATC-K-0402 at Hotel Sapphire has no heartbeat.",
    time: "2h 14m ago"
  },
  {
    id: "alert-002",
    type: "warning",
    message: "Hotel Grandeur subscription payment failed.",
    time: "07:42 AM"
  },
  {
    id: "alert-003",
    type: "warning",
    message: "Hotel Bliss account suspended due to overdue invoices.",
    time: "Yesterday"
  }
];

const onboardingTrend = [
  { month: "Sep", count: 4 },
  { month: "Oct", count: 7 },
  { month: "Nov", count: 5 },
  { month: "Dec", count: 8 },
  { month: "Jan", count: 10 },
  { month: "Feb", count: 3 }
];

export const stubStore = {
  auth: {
    user: {
      id: "usr-super-001",
      email: "vikram@atc.com",
      first_name: "Vikram",
      last_name: "Patel",
      user_type: "platform",
      roles: ["super_admin"],
      tenant_id: null
    },
    permissions: ["*"],
    tenant: null as { id: string; name: string; slug: string } | null,
    impersonation: null as {
      active: boolean;
      tenant_id: string;
      tenant_name: string;
      session_id: string;
      started_at: string;
      admin_user_id: string;
      target_user_id: string;
    } | null
  },
  adminDashboard: {
    total_hotels: 47,
    active_hotels: 42,
    active_subscriptions: 45,
    open_helpdesk_tickets: 7,
    monthly_revenue_cents: 53100000,
    outstanding_balance_cents: 12350000,
    new_hotels_last_30_days: 3,
    recent_hotels: [
      { id: "hotel-004", name: "Marriott Suites", status: "active", created_at: asDate("2026-02-01T10:00:00Z") },
      { id: "hotel-005", name: "Novotel Pune", status: "onboarding", created_at: asDate("2026-02-04T10:00:00Z") }
    ],
    onboarding_trend: onboardingTrend,
    critical_alerts: dashboardAlerts
  },
  adminHotels: [
    {
      id: "hotel-001",
      name: "Royal Orchid Bangalore",
      slug: "royal-orchid-bangalore",
      status: "active",
      subscription_tier: "enterprise",
      owner_name: "Rajesh Malhotra",
      email: "rajesh.m@royalorchid.com",
      mobile: "+919886032101",
      plan_name: "Enterprise",
      kiosks_count: 4,
      mrr_cents: 1500000,
      address: "Domlur, Bangalore",
      gstin: "29AABCU9603R1ZM",
      created_at: asDate("2024-06-01T10:00:00Z"),
      updated_at: nowIso()
    },
    {
      id: "hotel-002",
      name: "Lemon Tree Premier",
      slug: "lemon-tree-premier",
      status: "past_due",
      subscription_tier: "professional",
      owner_name: "Sanjay Gupta",
      email: "sanjay.g@lemontree.com",
      mobile: "+919123456789",
      plan_name: "Professional",
      kiosks_count: 2,
      mrr_cents: 850000,
      address: "Andheri, Mumbai",
      gstin: "27AABCU1234A1Z5",
      created_at: asDate("2024-01-15T10:00:00Z"),
      updated_at: nowIso()
    },
    {
      id: "hotel-003",
      name: "Taj Palace",
      slug: "taj-palace",
      status: "active",
      subscription_tier: "enterprise",
      owner_name: "Vikram Mehta",
      email: "vikram.m@taj.com",
      mobile: "+919900112233",
      plan_name: "Enterprise",
      kiosks_count: 3,
      mrr_cents: 2500000,
      address: "New Delhi, Delhi",
      gstin: "07AABCU1122D1Z0",
      created_at: asDate("2024-10-10T10:00:00Z"),
      updated_at: nowIso()
    }
  ] as Record<string, unknown>[],
  adminKiosks: [
    {
      id: "ATC-SN-7766",
      tenant_id: "hotel-002",
      tenant_name: "Lemon Tree Premier",
      name: "Main Lobby",
      location: "Lobby",
      status: "offline",
      device_id: "ATC-SN-7766",
      last_seen_at: asDate("2026-02-11T06:15:00Z"),
      signal: 0,
      battery: 0,
      paper: 82,
      firmware: "v2.2.0",
      update_available: false,
      health_status: "OFFLINE"
    },
    {
      id: "ATC-SN-8821",
      tenant_id: "hotel-001",
      tenant_name: "Royal Orchid Bangalore",
      name: "Front Desk Kiosk",
      location: "Front Desk",
      status: "online",
      device_id: "ATC-SN-8821",
      last_seen_at: asDate("2026-02-11T08:10:00Z"),
      signal: 92,
      battery: 100,
      paper: 45,
      firmware: "v2.2.0",
      update_available: false,
      health_status: "ONLINE"
    },
    {
      id: "ATC-K-0402",
      tenant_id: "hotel-009",
      tenant_name: "Hotel Sapphire Mumbai",
      name: "West Entrance",
      location: "Entrance",
      status: "critical",
      device_id: "ATC-K-0402",
      last_seen_at: asDate("2026-02-11T04:10:00Z"),
      signal: 12,
      battery: 8,
      paper: 5,
      firmware: "v2.1.4",
      update_available: true,
      health_status: "CRITICAL"
    }
  ] as Record<string, unknown>[],
  adminPlans: [
    {
      id: "plan-starter",
      name: "Starter",
      code: "starter",
      description: "Entry plan",
      price_cents: 300000,
      currency: "INR",
      billing_interval: "monthly",
      is_active: true,
      room_limit: 30,
      kiosk_limit: 1,
      support_tier: "email",
      subscribers_count: 28
    },
    {
      id: "plan-professional",
      name: "Professional",
      code: "professional",
      description: "Growth plan",
      price_cents: 1200000,
      currency: "INR",
      billing_interval: "monthly",
      is_active: true,
      room_limit: 100,
      kiosk_limit: 5,
      support_tier: "phone_email",
      subscribers_count: 14
    },
    {
      id: "plan-enterprise",
      name: "Enterprise",
      code: "enterprise",
      description: "Enterprise plan",
      price_cents: 4500000,
      currency: "INR",
      billing_interval: "monthly",
      is_active: true,
      room_limit: 250,
      kiosk_limit: 15,
      support_tier: "dedicated",
      subscribers_count: 5
    }
  ] as Record<string, unknown>[],
  adminSubscriptions: [
    {
      id: "sub-001",
      tenant_id: "hotel-001",
      tenant_name: "Royal Orchid Bangalore",
      plan_id: "plan-enterprise",
      plan_name: "Enterprise",
      status: "active",
      start_date: "2024-06-01",
      current_period_start: "2026-02-01",
      current_period_end: "2026-02-28",
      auto_renew: true,
      price_cents: 1500000
    },
    {
      id: "sub-002",
      tenant_id: "hotel-002",
      tenant_name: "Lemon Tree Premier",
      plan_id: "plan-professional",
      plan_name: "Professional",
      status: "expiring_soon",
      start_date: "2024-01-15",
      current_period_start: "2026-02-01",
      current_period_end: "2026-02-15",
      auto_renew: false,
      price_cents: 850000
    }
  ] as Record<string, unknown>[],
  adminInvoices: [
    {
      id: "inv-0047",
      tenant_id: "hotel-001",
      tenant_name: "Royal Orchid Bangalore",
      subscription_id: "sub-001",
      invoice_number: "ATC-INV-2026-02-0047",
      status: "paid",
      amount_cents: 1500000,
      tax_cents: 228814,
      base_amount_cents: 1271186,
      currency: "INR",
      issued_at: asDate("2026-02-01T00:00:00Z"),
      due_at: asDate("2026-03-05T00:00:00Z"),
      paid_at: asDate("2026-03-02T00:00:00Z"),
      period_label: "01 Feb - 28 Feb 2026"
    },
    {
      id: "inv-0048",
      tenant_id: "hotel-002",
      tenant_name: "Lemon Tree Premier",
      subscription_id: "sub-002",
      invoice_number: "ATC-INV-2026-02-0048",
      status: "overdue",
      amount_cents: 2500000,
      tax_cents: 381356,
      base_amount_cents: 2118644,
      currency: "INR",
      issued_at: asDate("2026-02-01T00:00:00Z"),
      due_at: asDate("2026-03-05T00:00:00Z"),
      period_label: "01 Feb - 28 Feb 2026",
      days_overdue: 12
    }
  ] as Record<string, unknown>[],
  adminHelpdesk: [
    {
      id: "TKT-2026-00412",
      tenant_id: "hotel-002",
      tenant_name: "Lemon Tree Premier",
      requester_name: "Ops Team",
      requester_email: "ops@lemontree.com",
      subject: "Kiosk printer not working",
      description: "Thermal printer is jammed",
      status: "Open",
      priority: "High",
      assigned_to: "Vijay Kumar",
      category: "Hardware",
      linked_kiosk: "ATC-SN-7766",
      created_at: asDate("2026-02-09T08:00:00Z"),
      updated_at: asDate("2026-02-11T08:15:00Z"),
      sla_breached: true
    },
    {
      id: "TKT-2026-00413",
      tenant_id: "hotel-001",
      tenant_name: "Royal Orchid Bangalore",
      requester_name: "IT Team",
      requester_email: "it@royalorchid.com",
      subject: "Requesting API documentation for PMS sync",
      description: "Need latest PMS integration docs",
      status: "In Progress",
      priority: "Medium",
      assigned_to: "Aditya Sharma",
      category: "Software",
      created_at: asDate("2026-02-09T09:30:00Z"),
      updated_at: asDate("2026-02-11T07:20:00Z"),
      sla_breached: false
    }
  ] as Record<string, unknown>[],
  adminUsers: [
    {
      id: "usr-9021",
      email: "aditya@atc.com",
      first_name: "Aditya",
      last_name: "Sharma",
      phone: "+919886032101",
      is_active: true,
      roles: ["super_admin"],
      role_label: "Super Admin",
      last_login_at: asDate("2026-02-11T08:45:00Z"),
      created_at: asDate("2024-06-12T00:00:00Z")
    },
    {
      id: "usr-9022",
      email: "suman.f@atc.com",
      first_name: "Suman",
      last_name: "Rao",
      phone: "+919123456789",
      is_active: true,
      roles: ["finance"],
      role_label: "Finance",
      last_login_at: asDate("2026-02-11T07:10:00Z"),
      created_at: asDate("2024-07-05T00:00:00Z")
    },
    {
      id: "usr-9024",
      email: "neha.s@atc.com",
      first_name: "Neha",
      last_name: "Singh",
      phone: "+917766554433",
      is_active: false,
      roles: ["support"],
      role_label: "Support",
      last_login_at: asDate("2026-02-05T09:00:00Z"),
      created_at: asDate("2024-10-01T00:00:00Z")
    }
  ] as Record<string, unknown>[],
  adminRoles: [
    {
      id: "role-super",
      name: "super_admin",
      display_name: "Super Admin",
      description: "Root access",
      is_system: true,
      permissions: ["*"]
    },
    {
      id: "role-finance",
      name: "finance",
      display_name: "Finance",
      description: "Billing and invoices",
      is_system: true,
      permissions: ["admin:invoices:*", "admin:subscriptions:*"]
    },
    {
      id: "role-support",
      name: "support",
      display_name: "Support",
      description: "Helpdesk and kiosks",
      is_system: false,
      permissions: ["admin:helpdesk:*", "admin:kiosks:read"]
    }
  ] as Record<string, unknown>[],
  permissions: [
    {
      id: "perm-001",
      code: "admin:users:read",
      name: "Read users",
      description: "Can view users",
      resource: "users",
      action: "read"
    },
    {
      id: "perm-002",
      code: "admin:users:write",
      name: "Write users",
      description: "Can manage users",
      resource: "users",
      action: "write"
    },
    {
      id: "perm-003",
      code: "admin:reports:read",
      name: "Read reports",
      description: "Can read reports",
      resource: "reports",
      action: "read"
    }
  ],
  adminAudit: [
    {
      id: "audit-001",
      tenant_id: "hotel-001",
      user_id: "usr-9021",
      action: "UPDATE",
      resource_type: "Hotel",
      resource_id: "hotel-001",
      changes: { status: ["active", "suspended"] },
      ip_address: "106.213.12.44",
      user_agent: "Mozilla/5.0",
      created_at: asDate("2026-02-09T10:32:45Z"),
      actor_name: "Vikram Patel",
      module: "Hotel Registry",
      description: "Changed Hotel Royal status from Active to Suspended",
      is_impersonated: false
    },
    {
      id: "audit-002",
      tenant_id: null,
      user_id: "usr-9022",
      action: "EXPORT",
      resource_type: "Report",
      resource_id: "revenue",
      changes: null,
      ip_address: "45.112.33.91",
      user_agent: "Mozilla/5.0",
      created_at: asDate("2026-02-09T09:15:20Z"),
      actor_name: "Aditya Sharma",
      module: "Reports",
      description: "Exported Revenue Report (CSV) for Q1-2026",
      is_impersonated: false
    }
  ] as Record<string, unknown>[],
  adminProfile: {
    id: "usr-super-001",
    email: "vikram@atc.com",
    first_name: "Vikram",
    last_name: "Patel",
    user_type: "platform",
    phone: "+919998877766",
    title: "Super Admin",
    preferences: {
      two_factor_enabled: true,
      notifications: {
        critical_kiosk_events: true,
        overdue_invoices: true,
        new_tenant_signups: false,
        system_maintenance: true
      }
    },
    updated_at: nowIso()
  },
  adminSettings: [
    { id: "set-001", key: "company.legal_name", value: "ATC Platform Solutions Private Limited", description: "Company legal name", updated_by: "usr-super-001" },
    { id: "set-002", key: "billing.gst_rate", value: 18, description: "Default GST rate", updated_by: "usr-super-001" },
    { id: "set-003", key: "kiosk.heartbeat_minutes", value: 5, description: "Heartbeat interval", updated_by: "usr-super-001" },
    { id: "set-004", key: "templates.email.welcome", value: "Welcome {{hotel_name}}", description: "Welcome template", updated_by: "usr-super-001" }
  ] as Record<string, unknown>[],
  firmwareVersions: [
    {
      id: "fw-001",
      version: "v2.2.0",
      release_date: "2026-01-20",
      status: "stable",
      applicable_models: ["ATC-SN", "ATC-K"],
      description: "Stable rollout"
    }
  ] as Record<string, unknown>[],
  reports: {
    list: reportCards,
    details: reportDetailsByCode,
    exports: reportExports
  },
  hotelDashboard: {
    total_guests: 112,
    active_guests: 104,
    total_rooms: 120,
    occupied_rooms: 94,
    occupancy_rate: 78.3,
    open_incidents: 6,
    open_helpdesk_tickets: 2,
    active_kiosks: 2,
    outstanding_balance_cents: 7799300,
    recent_incidents: [
      {
        id: "INC-2026-0089",
        title: "Bathroom ceiling leak",
        status: "in_progress",
        severity: "critical",
        occurred_at: asDate("2026-02-10T15:15:00Z")
      }
    ]
  },
  hotelUsers: [
    {
      id: "staff-7701",
      email: "riya.m@sapphire-hospitality.com",
      first_name: "Riya",
      last_name: "Mehta",
      phone: "+919886032101",
      is_active: true,
      roles: ["general_manager"],
      role_label: "General Manager",
      last_login_at: asDate("2026-02-11T08:10:00Z"),
      created_at: asDate("2025-01-12T00:00:00Z")
    },
    {
      id: "staff-7702",
      email: "suresh.k@sapphire.com",
      first_name: "Suresh",
      last_name: "Kumar",
      phone: "+919123456789",
      is_active: true,
      roles: ["housekeeping"],
      role_label: "Housekeeping Lead",
      last_login_at: asDate("2026-02-11T06:45:00Z"),
      created_at: asDate("2025-01-15T00:00:00Z")
    }
  ] as Record<string, unknown>[],
  hotelRoles: [
    {
      id: "hrole-gm",
      name: "general_manager",
      display_name: "General Manager",
      description: "Property admin",
      is_system: true,
      tenant_id: "hotel-001",
      permissions: ["hotel:*"]
    },
    {
      id: "hrole-housekeeping",
      name: "housekeeping",
      display_name: "Housekeeping",
      description: "Room maintenance actions",
      is_system: false,
      tenant_id: "hotel-001",
      permissions: ["hotel:rooms:read", "hotel:rooms:update"]
    }
  ] as Record<string, unknown>[],
  hotelRooms: [
    {
      id: "room-101",
      tenant_id: "hotel-001",
      building: "Building 01",
      number: "101",
      room_type: "SUP",
      floor: "1",
      status: "CLEAN_VACANT",
      capacity: 2,
      rate_cents: 550000,
      currency: "INR",
      housekeeper: "Meera L.",
      guest_name: null,
      last_update: "09:00 AM"
    },
    {
      id: "room-102",
      tenant_id: "hotel-001",
      building: "Building 01",
      number: "102",
      room_type: "DLX",
      floor: "1",
      status: "CLEAN_OCCUPIED",
      capacity: 2,
      rate_cents: 650000,
      currency: "INR",
      housekeeper: "Anjali Rao",
      guest_name: "Amit Shah",
      last_update: "10:15 AM"
    },
    {
      id: "room-412",
      tenant_id: "hotel-001",
      building: "Building 01",
      number: "412",
      room_type: "DLX",
      floor: "4",
      status: "MAINTENANCE",
      capacity: 2,
      rate_cents: 700000,
      currency: "INR",
      housekeeper: "Suresh Kumar",
      guest_name: null,
      last_update: "03:15 PM",
      maintenance_note: "Plumbing - Pipe Burst"
    }
  ] as Record<string, unknown>[],
  hotelBookings: [
    {
      id: "book-001",
      room_id: "room-101",
      room_number: "101",
      guest_name: "Abdullah Khan",
      status: "checked_in",
      start_date: "2026-02-09",
      end_date: "2026-02-14"
    },
    {
      id: "book-002",
      room_id: "room-102",
      room_number: "102",
      guest_name: "Ali Mahmud",
      status: "booked",
      start_date: "2026-02-12",
      end_date: "2026-02-16"
    }
  ] as Record<string, unknown>[],
  hotelGuests: [
    {
      id: "guest-001",
      tenant_id: "hotel-001",
      first_name: "Abhishek",
      last_name: "Sharma",
      nationality: "Indian",
      email: "abhishek.s@gmail.com",
      phone: "+919988776655",
      booking_id: "BK-0042",
      room_number: "305",
      status: "checked_in",
      check_in_at: asDate("2026-02-09T10:00:00Z"),
      check_out_at: asDate("2026-02-11T10:00:00Z"),
      source: "Direct",
      balance: 0,
      kyc_status: "Verified",
      created_by_name: "Riya Mehta"
    },
    {
      id: "guest-002",
      tenant_id: "hotel-001",
      first_name: "Sarah",
      last_name: "Jenkins",
      nationality: "Foreign",
      email: "sarah.j@outlook.com",
      phone: "+14155550123",
      booking_id: "BK-0912",
      room_number: "608",
      status: "checked_in",
      check_in_at: asDate("2026-02-10T08:15:00Z"),
      check_out_at: asDate("2026-02-15T08:00:00Z"),
      source: "MMT",
      balance: 12500,
      kyc_status: "Pending",
      created_by_name: "Front Desk"
    }
  ] as Record<string, unknown>[],
  hotelHelpdesk: [
    {
      id: "TKT-77812",
      tenant_id: "hotel-001",
      tenant_name: "Royal Orchid Bangalore",
      subject: "Kiosk thermal printer jammed",
      description: "Guests not receiving check-in receipts",
      status: "In Progress",
      priority: "High",
      category: "Hardware",
      created_at: asDate("2026-02-10T09:15:00Z"),
      updated_at: asDate("2026-02-10T11:30:00Z")
    },
    {
      id: "TKT-77813",
      tenant_id: "hotel-001",
      tenant_name: "Royal Orchid Bangalore",
      subject: "GST mismatch on invoice #887",
      description: "CGST split is incorrect",
      status: "Open",
      priority: "Medium",
      category: "Billing",
      created_at: asDate("2026-02-10T10:45:00Z"),
      updated_at: asDate("2026-02-10T10:45:00Z")
    }
  ] as Record<string, unknown>[],
  hotelIncidents: [
    {
      id: "INC-2026-0089",
      tenant_id: "hotel-001",
      title: "Bathroom ceiling leak",
      description: "Active water drip from AC ducting",
      status: "In Progress",
      severity: "Critical",
      category: "Maintenance",
      occurred_at: asDate("2026-02-10T15:15:00Z"),
      reported_by: "Riya Mehta",
      room: "412",
      guest_name: "Abhishek Sharma",
      booking_ref: "BK-0042",
      assigned_to: "Suresh Kumar",
      sla_breached: false
    },
    {
      id: "INC-2026-0090",
      tenant_id: "hotel-001",
      title: "Room 305 slow WiFi",
      description: "Video call packet loss",
      status: "Open",
      severity: "High",
      category: "Guest Complaint",
      occurred_at: asDate("2026-02-10T14:20:00Z"),
      reported_by: "Front Desk",
      room: "305",
      guest_name: "Arjun Sharma",
      booking_ref: "BK-8821",
      assigned_to: "IT Support",
      sla_breached: true
    }
  ] as Record<string, unknown>[],
  hotelAudit: [
    {
      id: "h-audit-001",
      tenant_id: "hotel-001",
      user_id: "staff-7701",
      action: "NIGHT_AUDIT",
      resource_type: "System",
      resource_id: "shift-close",
      changes: null,
      ip_address: "106.21.33.12",
      created_at: asDate("2026-02-11T00:05:00Z"),
      actor_name: "Arjun V.",
      module: "System",
      description: "Night audit completed and business day rolled over",
      is_impersonated: false
    },
    {
      id: "h-audit-002",
      tenant_id: "hotel-001",
      user_id: "staff-7701",
      action: "CHECKOUT",
      resource_type: "Billing",
      resource_id: "BK-0042",
      changes: null,
      ip_address: "106.21.33.2",
      created_at: asDate("2026-02-10T16:12:05Z"),
      actor_name: "Riya Mehta",
      module: "Billing",
      description: "Settled final bill and completed checkout for BK-0042",
      is_impersonated: false
    }
  ] as Record<string, unknown>[],
  hotelKiosks: [
    {
      id: "ATC-SN-7766",
      tenant_id: "hotel-001",
      tenant_name: "Royal Orchid Bangalore",
      name: "Main Lobby Kiosk",
      location: "Main Lobby",
      status: "online",
      device_id: "ATC-SN-7766",
      last_seen_at: asDate("2026-02-11T08:00:00Z")
    },
    {
      id: "ATC-K-0402",
      tenant_id: "hotel-001",
      tenant_name: "Royal Orchid Bangalore",
      name: "North Entrance",
      location: "North Entrance",
      status: "offline",
      device_id: "ATC-K-0402",
      last_seen_at: asDate("2026-02-11T05:45:00Z")
    }
  ] as Record<string, unknown>[],
  hotelProfile: {
    id: "staff-7701",
    email: "riya.m@sapphire.com",
    first_name: "Riya",
    last_name: "Mehta",
    user_type: "hotel",
    phone: "+919886032101",
    role_label: "General Manager",
    preferences: {
      two_factor_enabled: false
    }
  },
  hotelSettings: [
    { id: "hset-001", key: "property.trade_name", value: "Sapphire Boutique Hotel", description: "Trade name", updated_by: "staff-7701" },
    { id: "hset-002", key: "property.gstin", value: "29AABCU9603R1ZM", description: "GSTIN", updated_by: "staff-7701" },
    { id: "hset-003", key: "ops.check_in_time", value: "14:00", description: "Check-in time", updated_by: "staff-7701" },
    { id: "hset-004", key: "kiosk.self_check_in", value: true, description: "Self check-in switch", updated_by: "staff-7701" }
  ] as Record<string, unknown>[],
  hotelReports: {
    list: reportCards,
    details: reportDetailsByCode,
    exports: reportExports
  },
  hotelRevenueMatrix: {
    start_date: "2026-02-10",
    days: 14,
    room_types: [
      { id: "rt1", name: "Deluxe Double", total_rooms: 30, rack_rate_cents: 550000 },
      { id: "rt2", name: "Standard Single", total_rooms: 20, rack_rate_cents: 350000 },
      { id: "rt3", name: "Executive Suite", total_rooms: 5, rack_rate_cents: 1200000 }
    ],
    cells: [
      { room_type_id: "rt1", date: "2026-02-10", rate_cents: 550000, available: 18, is_blocked: false, booked_count: 12 },
      { room_type_id: "rt1", date: "2026-02-11", rate_cents: 650000, available: 10, is_blocked: false, booked_count: 20 },
      { room_type_id: "rt2", date: "2026-02-10", rate_cents: 350000, available: 8, is_blocked: false, booked_count: 12 },
      { room_type_id: "rt2", date: "2026-02-11", rate_cents: 320000, available: 4, is_blocked: false, booked_count: 16 }
    ]
  },
  hotelBilling: billingSummary
};
