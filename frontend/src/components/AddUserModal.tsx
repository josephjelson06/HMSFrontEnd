'use client';


import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { X, User, Mail, Phone, Shield, CheckCircle2, Send, AlertCircle } from 'lucide-react';
import GlassCard from './ui/GlassCard';
import { useTheme } from '@/providers/ThemeProvider';

interface AddUserModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const AddUserModal: React.FC<AddUserModalProps> = ({ isOpen, onClose }) => {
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
        <div className={`w-full max-w-lg transform transition-all duration-300 pointer-events-auto ${isOpen ? 'scale-100 opacity-100 translate-y-0' : 'scale-95 opacity-0 translate-y-4'}`}>
          <GlassCard noPadding className="shadow-2xl overflow-hidden">
            <div className="p-8 border-b border-white/10 flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-black dark:text-white tracking-tighter">Invite Team Member</h2>
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mt-1">Add new staff to the ATC Platform</p>
              </div>
              <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10 text-gray-400">
                <X size={20} />
              </button>
            </div>
            
            <div className="p-8 space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="col-span-2">
                  <label className={labelClass}>Full Legal Name *</label>
                  <div className="relative">
                    <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                    <input type="text" placeholder="e.g. Aditya Sharma" className={`${inputClass} pl-11`} />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Email Address *</label>
                  <div className="relative">
                    <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                    <input type="email" placeholder="staff@atc.com" className={`${inputClass} pl-11`} />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Mobile Number *</label>
                  <div className="relative">
                    <Phone size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                    <input type="tel" placeholder="+91 99999 00000" className={`${inputClass} pl-11`} />
                  </div>
                </div>
                <div className="col-span-2">
                  <label className={labelClass}>Assign RBAC Role *</label>
                  <div className="relative">
                    <Shield size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
                    <select className={`${inputClass} pl-11 appearance-none cursor-pointer`}>
                      <option>Finance</option>
                      <option>Operations</option>
                      <option>Support</option>
                      <option>Super Admin</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Added AlertCircle to imports from lucide-react to fix missing name error */}
              <div className="p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-white/5 flex gap-3">
                <AlertCircle size={18} className="text-amber-500 shrink-0" />
                <p className="text-[11px] font-medium text-gray-500 leading-relaxed">
                  The user will receive a magic link via email to set their own password and activate their session.
                </p>
              </div>
            </div>

            <div className="p-8 bg-black/5 dark:bg-white/5 border-t border-white/10 flex justify-end gap-3">
               <button onClick={onClose} className="px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest text-gray-500 hover:text-white transition-all">
                Cancel
              </button>
              <button className="px-8 py-3 rounded-xl bg-blue-600 dark:bg-orange-500 text-white text-xs font-black uppercase tracking-widest shadow-xl hover:scale-105 transition-all flex items-center gap-2">
                <Send size={16} />
                Send Invite Link
              </button>
            </div>
          </GlassCard>
        </div>
      </div>
    </>
  , document.body);
};

export default AddUserModal;
