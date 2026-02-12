'use client';

import React, { useEffect, useState } from 'react';
import GlassCard from '@/components/ui/GlassCard';
import { hotelProfileApi } from '@/lib/api/hotel/profile';
import { authApi } from '@/lib/api/auth';
import type { Profile } from '@/lib/types/profile';

const StaffProfile: React.FC = () => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await hotelProfileApi.get();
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
    if (!profile) return;
    setSavingProfile(true);
    setError(null);
    setMessage(null);
    try {
      const updated = await hotelProfileApi.update({
        first_name: firstName || null,
        last_name: lastName || null
      });
      setProfile(updated);
      setMessage('Profile updated successfully.');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const changePassword = async () => {
    setError(null);
    setMessage(null);

    if (!currentPassword || !newPassword) {
      setError('Enter current and new password.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    setSavingPassword(true);
    try {
      const response = await authApi.changePassword({
        current_password: currentPassword,
        new_password: newPassword
      });
      setMessage(response.message || 'Password updated successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to change password');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="p-8 space-y-6 min-h-screen pb-20">
      <div>
        <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter">My Profile</h1>
        <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mt-1">Profile data from `/hotel/profile` and password from `/auth/password/change`</p>
      </div>

      {loading && <p className="text-sm text-gray-500">Loading profile...</p>}
      {error && <p className="text-sm text-red-500">{error}</p>}
      {message && <p className="text-sm text-emerald-500">{message}</p>}

      {!loading && profile && (
        <>
          <GlassCard className="space-y-4">
            <h2 className="text-sm font-black uppercase tracking-[0.2em] text-gray-500">Profile Details</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2">Email</label>
                <input
                  value={profile.email}
                  disabled
                  className="w-full px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-sm opacity-80"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2">User Type</label>
                <input
                  value={profile.user_type}
                  disabled
                  className="w-full px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-sm opacity-80"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2">First Name</label>
                <input
                  value={firstName}
                  onChange={(event) => setFirstName(event.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-sm"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2">Last Name</label>
                <input
                  value={lastName}
                  onChange={(event) => setLastName(event.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => void saveProfile()}
                disabled={savingProfile}
                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-black uppercase tracking-widest disabled:opacity-50"
              >
                {savingProfile ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </GlassCard>

          <GlassCard className="space-y-4">
            <h2 className="text-sm font-black uppercase tracking-[0.2em] text-gray-500">Security</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2">Current Password</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-sm"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2">New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-sm"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2">Confirm New Password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => void changePassword()}
                disabled={savingPassword}
                className="px-4 py-2 rounded-xl bg-gray-900 text-white text-xs font-black uppercase tracking-widest disabled:opacity-50"
              >
                {savingPassword ? 'Updating...' : 'Change Password'}
              </button>
            </div>
          </GlassCard>
        </>
      )}
    </div>
  );
};

export default StaffProfile;
