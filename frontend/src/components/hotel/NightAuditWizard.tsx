'use client';


import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { 
  X, ChevronRight, ChevronLeft, ShieldCheck, 
  IndianRupee, CheckCircle2, AlertCircle, 
  History, Search, Clock, FileText, Database,
  TrendingUp, Fingerprint, ShieldAlert, Scan,
  ArrowRight, Zap, DoorOpen, Users
} from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';
import { useTheme } from '@/providers/ThemeProvider';

interface NightAuditWizardProps {
  isOpen: boolean;
  onClose: () => void;
}

const NightAuditWizard: React.FC<NightAuditWizardProps> = ({ isOpen, onClose }) => {
  const { isDarkMode } = useTheme();
  const [step, setStep] = useState(1);
  const [isScanning, setIsScanning] = useState(false);
  const totalSteps = 4;

  const handleNext = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      setStep(step + 1);
    }, 1500);
  };

  if (!isOpen) return null;

  const labelClass = `block text-[10px] font-black uppercase tracking-widest mb-3 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`;

  return ReactDOM.createPortal(
    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
      <div className="relative w-full max-w-4xl transform transition-all duration-500 animate-in zoom-in-95 slide-in-from-bottom-4">
        <GlassCard noPadding className="shadow-[0_40px_100px_rgba(0,0,0,0.8)] overflow-hidden border-white/10 flex h-[700px]">
          
          {/* Sidebar Progress */}
          <div className="w-64 bg-black/40 border-r border-white/5 p-8 flex flex-col justify-between">
            <div className="space-y-8">
              <div>
                <h2 className="text-xl font-black dark:text-white tracking-tighter uppercase leading-none">Night Audit</h2>
                <p className="text-[10px] font-bold text-gray-500 uppercase mt-1">Day Close Terminal</p>
              </div>
              <div className="space-y-6">
                {[
                  { id: 1, label: 'Occupancy Check', icon: DoorOpen },
                  { id: 2, label: 'Compliance Scrub', icon: ShieldAlert },
                  { id: 3, label: 'Revenue Settlement', icon: IndianRupee },
                  { id: 4, label: 'Roll Business Day', icon: Zap },
                ].map((s) => (
                  <div key={s.id} className={`flex items-center gap-4 transition-all ${step === s.id ? 'opacity-100 scale-105' : 'opacity-40 grayscale'}`}>
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${step === s.id ? 'bg-orange-500 text-white shadow-lg shadow-orange-900/40' : 'bg-white/5 text-gray-400'}`}>
                      <s.icon size={16} />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest dark:text-gray-300">{s.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-orange-500/5 border border-orange-500/20 text-center">
              <p className="text-[9px] font-black text-orange-500 uppercase">Shift Lock Active</p>
              <p className="text-[8px] font-medium text-gray-500 mt-1 uppercase tracking-tighter">Terminal ID: DESK-AUDIT-01</p>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 flex flex-col bg-black/20 relative overflow-hidden">
            
            {/* Header */}
            <div className="px-10 py-6 border-b border-white/5 flex justify-between items-center bg-black/5">
                <div className="flex items-center gap-3">
                   <div className="w-2 h-2 rounded-full bg-orange-500 animate-pulse"></div>
                   <span className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Cross-referencing databases...</span>
                </div>
                <button onClick={onClose} className="p-2.5 rounded-full hover:bg-white/10 transition-colors text-gray-500"><X size={20} /></button>
            </div>

            {/* Scanning Overlay */}
            {isScanning && (
              <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
                <div className="relative w-48 h-48 mb-8">
                   <div className="absolute inset-0 border-4 border-orange-500/20 rounded-full animate-[ping_2s_infinite]"></div>
                   <div className="absolute inset-0 border-4 border-orange-500 rounded-full animate-pulse flex items-center justify-center">
                      <Scan size={48} className="text-orange-500" />
                   </div>
                </div>
                <h4 className="text-sm font-black dark:text-white uppercase tracking-widest animate-pulse">Analyzing Transaction Signatures</h4>
              </div>
            )}

            <div className="flex-1 overflow-y-auto p-10 custom-scrollbar">
              
              {step === 1 && (
                <div className="space-y-10 animate-in slide-in-from-right-4 duration-500">
                  <div>
                    <h3 className="text-2xl font-black dark:text-white uppercase tracking-tighter mb-2">Inventory Reconciliation</h3>
                    <p className="text-xs text-gray-500 font-medium">Comparing Physical Room Status vs Logical Guest Status.</p>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div className="p-6 rounded-[2rem] bg-black/20 border border-white/5 space-y-4">
                       <div className="flex justify-between items-center text-[10px] font-black text-gray-500 uppercase tracking-widest">
                          <span>Physical Occupancy</span>
                          <span className="text-emerald-500">Manual Entry Log</span>
                       </div>
                       <div className="text-3xl font-black dark:text-white">94 Rooms</div>
                    </div>
                    <div className="p-6 rounded-[2rem] bg-black/20 border border-white/5 space-y-4">
                       <div className="flex justify-between items-center text-[10px] font-black text-gray-500 uppercase tracking-widest">
                          <span>Logical Registry</span>
                          <span className="text-blue-500">System Book</span>
                       </div>
                       <div className="text-3xl font-black dark:text-white">94 Check-Ins</div>
                    </div>
                  </div>

                  <div className="p-6 rounded-[2rem] bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-6 animate-in zoom-in-95 delay-300 fill-mode-both">
                     <div className="w-14 h-14 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-900/30">
                        <CheckCircle2 size={32} />
                     </div>
                     <div>
                        <h4 className="text-sm font-black text-emerald-500 uppercase tracking-tighter">Inventory Matched</h4>
                        <p className="text-xs font-medium text-gray-500">No "Ghost Bookings" or unaccounted physical stays detected.</p>
                     </div>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-10 animate-in slide-in-from-right-4 duration-500">
                  <div>
                    <h3 className="text-2xl font-black dark:text-white uppercase tracking-tighter mb-2">Compliance Forensic</h3>
                    <p className="text-xs text-gray-500 font-medium">Scrubbing Guest Registry for incomplete KYC in-house.</p>
                  </div>

                  <div className="space-y-4">
                     <div className="flex items-center justify-between p-6 rounded-[2rem] border-2 border-red-500/50 bg-red-500/5 animate-pulse">
                        <div className="flex items-center gap-6">
                           <div className="w-12 h-12 rounded-2xl bg-red-600 text-white flex items-center justify-center shadow-lg shadow-red-900/40">
                              <ShieldAlert size={28} />
                           </div>
                           <div>
                              <p className="text-[10px] font-black text-red-500 uppercase tracking-widest mb-1">Critical Failure</p>
                              <h4 className="text-sm font-black dark:text-white leading-none">James Mitchell (Room 608) â€” Foreign National</h4>
                           </div>
                        </div>
                        <div className="text-right">
                           <p className="text-[10px] font-black text-gray-500 uppercase">C-Form Deadline</p>
                           <p className="text-sm font-black text-red-500 uppercase">Overdue by 4h 22m</p>
                        </div>
                     </div>

                     <div className="p-6 rounded-[2rem] bg-black/20 border border-white/5 opacity-50">
                        <div className="flex items-center gap-6">
                           <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                              <Check size={20} strokeWidth={4} />
                           </div>
                           <p className="text-xs font-black dark:text-gray-300 uppercase">All other in-house guests (93) verified.</p>
                        </div>
                     </div>
                  </div>

                  <div className="p-6 rounded-[2rem] bg-orange-500/10 border border-orange-500/20">
                     <label className={labelClass}>Auditor's Compliance Override Note</label>
                     <textarea className="w-full bg-black/20 border-none rounded-2xl p-4 text-xs font-medium dark:text-white focus:outline-none resize-none" rows={3} placeholder="Explain why this gap persists for the Manager's review..." />
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-10 animate-in slide-in-from-right-4 duration-500">
                  <div>
                    <h3 className="text-2xl font-black dark:text-white uppercase tracking-tighter mb-2">Revenue Settlement</h3>
                    <p className="text-xs text-gray-500 font-medium">Auditing Daily Invoices vs Rate Inventory Rack Rates.</p>
                  </div>

                  <div className="rounded-[2.5rem] border border-white/5 overflow-hidden">
                     <table className="w-full text-left text-[11px]">
                        <thead className="bg-black/40 dark:text-gray-500 font-black uppercase tracking-widest">
                           <tr>
                              <th className="px-8 py-4">Ref/Room</th>
                              <th className="px-8 py-4">Billed Rate</th>
                              <th className="px-8 py-4">Inventory Rate</th>
                              <th className="px-8 py-4 text-right pr-8">Audit Integrity</th>
                           </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                           <tr>
                              <td className="px-8 py-5 font-black dark:text-white">INV-887 (#305)</td>
                              <td className="px-8 py-5 text-gray-400 font-bold">â‚¹5,500.00</td>
                              <td className="px-8 py-5 text-gray-400 font-bold">â‚¹5,500.00</td>
                              <td className="px-8 py-5 text-right pr-8 text-emerald-500 font-black uppercase tracking-widest">Matched</td>
                           </tr>
                           <tr className="bg-orange-500/5">
                              <td className="px-8 py-5 font-black dark:text-white">INV-888 (#608)</td>
                              <td className="px-8 py-5 text-orange-500 font-black">â‚¹8,200.00</td>
                              <td className="px-8 py-5 text-gray-400 font-bold">â‚¹9,000.00</td>
                              <td className="px-8 py-5 text-right pr-8">
                                 <div className="flex flex-col items-end">
                                    <span className="text-orange-500 font-black uppercase tracking-widest">Manual Discount</span>
                                    <span className="text-[8px] text-gray-500 font-bold">Ref: GM-APPROVAL-982</span>
                                 </div>
                              </td>
                           </tr>
                        </tbody>
                     </table>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                     <div className="p-6 rounded-[2rem] bg-black/20 border border-white/5">
                        <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest mb-2">Daily Gross POS</p>
                        <h4 className="text-2xl font-black dark:text-white tracking-tighter">â‚¹42,560.00</h4>
                     </div>
                     <div className="p-6 rounded-[2rem] bg-black/20 border border-white/5">
                        <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest mb-2">Settled via Terminal</p>
                        <h4 className="text-2xl font-black text-emerald-500 tracking-tighter">â‚¹42,560.00</h4>
                     </div>
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-10 animate-in slide-in-from-right-4 duration-500 text-center">
                   <div className="w-24 h-24 rounded-[2.5rem] bg-orange-500 text-white flex items-center justify-center mx-auto shadow-2xl shadow-orange-900/40 border-4 border-white/20 animate-bounce">
                      <Zap size={48} fill="currentColor" />
                   </div>
                   <div>
                      <h3 className="text-3xl font-black dark:text-white uppercase tracking-tighter">Final Commitment</h3>
                      <p className="text-sm text-gray-500 font-medium max-w-sm mx-auto mt-2 leading-relaxed">
                        Committing these results will seal the ledger for **Feb 10, 2026** and transition all active registries to the next business date.
                      </p>
                   </div>

                   <div className="max-w-md mx-auto space-y-4">
                      <div className="flex items-center gap-4 p-5 rounded-[1.5rem] bg-black/20 border border-white/5 text-left">
                         <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-500"><History size={20} /></div>
                         <div>
                            <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-0.5">Signature Required</p>
                            <p className="text-xs font-black dark:text-white uppercase">Arjun V. (Night Auditor)</p>
                         </div>
                      </div>
                      
                      <div className="p-5 rounded-[1.5rem] bg-blue-500/10 border border-blue-500/20 text-left flex gap-4">
                         <Database size={24} className="text-blue-500 shrink-0" />
                         <p className="text-[10px] font-medium text-gray-500 leading-relaxed uppercase">
                           A copy of the **Consolidated Audit Report (CAR)** will be transmitted to the Hotel Group HQ immediately.
                         </p>
                      </div>
                   </div>
                </div>
              )}

            </div>

            {/* Footer Navigation */}
            <div className="px-10 py-8 border-t border-white/5 flex justify-between items-center bg-black/5">
                <button 
                  disabled={step === 1} 
                  onClick={() => setStep(step - 1)} 
                  className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-500 hover:text-white disabled:opacity-0 transition-all"
                >
                  <ChevronLeft size={16} strokeWidth={3} /> Verification Re-Check
                </button>
                <div className="flex gap-4">
                  <button onClick={onClose} className="px-8 py-3 rounded-xl text-[10px] font-black uppercase text-gray-500 hover:text-white">Discard Audit</button>
                  <button 
                    onClick={step === totalSteps ? onClose : handleNext} 
                    className="flex items-center gap-3 bg-gray-900 dark:bg-white text-white dark:text-black px-12 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-2xl hover:scale-105 active:scale-95 transition-all"
                  >
                    {step === totalSteps ? 'Final Commitment: Close Day' : 'Proceed to next check'}
                    <ArrowRight size={16} strokeWidth={3} />
                  </button>
                </div>
            </div>

          </div>
        </GlassCard>
      </div>
    </div>,
    document.body
  );
};

const Check = ({ size, className, strokeWidth = 2 }: any) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth={strokeWidth} 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);

export default NightAuditWizard;
