'use client';


import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { 
  X, Send, Paperclip, Monitor, User, Building2, 
  Clock, ShieldAlert, CheckCircle2, History, 
  AlertCircle, ChevronRight, MessageSquare, 
  FileText, Zap, Edit2, Share2
} from 'lucide-react';
import GlassCard from './ui/GlassCard';
import { useTheme } from '@/providers/ThemeProvider';

interface HelpdeskDetailModalProps {
  isOpen: boolean;
  ticket: any;
  onClose: () => void;
}

const HelpdeskDetailModal: React.FC<HelpdeskDetailModalProps> = ({ isOpen, ticket, onClose }) => {
  const { isDarkMode } = useTheme();
  const [isVisible, setIsVisible] = useState(false);
  const [activeTab, setActiveTab] = useState<'CHAT' | 'NOTES'>('CHAT');

  useEffect(() => {
    if (isOpen) setIsVisible(true);
    else setTimeout(() => setIsVisible(false), 300);
  }, [isOpen]);

  if (!isVisible && !isOpen) return null;

  const messages = [
    { sender: 'Hotel Manager (Lemon Tree)', text: "Our main kiosk in the lobby isn't printing receipts. Guests are complaining. Please help!", time: '09 Feb, 08:00 AM', isMe: false },
    { sender: 'Aditya (Admin)', text: "Hi! I see the alert. Looking into the device telemetry now. Seems like a mechanical jam or empty roll.", time: '09 Feb, 08:12 AM', isMe: true },
    { sender: 'Hotel Manager (Lemon Tree)', text: "I've checked the paper, there's a full roll inside. I've attached a photo of the error screen.", time: '09 Feb, 08:15 AM', isMe: false, attachment: 'IMG_2024.jpg' },
  ];

  return ReactDOM.createPortal(
    <>
      <div 
        className={`fixed inset-0 z-[9998] transition-opacity duration-300 ${isOpen ? 'opacity-100 bg-black/60 backdrop-blur-sm' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />
      
      <div 
        className={`
          fixed inset-y-0 right-0 z-[9999] w-full max-w-3xl 
          transform transition-transform duration-500 cubic-bezier(0.16, 1, 0.3, 1) shadow-2xl
          ${isOpen ? 'translate-x-0' : 'translate-x-full'}
          backdrop-blur-2xl
          ${isDarkMode ? 'bg-surface-dark/95 border-l border-white/10' : 'bg-white/95 border-l border-gray-200'}
        `}
      >
        <div className="h-full flex flex-col relative overflow-hidden">
            
            {/* Header */}
            <div className={`px-8 py-6 border-b shrink-0 flex items-center justify-between ${isDarkMode ? 'border-white/10' : 'border-gray-200/50'}`}>
                <div>
                    <div className="flex items-center gap-3 mb-1">
                        <h2 className="text-xl font-black dark:text-white tracking-tighter">Ticket Investigation</h2>
                        <span className="text-[10px] font-black text-blue-600 dark:text-orange-500 uppercase tracking-widest">{ticket?.id}</span>
                    </div>
                    <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-gray-500">
                        <div className="flex items-center gap-1.5"><Building2 size={12} /> {ticket?.hotel}</div>
                        <div className="flex items-center gap-1.5"><Clock size={12} /> SLA: 4h Remaining</div>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <button className="p-2.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 text-gray-400"><Edit2 size={18} /></button>
                    <button className="p-2.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 text-gray-400"><Share2 size={18} /></button>
                    <div className="w-px h-6 bg-white/10 mx-2"></div>
                    <button onClick={onClose} className="p-2.5 rounded-full hover:bg-white/10 transition-colors text-gray-400"><X size={24} /></button>
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden">
                {/* Main Interaction Area */}
                <div className="flex-1 flex flex-col border-r border-white/5 relative">
                    
                    {/* Interaction Mode Toggle */}
                    <div className="p-4 border-b border-white/5 flex gap-2">
                        <button 
                            onClick={() => setActiveTab('CHAT')}
                            className={`flex-1 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'CHAT' ? 'bg-blue-600 text-white shadow-lg' : 'bg-black/5 dark:bg-white/5 text-gray-500'}`}
                        >
                            Client Conversation
                        </button>
                        <button 
                            onClick={() => setActiveTab('NOTES')}
                            className={`flex-1 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'NOTES' ? 'bg-orange-600 text-white shadow-lg' : 'bg-black/5 dark:bg-white/5 text-gray-500'}`}
                        >
                            Internal Team Notes
                        </button>
                    </div>

                    {/* Thread */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
                        {activeTab === 'CHAT' ? (
                            messages.map((m, i) => (
                                <div key={i} className={`flex flex-col ${m.isMe ? 'items-end' : 'items-start'}`}>
                                    <div className="flex items-center gap-2 mb-1.5 px-2">
                                        <span className="text-[9px] font-black uppercase tracking-widest text-gray-500">{m.sender}</span>
                                        <span className="text-[8px] font-bold text-gray-400">{m.time}</span>
                                    </div>
                                    <div className={`
                                        max-w-[85%] p-4 rounded-3xl text-sm font-medium leading-relaxed
                                        ${m.isMe 
                                            ? 'bg-blue-600 text-white rounded-tr-none shadow-xl shadow-blue-900/20' 
                                            : 'bg-black/5 dark:bg-white/5 dark:text-gray-200 border border-white/5 rounded-tl-none'
                                        }
                                    `}>
                                        {m.text}
                                        {m.attachment && (
                                            <div className="mt-4 p-3 rounded-2xl bg-black/20 flex items-center gap-3 border border-white/10 cursor-pointer hover:bg-black/30 transition-all">
                                                <FileText size={18} />
                                                <div className="flex-1">
                                                    <p className="text-[10px] font-black uppercase tracking-tighter">{m.attachment}</p>
                                                    <p className="text-[9px] opacity-60">2.4 MB â€¢ Click to preview</p>
                                                </div>
                                                <Zap size={14} />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="space-y-4">
                                <div className="p-4 rounded-2xl bg-orange-500/5 border border-orange-500/20 text-[11px] font-bold text-orange-500 flex gap-3">
                                    <AlertCircle size={16} className="shrink-0" />
                                    Internal notes are NOT visible to the hotel manager.
                                </div>
                                <div className="p-5 rounded-2xl bg-black/5 dark:bg-white/5 border border-white/5">
                                    <div className="flex justify-between items-center mb-3">
                                        <span className="text-[9px] font-black uppercase text-gray-500">System Log â€¢ 09 Feb 08:05 AM</span>
                                    </div>
                                    <p className="text-sm font-medium dark:text-gray-300 italic">
                                        Device health check triggered. Printer status changed to 'FAULT'. Voltages nominal. Motor stall detected.
                                    </p>
                                </div>
                                <div className="p-5 rounded-2xl bg-black/5 dark:bg-white/5 border border-white/5">
                                    <div className="flex justify-between items-center mb-3">
                                        <span className="text-[9px] font-black uppercase text-gray-500">Aditya (Admin) â€¢ 09 Feb 08:20 AM</span>
                                    </div>
                                    <p className="text-sm font-medium dark:text-gray-300">
                                        Spoke to on-site maintenance. They found a loose cable. Asked them to plug back in and reboot.
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Footer Input */}
                    <div className="p-6 border-t border-white/5">
                        <div className="relative">
                            <textarea 
                                rows={2}
                                placeholder={activeTab === 'CHAT' ? "Type message to hotel..." : "Add internal observation..."}
                                className={`w-full bg-black/5 dark:bg-white/5 rounded-2xl py-4 pl-4 pr-16 text-sm dark:text-white border border-white/5 focus:outline-none focus:border-blue-500/50 resize-none transition-all`}
                            />
                            <div className="absolute right-3 bottom-3 flex gap-1">
                                <button className="p-2.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 text-gray-500 transition-all"><Paperclip size={18} /></button>
                                <button className={`p-2.5 rounded-xl text-white shadow-lg transition-all ${activeTab === 'CHAT' ? 'bg-blue-600' : 'bg-orange-600'}`}><Send size={18} /></button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sidebar Context Area */}
                <div className="w-72 overflow-y-auto p-6 bg-black/10 dark:bg-white/[0.02] border-l border-white/5 space-y-8 custom-scrollbar">
                    
                    {/* Status Summary */}
                    <div>
                         <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 mb-4">Ticket Status</h3>
                         <div className="space-y-4">
                             <div className="p-4 rounded-2xl bg-blue-600 text-white shadow-xl shadow-blue-900/20">
                                 <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-1">State</p>
                                 <h4 className="text-sm font-black">{ticket?.status}</h4>
                             </div>
                             <div className="p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-white/5">
                                 <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-1">Priority</p>
                                 <h4 className={`text-sm font-black ${ticket?.priority === 'Critical' ? 'text-red-500' : 'dark:text-white'}`}>{ticket?.priority}</h4>
                             </div>
                         </div>
                    </div>

                    {/* Linked Asset */}
                    {ticket?.linkedKiosk && (
                        <div>
                            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 mb-4">Linked Infrastructure</h3>
                            <div className="p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-white/5 flex items-center gap-4 group cursor-pointer hover:border-blue-500/30 transition-all">
                                <div className="p-2 rounded-xl bg-blue-500/10 text-blue-500"><Monitor size={20} /></div>
                                <div className="flex-1">
                                    <h4 className="text-xs font-black dark:text-white">{ticket.linkedKiosk}</h4>
                                    <p className="text-[9px] font-bold text-gray-500 uppercase">Hardware ID</p>
                                </div>
                                <ChevronRight size={14} className="text-gray-500 group-hover:translate-x-1 transition-transform" />
                            </div>
                        </div>
                    )}

                    {/* Assignment */}
                    <div>
                         <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 mb-4">Assigned To</h3>
                         <div className="flex items-center gap-3 p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-white/5">
                             <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-600 font-black">
                                 {ticket?.assignedTo !== 'Unassigned' ? ticket?.assignedTo.split(' ').map((n:any) => n[0]).join('') : '?'}
                             </div>
                             <div>
                                 <h4 className="text-xs font-black dark:text-white">{ticket?.assignedTo}</h4>
                                 <p className="text-[9px] font-bold text-gray-500 uppercase">Support Engineer</p>
                             </div>
                         </div>
                         <button className="w-full mt-3 py-2 rounded-xl border border-white/5 text-[9px] font-black uppercase tracking-widest text-gray-500 hover:text-white transition-all">Reassign Owner</button>
                    </div>

                    {/* Close Control */}
                    <div className="pt-4 border-t border-white/5">
                         <button className="w-full py-3 rounded-2xl bg-emerald-600 text-white text-[10px] font-black uppercase tracking-widest shadow-xl shadow-emerald-900/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2">
                            <CheckCircle2 size={16} /> Mark as Resolved
                         </button>
                    </div>

                </div>
            </div>
            
        </div>
      </div>
    </>
  , document.body);
};

export default HelpdeskDetailModal;
