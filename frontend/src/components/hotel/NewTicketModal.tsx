'use client';

import React, { useState } from 'react';
import ReactDOM from 'react-dom';
import { X, Send, Camera, Info, ChevronDown, Plus } from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';
import { useTheme } from '@/providers/ThemeProvider';

interface NewTicketModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit?: (payload: {
    subject: string;
    description: string;
    priority: 'low' | 'medium' | 'high' | 'critical';
  }) => Promise<void> | void;
  submitting?: boolean;
}

const NewTicketModal: React.FC<NewTicketModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  submitting = false
}) => {
  const { isDarkMode } = useTheme();
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high' | 'critical'>('medium');
  const [submitError, setSubmitError] = useState<string | null>(null);

  if (!isOpen) return null;

  const inputClass = `w-full px-4 py-3.5 rounded-2xl outline-none transition-all duration-200 text-sm font-bold border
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
    if (!subject.trim() || !description.trim()) {
      setSubmitError('Subject and description are required.');
      return;
    }

    try {
      if (onSubmit) {
        await onSubmit({
          subject: subject.trim(),
          description: description.trim(),
          priority
        });
      }
      setSubject('');
      setDescription('');
      setPriority('medium');
      onClose();
    } catch (err: unknown) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to create ticket');
    }
  };

  return ReactDOM.createPortal(
    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
      <div className="relative w-full max-w-2xl transform transition-all duration-500 animate-in zoom-in-95 slide-in-from-bottom-4">
        <GlassCard noPadding className="shadow-2xl overflow-hidden border-white/10">
          <div className="px-8 py-6 border-b border-white/10 flex justify-between items-center bg-black/5">
            <div>
              <h2 className="text-xl font-black dark:text-white tracking-tighter uppercase">Request Platform Support</h2>
              <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest mt-1">Issue Ticket Intake</p>
            </div>
            <button onClick={onClose} className="p-2.5 rounded-full hover:bg-white/10 transition-colors text-gray-400">
              <X size={20} />
            </button>
          </div>

          <div className="p-8 space-y-8">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className={labelClass}>Issue Category</label>
                <div className="relative">
                  <select className={`${inputClass} appearance-none pr-10`}>
                    <option>Hardware (Kiosk/Scanner)</option>
                    <option>Software (Bug/Logic)</option>
                    <option>Billing (Invoice/Payment)</option>
                    <option>General Support</option>
                  </select>
                  <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
                </div>
              </div>

              <div>
                <label className={labelClass}>Operational Priority</label>
                <div className="relative">
                  <select
                    value={priority}
                    onChange={(event) => setPriority(event.target.value as 'low' | 'medium' | 'high' | 'critical')}
                    className={`${inputClass} appearance-none pr-10`}
                  >
                    <option value="low" className="text-gray-500">Low</option>
                    <option value="medium" className="text-blue-500">Medium</option>
                    <option value="high" className="text-orange-500">High</option>
                    <option value="critical" className="text-red-500">Critical</option>
                  </select>
                  <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
                </div>
              </div>

              <div className="col-span-2">
                <label className={labelClass}>Subject Summary</label>
                <input
                  type="text"
                  value={subject}
                  onChange={(event) => setSubject(event.target.value)}
                  placeholder="e.g. Kiosk touchscreen unresponsive in Lobby 2"
                  className={inputClass}
                />
              </div>

              <div className="col-span-2">
                <label className={labelClass}>Issue Description</label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Describe exactly what happened and when..."
                  className={inputClass}
                />
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white/5 border border-dashed border-white/10 flex items-center justify-between group cursor-pointer hover:bg-white/10 transition-all">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-black/20 text-gray-500 group-hover:text-white transition-colors">
                  <Camera size={24} />
                </div>
                <div>
                  <p className="text-sm font-black dark:text-white">Attach Evidence</p>
                  <p className="text-[10px] font-bold text-gray-500 uppercase tracking-tighter">Photos or error logs (Max 10MB)</p>
                </div>
              </div>
              <Plus size={20} className="text-gray-500" />
            </div>
          </div>

          {submitError && <p className="px-8 pb-2 text-sm text-red-500">{submitError}</p>}

          <div className="p-8 bg-black/5 dark:bg-white/5 border-t border-white/10 flex justify-between items-center">
            <div className="flex items-center gap-2 text-emerald-500">
              <Info size={14} />
              <span className="text-[10px] font-black uppercase tracking-tight">Our team responds within 60 mins</span>
            </div>
            <div className="flex gap-3">
              <button onClick={onClose} className="px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest text-gray-500 hover:text-white transition-colors">
                Discard
              </button>
              <button
                onClick={() => void handleSubmit()}
                disabled={submitting}
                className="px-10 py-4 rounded-2xl bg-blue-600 text-white text-[10px] font-black uppercase tracking-widest shadow-xl flex items-center gap-3 hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send size={18} /> {submitting ? 'Submitting...' : 'Initialize Ticket'}
              </button>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>,
    document.body
  );
};

export default NewTicketModal;
