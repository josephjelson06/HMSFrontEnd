# FRONTEND_HEALTH

Generated: 2026-02-12T06:13:07.338Z
Frontend base: http://localhost:3000

✅ | Home | / | Loads successfully. API calls: /api/admin/dashboard/summary[200], /api/auth/me[200]
✅ | Login | /login | Loads successfully. API calls: /api/admin/dashboard/summary[200], /api/auth/me[200]
✅ | Dashboard | /dashboard | Loads successfully. API calls: /api/admin/dashboard/summary[200], /api/auth/me[200]
✅ | Hotels | /hotels | Loads successfully. API calls: /api/admin/hotels[200], /api/auth/me[200]
❌ | Hotel Detail | /hotels/hotel-001 | Failed API calls: /api/admin/audit[400], /api/admin/hotels/hotel-001[400]; stayed on /hotels/hotel-001; console/page errors: 2
✅ | Kiosks | /kiosks | Loads successfully. API calls: /api/admin/kiosks[200], /api/auth/me[200]
❌ | Kiosk Detail | /kiosks/ATC-SN-7766 | Failed API calls: /api/admin/kiosks/ATC-SN-7766[400]; stayed on /kiosks/ATC-SN-7766; console/page errors: 1
✅ | Plans | /plans | Loads successfully. API calls: /api/admin/plans[200], /api/auth/me[200]
✅ | Subscriptions | /subscriptions | Loads successfully. API calls: /api/admin/subscriptions[200], /api/auth/me[200]
✅ | Invoices | /invoices | Loads successfully. API calls: /api/admin/invoices[200], /api/auth/me[200]
✅ | Helpdesk | /helpdesk | Loads successfully. API calls: /api/admin/helpdesk[200], /api/auth/me[200]
✅ | Users | /users | Loads successfully. API calls: /api/admin/users[200], /api/auth/me[200]
✅ | Audit Logs | /audit-logs | Loads successfully. API calls: /api/admin/audit[200], /api/auth/me[200]
✅ | Settings | /settings | Loads successfully. API calls: /api/admin/settings[200], /api/auth/me[200]
✅ | Profile | /profile | Loads successfully. API calls: /api/admin/profile[200], /api/auth/me[200]
✅ | Reports | /reports | Loads successfully. API calls: /api/admin/reports[200], /api/auth/me[200]
❌ | Hotel Dashboard | /hotel/dashboard | Failed API calls: /api/hotel/dashboard/summary[403]; stayed on /hotel/dashboard; console/page errors: 1
❌ | Room Management | /hotel/rooms | Failed API calls: /api/hotel/rooms[403]; stayed on /hotel/rooms; console/page errors: 1
❌ | Guest Registry | /hotel/guests | Failed API calls: /api/hotel/guests[403]; stayed on /hotel/guests; console/page errors: 1
❌ | Hotel Help | /hotel/help | Failed API calls: /api/hotel/helpdesk[403]; stayed on /hotel/help; console/page errors: 1
❌ | Incidents | /hotel/incidents | Failed API calls: /api/hotel/incidents[403]; stayed on /hotel/incidents; console/page errors: 1
❌ | Kiosk Settings | /hotel/kiosk-settings | Failed API calls: /api/hotel/kiosks[403], /api/hotel/settings[403]; stayed on /hotel/kiosk-settings; console/page errors: 2
❌ | Revenue | /hotel/revenue | Failed API calls: /api/hotel/revenue/matrix[403]; stayed on /hotel/revenue; console/page errors: 1
❌ | Hotel Billing | /hotel/billing | Failed API calls: /api/hotel/billing/summary[403]; stayed on /hotel/billing; console/page errors: 1
❌ | Hotel Reports | /hotel/reports | Failed API calls: /api/hotel/reports[403]; stayed on /hotel/reports; console/page errors: 1
❌ | Hotel Staff | /hotel/staff | Failed API calls: /api/hotel/roles[403], /api/hotel/users[403]; stayed on /hotel/staff; console/page errors: 2
❌ | Hotel Roles | /hotel/roles | Failed API calls: /api/hotel/roles[403]; stayed on /hotel/roles; console/page errors: 1
❌ | Property Settings | /hotel/settings | Failed API calls: /api/hotel/settings[403]; stayed on /hotel/settings; console/page errors: 1
❌ | Hotel Profile | /hotel/profile | Failed API calls: /api/hotel/profile[403]; stayed on /hotel/profile; console/page errors: 1
❌ | Hotel Audit | /hotel/audit | Failed API calls: /api/hotel/audit[403]; stayed on /hotel/audit; console/page errors: 1

