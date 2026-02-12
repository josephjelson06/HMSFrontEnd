I have zero coding knowledge. Do not ask me technical questions. You have full terminal and file access — figure everything out yourself.
The backend is running at http://localhost:8000. Below is a complete description of how its authentication works, including test credentials and proof that the login flow works at the API level:

[REFER TO THE ENTIRE CONTENTS OF AUTH_GUIDE.md]

The problem: every page in this frontend returns 401 because the auth integration is broken. The frontend health check showed all 30 pages redirecting to /login because /api/auth/me returns 401 and /api/auth/refresh returns 403.
Your job is to fix the complete authentication flow so that:

1. 
The login page works end-to-end. A user can type in the admin credentials above, click login, and be redirected to the dashboard with real data showing.

2. 
Session persistence works. After login, navigating to any page should work without re-authenticating. /api/auth/me should return 200 with user data.

3. 
Token refresh works. If the access token expires, the refresh mechanism should get a new one without forcing re-login.

4. 
The BFF proxy layer correctly forwards all auth-related headers and cookies. If the backend uses cookies, the proxy must forward Set-Cookie from backend to browser and Cookie from browser to backend. If it uses Authorization headers, the proxy must forward those. Check the Next.js API routes in src/app/api/ and fix their proxy logic.

5. 
CORS and cookie settings are compatible. If the backend sets Secure cookies but we're on http://localhost, fix this. If SameSite is too strict, fix this. If the cookie domain doesn't match, fix this. Make whatever changes are needed on the FRONTEND side (do not modify backend code — you don't have access to it). If the fix absolutely requires a backend change, document it clearly and I will apply it separately.


After fixing everything:

1. 
Programmatically test the login flow: POST to login via the frontend's own API proxy, then call /api/auth/me through the proxy, then call one protected data endpoint through the proxy. Show me the results.

2. 
Regenerate FRONTEND_HEALTH.md — but this time, first perform login to get a valid session, then check all 30 pages while authenticated.

3. 
At the bottom of FRONTEND_HEALTH.md, add a section called LOGIN TEST documenting:

The URL to open in browser: (should be http://localhost:3000/login)
The email to type in
The password to type in
What should happen after clicking login