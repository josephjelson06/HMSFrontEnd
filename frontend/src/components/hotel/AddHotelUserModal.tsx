'use client';

import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom';
import { X, Send } from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';
import { useTheme } from '@/providers/ThemeProvider';
import type { HotelRole } from '@/lib/types/hotel-roles';

interface AddHotelUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  roles: HotelRole[];
  onSubmit?: (payload: {
    email: string;
    password: string;
    first_name?: string;
    last_name?: string;
    role_id: string;
    is_active?: boolean;
  }) => Promise<void> | void;
  submitting?: boolean;
}

const AddHotelUserModal: React.FC<AddHotelUserModalProps> = ({
  isOpen,
  onClose,
  roles,
  onSubmit,
  submitting = false
}) => {
  const { isDarkMode } = useTheme();
  const [isVisible, setIsVisible] = useState(false);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [roleId, setRoleId] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setIsVisible(true);
      if (!roleId && roles.length > 0) {
        setRoleId(roles[0].id);
      }
    } else {
      setTimeout(() => setIsVisible(false), 300);
    }
  }, [isOpen, roleId, roles]);

  if (!isVisible && !isOpen) return null;

  const inputClass = `w-full px-4 py-4 rounded-2xl outline-none transition-all duration-200 text-sm font-bold border
    ${
      isDarkMode
        ? 'bg-black/40 border-white/10 text-white placeholder-gray-500 focus:border-orange-500/50'
        : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400 focus:border-blue-500/50'
    }`;

  const labelClass = `block text-[10px] font-black uppercase tracking-widest mb-3 ${
    isDarkMode ? 'text-gray-400' : 'text-gray-500'
  }`;

  const handleSubmit = async () => {
    setSubmitError(null);
    if (!email.trim() || !password.trim() || !roleId) {
      setSubmitError('Email, password, and role are required.');
      return;
    }

    try {
      if (onSubmit) {
        await onSubmit({
          email: email.trim(),
          password,
          first_name: firstName.trim() || undefined,
          last_name: lastName.trim() || undefined,
          role_id: roleId,
          is_active: isActive
        });
      }
      setFirstName('');
      setLastName('');
      setEmail('');
      setPassword('');
      if (roles.length > 0) setRoleId(roles[0].id);
      setIsActive(true);
      onClose();
    } catch (err: unknown) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to create staff user');
    }
  };

  return ReactDOM.createPortal(
    <>
      <div
        className={`fixed inset-0 z-[9998] transition-opacity duration-300 ${
          isOpen ? 'opacity-100 bg-black/60 backdrop-blur-sm' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />
      <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 pointer-events-none">
        <div
          className={`w-full max-w-xl transform transition-all duration-300 pointer-events-auto ${
            isOpen ? 'scale-100 opacity-100 translate-y-0' : 'scale-95 opacity-0 translate-y-4'
          }`}
        >
          <GlassCard noPadding className="shadow-2xl overflow-hidden border-white/10">
            <div className="px-8 py-6 border-b border-white/10 flex justify-between items-center bg-black/5">
              <div>
                <h2 className="text-2xl font-black dark:text-white tracking-tighter uppercase">Onboard Property Staff</h2>
                <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mt-1">Create Staff User</p>
              </div>
              <button onClick={onClose} className="p-3 rounded-full hover:bg-white/10 text-gray-400 transition-colors">
                <X size={24} />
              </button>
            </div>

            <div className="p-10 space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className={labelClass}>First Name</label>
                  <input value={firstName} onChange={(event) => setFirstName(event.target.value)} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Last Name</label>
                  <input value={lastName} onChange={(event) => setLastName(event.target.value)} className={inputClass} />
                </div>
                <div className="col-span-2">
                  <label className={labelClass}>Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="staff@example.com"
                    className={inputClass}
                  />
                </div>
                <div className="col-span-2">
                  <label className={labelClass}>Temporary Password</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Set temporary password"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Role</label>
                  <select value={roleId} onChange={(event) => setRoleId(event.target.value)} className={inputClass}>
                    {roles.map((role) => (
                      <option key={role.id} value={role.id}>
                        {role.display_name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Status</label>
                  <select
                    value={isActive ? 'active' : 'inactive'}
                    onChange={(event) => setIsActive(event.target.value === 'active')}
                    className={inputClass}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>

              {submitError && <p className="text-sm text-red-500">{submitError}</p>}
            </div>

            <div className="px-8 py-6 bg-black/5 dark:bg-white/5 border-t border-white/10 flex justify-end gap-4">
              <button onClick={onClose} className="px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest text-gray-500 hover:text-white transition-colors">
                Cancel
              </button>
              <button
                onClick={() => void handleSubmit()}
                disabled={submitting}
                className="px-10 py-4 rounded-2xl bg-orange-600 text-white text-[10px] font-black uppercase tracking-widest shadow-xl shadow-orange-900/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send size={18} /> {submitting ? 'Creating...' : 'Create User'}
              </button>
            </div>
          </GlassCard>
        </div>
      </div>
    </>,
    document.body
  );
};

export default AddHotelUserModal;
