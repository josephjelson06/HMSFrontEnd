'use client';

import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import GlassCard from './ui/GlassCard';
import { adminProfileApi } from '@/lib/api/admin/profile';
import { authApi } from '@/lib/api/auth';
import type { Profile } from '@/lib/types/profile';

const AdminProfile: React.FC = () => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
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

  if (loading) return <div className="p-8 text-sm text-gray-500">Loading profile...</div>;
  if (error && !profile) return <div className="p-8 text-sm text-red-500">{error}</div>;
  if (!profile) return <div className="p-8 text-sm text-gray-500">Profile not found.</div>;

  return (
    <div className="p-8 space-y-8 min-h-screen pb-20 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter">Account Settings</h1>
          <p className="text-sm text-gray-500 font-bold uppercase tracking-widest mt-1">Profile from `/admin/profile`</p>
        </div>
        <button
          type="button"
          onClick={() => void saveProfile()}
          disabled={saving}
          className="flex items-center gap-2 bg-blue-600 dark:bg-orange-500 text-white px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl disabled:opacity-60"
        >
          <Save size={18} />
          Save Changes
        </button>
      </div>

      {message && <p className="text-sm text-emerald-500">{message}</p>}
      {error && <p className="text-sm text-red-500">{error}</p>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <GlassCard className="space-y-4">
          <h2 className="text-lg font-black">Profile</h2>
          <div>
            <label className="text-xs uppercase text-gray-500">Email</label>
            <input value={profile.email} disabled className="w-full mt-1 px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-sm" />
          </div>
          <div>
            <label className="text-xs uppercase text-gray-500">First Name</label>
            <input value={firstName} onChange={(event) => setFirstName(event.target.value)} className="w-full mt-1 px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-sm" />
          </div>
          <div>
            <label className="text-xs uppercase text-gray-500">Last Name</label>
            <input value={lastName} onChange={(event) => setLastName(event.target.value)} className="w-full mt-1 px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-sm" />
          </div>
        </GlassCard>

        <GlassCard className="space-y-4">
          <h2 className="text-lg font-black">Change Password</h2>
          <div>
            <label className="text-xs uppercase text-gray-500">Current Password</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              className="w-full mt-1 px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-sm"
            />
          </div>
          <div>
            <label className="text-xs uppercase text-gray-500">New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              className="w-full mt-1 px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-sm"
            />
          </div>
          <button
            type="button"
            onClick={() => void changePassword()}
            disabled={saving}
            className="px-4 py-2 rounded-xl bg-gray-900 dark:bg-white text-white dark:text-black text-xs uppercase font-bold disabled:opacity-60"
          >
            Update Password
          </button>
        </GlassCard>
      </div>
    </div>
  );
};

export default AdminProfile;
