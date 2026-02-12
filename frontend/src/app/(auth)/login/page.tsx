'use client';

import React, { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Moon, Sun } from 'lucide-react';
import { useAuthContext } from '@/providers/AuthProvider';
import { useTheme } from '@/providers/ThemeProvider';

export default function LoginPage() {
  const router = useRouter();
  const { login, isLoading, isAuthenticated, user } = useAuthContext();
  const { isDarkMode, toggleTheme } = useTheme();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated || !user) return;
    if (user.user_type === 'hotel') {
      router.replace('/hotel/dashboard');
      return;
    }
    router.replace('/dashboard');
  }, [isAuthenticated, router, user]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    try {
      await login(email, password);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to sign in');
    }
  };

  return (
    <main
      className={`relative min-h-screen overflow-hidden transition-colors duration-500 ${
        isDarkMode ? 'bg-login-dark text-white' : 'bg-login-light text-content-body'
      }`}
    >
      <div
        className={`pointer-events-none absolute inset-0 ${
          isDarkMode
            ? 'bg-[radial-gradient(circle_at_50%_50%,rgba(249,115,22,0.16),transparent_42%),radial-gradient(circle_at_28%_24%,rgba(59,130,246,0.1),transparent_30%)]'
            : 'bg-[radial-gradient(circle_at_50%_50%,rgba(59,130,246,0.08),transparent_44%)]'
        }`}
      />

      <div className="relative z-10 min-h-screen p-5 sm:p-8">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl border transition ${
              isDarkMode
                ? 'border-white/20 bg-black/30 text-white hover:bg-white/10'
                : 'border-slate-300/70 bg-white/65 text-slate-700 hover:bg-white'
            }`}
          >
            {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>

        <div className="mx-auto mt-16 flex min-h-[calc(100vh-8rem)] w-full max-w-[560px] items-center">
          <div
            className={`w-full rounded-[2rem] border p-8 shadow-xl backdrop-blur-xl sm:p-10 ${
              isDarkMode
                ? 'border-white/20 bg-[linear-gradient(145deg,rgba(255,255,255,0.08),rgba(0,0,0,0.35))] shadow-[0_24px_70px_rgba(249,115,22,0.18)]'
                : 'border-slate-300/70 bg-white/72 shadow-[0_24px_64px_rgba(15,23,42,0.12)]'
            }`}
          >
            <span
              className={`inline-flex rounded-full px-4 py-1.5 text-sm ${
                isDarkMode ? 'bg-orange-500/25 text-orange-300' : 'bg-blue-500/20 text-blue-700'
              }`}
            >
              HMS Foundation
            </span>

            <h1
              className={`mt-6 font-serif text-[3.15rem] leading-[0.9] tracking-tight sm:text-[3.5rem] ${
                isDarkMode ? 'text-white' : 'text-content-heading'
              }`}
            >
              Welcome back
            </h1>
            <p className={`mt-2 text-[1.03rem] ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
              Sign in to manage your platform or hotel workspace.
            </p>

            <form className="mt-9 space-y-6" onSubmit={handleSubmit}>
              <div>
                <label
                  className={`mb-2 block text-xs font-black uppercase tracking-[0.2em] ${
                    isDarkMode ? 'text-white' : 'text-content-label'
                  }`}
                >
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className={`w-full rounded-2xl border px-4 py-3.5 text-[1.05rem] outline-none transition ${
                    isDarkMode
                      ? 'border-white/20 bg-white/5 text-slate-100 placeholder:text-slate-400 focus:border-orange-400 focus:ring-2 focus:ring-orange-500/30'
                      : 'border-slate-300 bg-white/65 text-slate-700 placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/25'
                  }`}
                  placeholder="you@company.com"
                  autoComplete="email"
                  required
                />
              </div>

              <div>
                <label
                  className={`mb-2 block text-xs font-black uppercase tracking-[0.2em] ${
                    isDarkMode ? 'text-white' : 'text-content-label'
                  }`}
                >
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className={`w-full rounded-2xl border px-4 py-3.5 text-[1.05rem] outline-none transition ${
                    isDarkMode
                      ? 'border-white/20 bg-white/5 text-slate-100 placeholder:text-slate-400 focus:border-orange-400 focus:ring-2 focus:ring-orange-500/30'
                      : 'border-slate-300 bg-white/65 text-slate-700 placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/25'
                  }`}
                  placeholder="********"
                  autoComplete="current-password"
                  required
                />
              </div>

              {error && (
                <p className={`text-sm ${isDarkMode ? 'text-orange-300' : 'text-red-600'}`}>{error}</p>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className={`mt-1 w-full rounded-2xl px-5 py-3.5 text-[2rem] font-black tracking-tight transition disabled:cursor-not-allowed disabled:opacity-60 ${
                  isDarkMode
                    ? 'bg-orange-500 text-content-body hover:bg-orange-400'
                    : 'bg-blue-600 text-black hover:bg-blue-500'
                }`}
              >
                {isLoading ? 'Signing in...' : 'Sign in'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}
