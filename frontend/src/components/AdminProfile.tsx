'use client';

import React, { useEffect, useState } from 'react';
import { Bell, Camera, Globe, Lock, Mail, Phone, Save, ShieldCheck, User } from 'lucide-react';
import GlassCard from './ui/GlassCard';
import { adminProfileApi } from '@/lib/api/admin/profile';
import { authApi } from '@/lib/api/auth';
import type { Profile } from '@/lib/types/profile';
import { useTheme } from '@/providers/ThemeProvider';

const AdminProfile: React.FC = () => {
  const { isDarkMode } = useTheme();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [is2FAEnabled, setIs2FAEnabled] = useState(true);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await adminProfileApi.get();
        if (!mounted) return;
        setProfile(response);
        setFirstName(response.first_name ?? '');
        setLastName(response.last_name ?? '');
      } catch (err: unknown) {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : 'Failed to load profile');
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, []);

  const saveProfile = async () => {
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const updated = await adminProfileApi.update({
        first_name: firstName || null,
        last_name: lastName || null
      });
      setProfile(updated);
      setMessage('Profile saved.');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async () => {
    if (!currentPassword || !newPassword) {
      setError('Both current and new password are required.');
      return;
    }
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const response = await authApi.changePassword({
        current_password: currentPassword,
        new_password: newPassword
      });
      setMessage(response.message);
      setCurrentPassword('');
      setNewPassword('');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to change password');
    } finally {
      setSaving(false);
    }
  };

  const inputClass = `w-full px-4 py-3 rounded-xl outline-none transition-all duration-200 text-sm font-bold border ${
    isDarkMode
      ? 'bg-black/40 border-white/10 text-white placeholder-gray-500 focus:border-orange-500/50'
      : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400 focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/10'
  }`;

  const labelClass = `block text-[10px] font-black uppercase tracking-widest mb-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`;

  if (loading) {
    return (
      <div className="p-8">
        <GlassCard className="p-8">
          <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">Loading profile...</p>
        </GlassCard>
      </div>
    );
  }
  if (error && !profile) {
    return (
      <div className="p-8">
        <GlassCard className="p-8 border border-red-500/30">
          <p className="text-sm font-bold text-red-500 uppercase tracking-widest">{error}</p>
        </GlassCard>
      </div>
    );
  }
  if (!profile) {
    return (
      <div className="p-8">
        <GlassCard className="p-8">
          <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">Profile not found.</p>
        </GlassCard>
      </div>
    );
  }

  const fullName = `${firstName} ${lastName}`.trim() || profile.email;
  const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=0D8ABC&color=fff&size=128`;

  return (
    <div className="p-8 space-y-8 min-h-screen pb-20 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter">Account Settings</h1>
          <p className="text-sm text-gray-500 font-bold uppercase tracking-widest mt-1">Manage your personal profile & preferences</p>
        </div>
        <button
          type="button"
          onClick={() => void saveProfile()}
          disabled={saving}
          className="flex items-center gap-2 bg-blue-600 dark:bg-orange-500 text-white px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl hover:scale-[1.02] transition-all disabled:opacity-60"
        >
          <Save size={18} />
          Save Changes
        </button>
      </div>

      {message && <p className="text-sm text-emerald-500 font-semibold">{message}</p>}
      {error && <p className="text-sm text-red-500 font-semibold">{error}</p>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="space-y-8">
          <GlassCard className="flex flex-col items-center text-center p-10">
            <div className="relative mb-6">
              <div className="w-32 h-32 rounded-[2.5rem] bg-gradient-to-tr from-blue-100 to-blue-200 dark:from-zinc-800 dark:to-zinc-700 flex items-center justify-center text-blue-600 dark:text-gray-300 shadow-inner overflow-hidden border-4 border-white dark:border-white/10">
                <img src={avatarUrl} alt="Profile" />
              </div>
              <button className="absolute -bottom-2 -right-2 p-3 rounded-2xl bg-gray-900 dark:bg-white text-white dark:text-black shadow-xl hover:scale-110 transition-transform">
                <Camera size={18} />
              </button>
            </div>
            <h3 className="text-xl font-black dark:text-white mb-1">{fullName}</h3>
            <p className="text-[10px] font-black uppercase tracking-widest text-blue-600 dark:text-orange-500">Super Admin (Root Access)</p>
            <div className="mt-6 pt-6 border-t border-white/10 w-full">
              <div className="flex items-center justify-center gap-2 text-emerald-500">
                <ShieldCheck size={16} />
                <span className="text-[10px] font-bold uppercase tracking-widest">Verified Identity</span>
              </div>
            </div>
          </GlassCard>

          <GlassCard>
            <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-gray-500 mb-6">Language & Region</h3>
            <div className="space-y-4">
              <div>
                <label className={labelClass}>Preferred Language</label>
                <div className="relative">
                  <Globe size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
                  <select className={`${inputClass} pl-11 appearance-none cursor-pointer`}>
                    <option>English (United States)</option>
                    <option>Hindi (India)</option>
                  </select>
                </div>
              </div>
            </div>
          </GlassCard>
        </div>

        <div className="lg:col-span-2 space-y-8">
          <GlassCard>
            <div className="flex items-center gap-3 mb-8">
              <div className="p-2 rounded-xl bg-blue-500/10 text-blue-500">
                <User size={20} />
              </div>
              <h3 className="text-sm font-black uppercase tracking-widest dark:text-white">Personal Information</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="col-span-2 md:col-span-1">
                <label className={labelClass}>First Name</label>
                <input type="text" value={firstName} onChange={(event) => setFirstName(event.target.value)} className={inputClass} />
              </div>
              <div className="col-span-2 md:col-span-1">
                <label className={labelClass}>Last Name</label>
                <input type="text" value={lastName} onChange={(event) => setLastName(event.target.value)} className={inputClass} />
              </div>
              <div className="col-span-2 md:col-span-1">
                <label className={labelClass}>Email Address</label>
                <div className="relative">
                  <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input type="email" value={profile.email} className={`${inputClass} pl-11`} readOnly />
                </div>
              </div>
              <div className="col-span-2 md:col-span-1">
                <label className={labelClass}>Mobile Number</label>
                <div className="relative">
                  <Phone size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input type="tel" defaultValue={String(profile.phone ?? '')} className={`${inputClass} pl-11`} />
                </div>
              </div>
            </div>
          </GlassCard>

          <GlassCard>
            <div className="flex items-center gap-3 mb-8">
              <div className="p-2 rounded-xl bg-orange-500/10 text-orange-500">
                <Lock size={20} />
              </div>
              <h3 className="text-sm font-black uppercase tracking-widest dark:text-white">Security Controls</h3>
            </div>
            <div className="space-y-8">
              <div className="flex flex-col md:flex-row gap-6 md:items-end">
                <div className="flex-1">
                  <label className={labelClass}>Current Password</label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(event) => setCurrentPassword(event.target.value)}
                    placeholder="••••••••••••"
                    className={inputClass}
                  />
                </div>
                <div className="flex-1">
                  <label className={labelClass}>New Password</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    placeholder="••••••••••••"
                    className={inputClass}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => void changePassword()}
                  disabled={saving}
                  className="px-6 py-3 rounded-xl border border-gray-200 dark:border-white/10 text-[10px] font-black uppercase tracking-widest hover:bg-black/5 dark:hover:bg-white/5 transition-all disabled:opacity-60"
                >
                  Update Password
                </button>
              </div>

              <div className="pt-8 border-t border-white/5 flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold dark:text-white">Two-Factor Authentication</h4>
                  <p className="text-xs text-gray-500">Secure your account with an OTP code on login</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" checked={is2FAEnabled} onChange={() => setIs2FAEnabled((value) => !value)} />
                  <div className="w-11 h-6 bg-gray-200 dark:bg-gray-700 rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-emerald-500 after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all" />
                </label>
              </div>
            </div>
          </GlassCard>

          <GlassCard>
            <div className="flex items-center gap-3 mb-8">
              <div className="p-2 rounded-xl bg-purple-500/10 text-purple-500">
                <Bell size={20} />
              </div>
              <h3 className="text-sm font-black uppercase tracking-widest dark:text-white">Notification Matrix</h3>
            </div>
            <div className="space-y-2">
              {[
                { id: 'crit', label: 'Critical Kiosk Events', desc: 'Hardware failures or connectivity loss > 1hr', default: true },
                { id: 'inv', label: 'Overdue Invoices', desc: 'Alerts when a client is 7+ days past due', default: true },
                { id: 'tenant', label: 'New Tenant Signups', desc: 'Notify when a new hotel self-registers', default: false },
                { id: 'sys', label: 'System Maintenance', desc: 'Scheduled maintenance windows & updates', default: true }
              ].map((notification) => (
                <div
                  key={notification.id}
                  className="flex items-center justify-between p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-transparent hover:border-white/5 transition-all group"
                >
                  <div>
                    <h4 className="text-xs font-bold dark:text-white">{notification.label}</h4>
                    <p className="text-[10px] text-gray-500 font-medium">{notification.desc}</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" defaultChecked={notification.default} />
                    <div className="w-9 h-5 bg-gray-200 dark:bg-white/10 rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-blue-600 after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all" />
                  </label>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
};

export default AdminProfile;
