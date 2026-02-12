import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

/**
 * Root page — redirects to the correct dashboard based on user type.
 *
 * The auth cookie payload includes `user_type` ("platform" | "hotel").
 * Platform admins go to /dashboard, hotel admins go to /hotel/dashboard.
 * If no auth cookie is present, middleware will redirect to /login.
 */
export default async function HomePage() {
  const cookieStore = await cookies();
  const session = cookieStore.get('session');

  if (!session?.value) {
    redirect('/login');
  }

  // Try to detect user type from the session cookie payload.
  // If we can't decode it, default to the platform dashboard.
  try {
    const payload = JSON.parse(
      Buffer.from(session.value.split('.')[1] ?? '', 'base64').toString()
    ) as { user_type?: string };

    if (payload.user_type === 'hotel') {
      redirect('/hotel/dashboard');
    }
  } catch {
    // If parsing fails, fall through to platform dashboard
  }

  redirect('/dashboard');
}
