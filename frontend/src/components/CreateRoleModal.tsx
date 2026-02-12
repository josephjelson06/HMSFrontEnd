'use client';


import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { X, Shield, ShieldCheck, Zap, Info } from 'lucide-react';
import GlassCard from './ui/GlassCard';
import { useTheme } from '@/providers/ThemeProvider';

interface CreateRoleModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CreateRoleModal: React.FC<CreateRoleModalProps> = ({ isOpen, onClose }) => {
  const { isDarkMode } = useTheme();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (isOpen) setIsVisible(true);
    else setTimeout(() => setIsVisible(false), 300);
  }, [isOpen]);

  if (!isVisible && !isOpen) return null;

  const inputClass = `w-full px-4 py-3 rounded-xl outline-none transition-all duration-200 text-sm font-bold border
    ${isDarkMode 
      ? 'bg-black/40 border-white/10 text-white placeholder-gray-500 focus:border-orange-500/50' 
      : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400 focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/10'
    }`;
    
  const labelClass = `block text-[10px] font-black uppercase tracking-widest mb-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`;

  return ReactDOM.createPortal(
    <>
      <div 
        className={`fixed inset-0 z-[9998] transition-opacity duration-300 ${isOpen ? 'opacity-100 bg-black/60 backdrop-blur-sm' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />
      <div className={`fixed inset-0 z-[9999] flex items-center justify-center p-4 pointer-events-none`}>
        <div className={`w-full max-w-xl transform transition-all duration-300 pointer-events-auto ${isOpen ? 'scale-100 opacity-100 translate-y-0' : 'scale-95 opacity-0 translate-y-4'}`}>
          <GlassCard noPadding className="shadow-2xl overflow-hidden">
            <div className="p-8 border-b border-white/10 flex justify-between items-center bg-blue-600/5 dark:bg-orange-500/5">
              <div>
                <h2 className="text-2xl font-black dark:text-white tracking-tighter">Define Custom Role</h2>
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mt-1">Build granular permission sets</p>
              </div>
              <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10 text-gray-400">
                <X size={20} />
              </button>
            </div>
            
            <div className="p-8 space-y-6">
              <div>
                <label className={labelClass}>Role Designation Name *</label>
                <input type="text" placeholder="e.g. Auditor, Regional Manager" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Internal Description</label>
                <textarea rows={2} className={inputClass} placeholder="Explain the purpose of this role..." />
              </div>

              <div className="p-6 rounded-3xl bg-black/5 dark:bg-white/5 border border-dashed border-white/10">
                <div className="flex items-center gap-3 mb-4">
                  <ShieldCheck size={20} className="text-blue-500 dark:text-orange-500" />
                  <h3 className="text-sm font-black dark:text-white uppercase tracking-tighter">Permission Initialization</h3>
                </div>
                <p className="text-xs text-gray-500 mb-6 font-medium leading-relaxed">
                  After creating the role profile, you will be redirected to the Master Permission Grid to toggle specific module entitlements.
                </p>
                <div className="flex items-center gap-3 p-4 rounded-2xl bg-white/5 border border-white/5">
                    <Info size={16} className="text-blue-500" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">RBAC Inheritance is disabled for custom roles.</span>
                </div>
              </div>
            </div>

            <div className="p-8 bg-black/5 dark:bg-white/5 border-t border-white/10 flex justify-end gap-3">
               <button onClick={onClose} className="px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest text-gray-500 hover:text-white transition-all">
                Discard
              </button>
              <button className="px-8 py-3 rounded-xl bg-gray-900 dark:bg-white text-white dark:text-black text-xs font-black uppercase tracking-widest shadow-xl hover:scale-105 transition-all flex items-center gap-2">
                <Zap size={16} fill="currentColor" />
                Initialize Role
              </button>
            </div>
          </GlassCard>
        </div>
      </div>
    </>
  , document.body);
};

export default CreateRoleModal;
