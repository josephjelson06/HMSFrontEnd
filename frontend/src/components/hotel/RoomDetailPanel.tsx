'use client';

import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { 
  X, DoorOpen, Brush, Wrench, Ban, User, 
  Calendar, Clock, CheckCircle2, History,
  ShieldAlert, UserPlus, AlertCircle, Edit3,
  MapPin, Bed, Snowflake, Wind, Landmark,
  Activity, ChevronRight
} from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';
import { useTheme } from '@/providers/ThemeProvider';
import { Room, RoomStatus } from './RoomManagement';

interface RoomDetailPanelProps {
  isOpen: boolean;
  room: Room | null;
  onClose: () => void;
  onUpdateRoom?: (room: Room, payload: Record<string, unknown>) => Promise<void>;
}

const RoomDetailPanel: React.FC<RoomDetailPanelProps> = ({ isOpen, room, onClose, onUpdateRoom }) => {
  const { isDarkMode } = useTheme();
  const [isVisible, setIsVisible] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<RoomStatus>('CLEAN_VACANT');
  const [selectedHousekeeper, setSelectedHousekeeper] = useState('');
  const [dndActive, setDndActive] = useState(false);
  const [savingAction, setSavingAction] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setIsVisible(true);
      setSelectedStatus(room?.status ?? 'CLEAN_VACANT');
      setSelectedHousekeeper(room?.housekeeper ?? 'Unassigned');
      setDndActive(Boolean(room?.isDND));
      setActionError(null);
    } else {
      setTimeout(() => setIsVisible(false), 300);
    }
  }, [isOpen, room]);

  if (!isVisible && !isOpen) return null;

  const runUpdate = async (payload: Record<string, unknown>, optimistic?: () => void) => {
    if (!room || !onUpdateRoom) return;
    setSavingAction(true);
    setActionError(null);
    optimistic?.();
    try {
      await onUpdateRoom(room, payload);
    } catch (error: unknown) {
      setActionError(error instanceof Error ? error.message : 'Failed to update room');
    } finally {
      setSavingAction(false);
    }
  };

  const FeatureChip = ({ icon: Icon, label }: any) => (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-black/5 dark:bg-white/5 border border-white/5">
        <Icon size={14} className="text-gray-500" />
        <span className="text-[10px] font-black uppercase tracking-widest text-gray-500 dark:text-gray-300">{label}</span>
    </div>
  );

  return ReactDOM.createPortal(
    <>
      <div 
        className={`fixed inset-0 z-[9998] transition-opacity duration-300 ${isOpen ? 'opacity-100 bg-black/60 backdrop-blur-sm' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />
      
      <div 
        className={`
          fixed inset-y-0 right-0 z-[9999] w-full max-w-2xl 
          transform transition-transform duration-500 cubic-bezier(0.16, 1, 0.3, 1) shadow-2xl
          ${isOpen ? 'translate-x-0' : 'translate-x-full'}
          backdrop-blur-2xl
          ${isDarkMode ? 'bg-surface-dark/95 border-l border-white/10' : 'bg-white/95 border-l border-gray-200'}
        `}
      >
        <div className="h-full flex flex-col relative overflow-hidden">
            
            {/* 1. Header Area */}
            <div className={`px-8 py-8 border-b shrink-0 flex items-center justify-between ${isDarkMode ? 'border-white/10' : 'border-gray-200/50'} bg-black/5`}>
                <div className="flex items-center gap-6">
                    <div className="w-16 h-16 rounded-[1.5rem] bg-blue-600 dark:bg-orange-500 flex items-center justify-center text-white shadow-2xl">
                        <DoorOpen size={32} />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-1">Room Inventory</p>
                        <h2 className="text-3xl font-black dark:text-white tracking-tighter uppercase">Room #{room?.id}</h2>
                    </div>
                </div>
                <button onClick={onClose} className="p-3 rounded-full hover:bg-white/10 transition-colors text-gray-400"><X size={28} /></button>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-10 custom-scrollbar">
                
                {/* 2. Room Profile */}
                <section>
                    <h3 className="text-xs font-black uppercase tracking-[0.2em] text-gray-500 mb-6 flex items-center gap-2">
                        <MapPin size={14} /> Property Metadata
                    </h3>
                    <div className="p-8 rounded-[2.5rem] bg-black/5 dark:bg-white/[0.02] border border-white/5 space-y-8">
                        <div className="grid grid-cols-2 gap-8">
                            <div>
                                <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest mb-1">Room Category</p>
                                <p className="text-sm font-black dark:text-white">{room?.category}</p>
                            </div>
                            <div>
                                <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest mb-1">Location</p>
                                <p className="text-sm font-black dark:text-white">Floor {room?.floor} â€¢ North Wing</p>
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                             <FeatureChip icon={Bed} label="King Bed" />
                             <FeatureChip icon={Snowflake} label="Central AC" />
                             <FeatureChip icon={Wind} label="Balcony" />
                             <FeatureChip icon={Landmark} label="City View" />
                        </div>
                        <div className="pt-6 border-t border-white/5 flex justify-between items-center">
                             <div>
                                 <p className="text-[9px] font-black text-gray-500 uppercase">Standard Rack Rate</p>
                                 <p className="text-xl font-black dark:text-white">â‚¹5,500 <span className="text-xs font-bold text-gray-500">/ night</span></p>
                             </div>
                             <button className="p-3 rounded-xl bg-white/5 border border-white/10 text-gray-500 hover:text-white transition-all"><Edit3 size={18} /></button>
                        </div>
                    </div>
                </section>

                {/* 3. Current Operational Status */}
                <section className="space-y-6">
                    <h3 className="text-xs font-black uppercase tracking-[0.2em] text-gray-500 mb-6 flex items-center gap-2">
                        <Activity size={14} /> Live Controls
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Housekeeping Toggle */}
                        <div className="space-y-4">
                            <label className="text-[10px] font-black uppercase text-gray-500 tracking-widest">Housekeeping Status</label>
                            <select 
                                className="w-full bg-black/5 dark:bg-white/5 border border-white/5 rounded-2xl px-5 py-4 text-sm font-black dark:text-white focus:outline-none focus:border-blue-500/50 appearance-none"
                                value={selectedStatus}
                                onChange={(event) => {
                                  const value = event.target.value as RoomStatus;
                                  setSelectedStatus(value);
                                  void runUpdate({ status: value });
                                }}
                            >
                                <option value="CLEAN_VACANT">CLEAN & VACANT</option>
                                <option value="DIRTY_VACANT">DIRTY & VACANT</option>
                                <option value="CLEAN_OCCUPIED">CLEAN & OCCUPIED</option>
                                <option value="DIRTY_OCCUPIED">DIRTY & OCCUPIED</option>
                            </select>
                        </div>

                        {/* Staff Assignment */}
                        <div className="space-y-4">
                            <label className="text-[10px] font-black uppercase text-gray-500 tracking-widest">Assigned Housekeeper</label>
                            <div className="relative group">
                                <UserPlus size={16} className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-blue-500" />
                                <select
                                    value={selectedHousekeeper}
                                    onChange={(event) => setSelectedHousekeeper(event.target.value)}
                                    className="w-full bg-black/5 dark:bg-white/5 border border-white/5 rounded-2xl pl-12 pr-5 py-4 text-sm font-black dark:text-white focus:outline-none focus:border-blue-500/50 appearance-none"
                                >
                                    <option>{selectedHousekeeper || 'Unassigned'}</option>
                                    <option>Suresh K.</option>
                                    <option>Meera L.</option>
                                    <option>Rahul V.</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Secondary Toggles */}
                    <div className="grid grid-cols-2 gap-4">
                        <button
                          onClick={() =>
                            void runUpdate(
                              { is_dnd: !dndActive },
                              () => setDndActive((value) => !value)
                            )
                          }
                          className={`flex items-center justify-between p-5 rounded-2xl border transition-all ${dndActive ? 'bg-red-500/10 border-red-500/20 text-red-500' : 'bg-black/5 border-white/5 text-gray-500'}`}
                        >
                            <div className="flex items-center gap-3">
                                <Ban size={18} />
                                <span className="text-[10px] font-black uppercase tracking-widest">DND Active</span>
                            </div>
                            <div className={`w-9 h-5 rounded-full relative transition-colors ${dndActive ? 'bg-red-500' : 'bg-gray-300 dark:bg-white/10'}`}>
                                <div className={`absolute top-1 w-3 h-3 rounded-full bg-white transition-all ${dndActive ? 'left-5' : 'left-1'}`}></div>
                            </div>
                        </button>
                        <button className="flex items-center justify-between p-5 rounded-2xl border bg-black/5 border-white/5 text-gray-500 hover:text-white hover:border-orange-500/30 transition-all">
                            <div className="flex items-center gap-3">
                                <ShieldAlert size={18} />
                                <span className="text-[10px] font-black uppercase tracking-widest">Report Incident</span>
                            </div>
                            <ChevronRight size={16} className="opacity-30" />
                        </button>
                    </div>
                </section>

                {/* 4. Maintenance / OOO Section */}
                <section>
                    <div className="p-8 rounded-[2.5rem] border-2 border-dashed border-zinc-500/30 bg-zinc-500/5 space-y-6">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <Wrench size={20} className="text-zinc-500" />
                                <h3 className="text-sm font-black uppercase tracking-widest dark:text-white">Maintenance Deck</h3>
                            </div>
                            {room?.status === 'MAINTENANCE' ? (
                                <span className="px-3 py-1 rounded-lg bg-red-600 text-white text-[9px] font-black uppercase tracking-widest animate-pulse">Out of Order</span>
                            ) : (
                                <button
                                  onClick={() =>
                                    void runUpdate({
                                      status: 'MAINTENANCE',
                                      maintenance_note: 'Marked for maintenance from Room Detail panel'
                                    })
                                  }
                                  className="text-[10px] font-black text-blue-600 dark:text-orange-500 uppercase tracking-[0.2em] hover:underline"
                                >
                                  Mark for maintenance
                                </button>
                            )}
                        </div>
                        
                        {room?.status === 'MAINTENANCE' && (
                            <div className="space-y-6">
                                <div className="grid grid-cols-2 gap-6">
                                    <div>
                                        <p className="text-[9px] font-black text-gray-500 uppercase mb-1">Issue Reported</p>
                                        <p className="text-sm font-bold dark:text-gray-300">{room.maintenanceNote}</p>
                                    </div>
                                    <div>
                                        <p className="text-[9px] font-black text-gray-500 uppercase mb-1">Estimated Resolution</p>
                                        <p className="text-sm font-bold text-orange-500">{room.maintenanceETA}</p>
                                    </div>
                                </div>
                                <div className="flex justify-between items-center p-4 rounded-2xl bg-black/20 border border-white/5">
                                     <div className="flex items-center gap-3">
                                         <div className="w-8 h-8 rounded-full bg-zinc-500/20 flex items-center justify-center text-[10px] font-black text-zinc-500">SK</div>
                                         <div>
                                             <p className="text-[9px] font-bold text-gray-500 uppercase leading-none mb-1">Reported By</p>
                                             <p className="text-xs font-black dark:text-white leading-none">Suresh Kumar (Lead)</p>
                                         </div>
                                     </div>
                                     <button
                                       onClick={() =>
                                         void runUpdate({
                                           status: 'CLEAN_VACANT',
                                           maintenance_note: null,
                                           maintenance_eta: null
                                         })
                                       }
                                       className="px-5 py-2 rounded-xl bg-emerald-600 text-white text-[10px] font-black uppercase tracking-widest shadow-lg"
                                     >
                                       Resolve Issue
                                     </button>
                                </div>
                            </div>
                        )}
                    </div>
                </section>

                {/* 5. Historical Log */}
                <section>
                    <h3 className="text-xs font-black uppercase tracking-[0.2em] text-gray-500 mb-6 flex items-center gap-2">
                        <History size={14} /> Audit Forensic
                    </h3>
                    <div className="space-y-4">
                        {[
                            { t: '11:45 AM', msg: 'Status changed to CLEAN_VACANT', by: 'Suresh K.', type: 'staff' },
                            { t: '11:02 AM', msg: 'Status changed to DIRTY_VACANT', by: 'System (Auto-Checkout)', type: 'sys' },
                            { t: 'Yesterday 04:20 PM', msg: 'Guest Report: AC not cooling well', by: 'Riya M.', type: 'alert' },
                        ].map((log, i) => (
                            <div key={i} className="flex gap-4 p-4 rounded-2xl bg-black/5 dark:bg-white/[0.01] border border-white/5">
                                <div className="w-1 h-8 rounded-full bg-blue-500/20"></div>
                                <div className="flex-1">
                                    <div className="flex justify-between items-start mb-1">
                                        <p className="text-xs font-bold dark:text-gray-300">{log.msg}</p>
                                        <span className="text-[9px] font-black text-gray-500 uppercase whitespace-nowrap">{log.t}</span>
                                    </div>
                                    <p className="text-[9px] font-bold text-gray-500 uppercase tracking-widest flex items-center gap-1.5">
                                        <User size={10} /> Signature: {log.by}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

            </div>

            {/* Bottom Actions */}
            <div className={`px-8 py-6 border-t shrink-0 flex gap-3 ${isDarkMode ? 'border-white/10 bg-black/20' : 'border-gray-200/50 bg-white/50'}`}>
                {actionError && <p className="text-xs text-red-500">{actionError}</p>}
                <button className="flex-1 py-4 rounded-2xl bg-gray-900 dark:bg-white text-white dark:text-black text-[10px] font-black uppercase tracking-widest shadow-2xl hover:scale-[1.02] transition-all flex items-center justify-center gap-2">
                    <History size={14} /> Full Room History
                </button>
                <button
                    disabled={savingAction}
                    onClick={() =>
                      void runUpdate({ housekeeper: selectedHousekeeper || room?.housekeeper || 'Unassigned' })
                    }
                    className="px-6 py-4 rounded-2xl bg-blue-600 text-white text-[10px] font-black uppercase tracking-widest shadow-xl hover:scale-[1.02] transition-all disabled:opacity-60"
                >
                    Assign to Housekeeper
                </button>
            </div>
            
        </div>
      </div>
    </>
  , document.body);
};

export default RoomDetailPanel;
