'use client';

import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom';
import { X, ArrowRight } from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';
import { useTheme } from '@/providers/ThemeProvider';

interface CreateHotelRoleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit?: (payload: {
    name: string;
    display_name: string;
    description?: string;
    permissions: string[];
  }) => Promise<void> | void;
  submitting?: boolean;
}

const CreateHotelRoleModal: React.FC<CreateHotelRoleModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  submitting = false
}) => {
  const { isDarkMode } = useTheme();
  const [isVisible, setIsVisible] = useState(false);

  const [displayName, setDisplayName] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setIsVisible(true);
    } else {
      setTimeout(() => setIsVisible(false), 300);
    }
  }, [isOpen]);

  if (!isVisible && !isOpen) return null;

  const inputClass = `w-full px-4 py-4 rounded-2xl outline-none transition-all duration-200 text-sm font-bold border
    ${
      isDarkMode
        ? 'bg-black/40 border-white/10 text-white placeholder-gray-500 focus:border-blue-500/50'
        : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400 focus:border-blue-500/50'
    }`;

  const labelClass = `block text-[10px] font-black uppercase tracking-widest mb-3 ${
    isDarkMode ? 'text-gray-400' : 'text-gray-500'
  }`;

  const handleSubmit = async () => {
    setSubmitError(null);

    const normalizedName = (name || displayName).trim().toLowerCase().replace(/\s+/g, '_');
    if (!displayName.trim() || !normalizedName) {
      setSubmitError('Role display name is required.');
      return;
    }

    try {
      if (onSubmit) {
        await onSubmit({
          name: normalizedName,
          display_name: displayName.trim(),
          description: description.trim() || undefined,
          permissions: []
        });
      }
      setDisplayName('');
      setName('');
      setDescription('');
      onClose();
    } catch (err: unknown) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to create role');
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
            <div className="px-8 py-6 border-b border-white/10 flex justify-between items-center bg-blue-600/5">
              <div>
                <h2 className="text-2xl font-black dark:text-white tracking-tighter uppercase">Define Custom Role</h2>
                <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mt-1">Create Role Identity</p>
              </div>
              <button onClick={onClose} className="p-3 rounded-full hover:bg-white/10 text-gray-400 transition-colors">
                <X size={24} />
              </button>
            </div>

            <div className="p-10 space-y-6">
              <div>
                <label className={labelClass}>Display Name</label>
                <input
                  value={displayName}
                  onChange={(event) => setDisplayName(event.target.value)}
                  placeholder="e.g. Concierge Supervisor"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>System Name (optional)</label>
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="e.g. concierge_supervisor"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  className={`${inputClass} resize-none`}
                />
              </div>

              {submitError && <p className="text-sm text-red-500">{submitError}</p>}
            </div>

            <div className="px-8 py-6 bg-black/5 dark:bg-white/5 border-t border-white/10 flex justify-end gap-3">
              <button onClick={onClose} className="px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest text-gray-500 hover:text-white transition-colors">
                Discard
              </button>
              <button
                onClick={() => void handleSubmit()}
                disabled={submitting}
                className="px-12 py-4 rounded-2xl bg-gray-900 dark:bg-white text-white dark:text-black text-[10px] font-black uppercase tracking-widest shadow-2xl hover:scale-105 active:scale-95 transition-all flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? 'Creating...' : 'Create Role'} <ArrowRight size={16} strokeWidth={3} />
              </button>
            </div>
          </GlassCard>
        </div>
      </div>
    </>,
    document.body
  );
};

export default CreateHotelRoleModal;