ISSUES

- Programmatic auth proof via frontend proxy: POST /api/auth/login -> 200, GET /api/auth/me -> 200, GET /api/admin/dashboard/summary -> 200.
- Role-based access behavior is now visible: this report used platform admin login (`admin@example.com`), so hotel-scope APIs correctly return 403 for this role.
- Dynamic detail test paths use placeholder IDs (`/hotels/hotel-001`, `/kiosks/ATC-SN-7766`) that are not backend UUID/resource IDs, so those API calls return 400.
- Console errors observed:
- Failed to load resource: the server responded with a status of 400 (Bad Request)
- Failed to load resource: the server responded with a status of 403 (Forbidden)
- Hotel Detail (/hotels/hotel-001): /api/admin/audit[400], /api/admin/hotels/hotel-001[400]; final path /hotels/hotel-001; console errors: 2; page errors: 0.
- Kiosk Detail (/kiosks/ATC-SN-7766): /api/admin/kiosks/ATC-SN-7766[400]; final path /kiosks/ATC-SN-7766; console errors: 1; page errors: 0.
- Hotel Dashboard (/hotel/dashboard): /api/hotel/dashboard/summary[403]; final path /hotel/dashboard; console errors: 1; page errors: 0.
- Room Management (/hotel/rooms): /api/hotel/rooms[403]; final path /hotel/rooms; console errors: 1; page errors: 0.
- Guest Registry (/hotel/guests): /api/hotel/guests[403]; final path /hotel/guests; console errors: 1; page errors: 0.
- Hotel Help (/hotel/help): /api/hotel/helpdesk[403]; final path /hotel/help; console errors: 1; page errors: 0.
- Incidents (/hotel/incidents): /api/hotel/incidents[403]; final path /hotel/incidents; console errors: 1; page errors: 0.
- Kiosk Settings (/hotel/kiosk-settings): /api/hotel/kiosks[403], /api/hotel/settings[403]; final path /hotel/kiosk-settings; console errors: 2; page errors: 0.
- Revenue (/hotel/revenue): /api/hotel/revenue/matrix[403]; final path /hotel/revenue; console errors: 1; page errors: 0.
- Hotel Billing (/hotel/billing): /api/hotel/billing/summary[403]; final path /hotel/billing; console errors: 1; page errors: 0.
- Hotel Reports (/hotel/reports): /api/hotel/reports[403]; final path /hotel/reports; console errors: 1; page errors: 0.
- Hotel Staff (/hotel/staff): /api/hotel/roles[403], /api/hotel/users[403]; final path /hotel/staff; console errors: 2; page errors: 0.
- Hotel Roles (/hotel/roles): /api/hotel/roles[403]; final path /hotel/roles; console errors: 1; page errors: 0.
- Property Settings (/hotel/settings): /api/hotel/settings[403]; final path /hotel/settings; console errors: 1; page errors: 0.
- Hotel Profile (/hotel/profile): /api/hotel/profile[403]; final path /hotel/profile; console errors: 1; page errors: 0.
- Hotel Audit (/hotel/audit): /api/hotel/audit[403]; final path /hotel/audit; console errors: 1; page errors: 0.

LOGIN TEST

- The URL to open in browser: http://localhost:3000/login
- The email to type in: admin@example.com
- The password to type in: admin123
- What should happen after clicking login: you should be redirected to `/dashboard`, and dashboard widgets should load real data from backend endpoints (for example `/api/admin/dashboard/summary` returns 200).
