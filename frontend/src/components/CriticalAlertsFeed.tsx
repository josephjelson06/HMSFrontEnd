'use client';

import React from 'react';
import { AlertCircle, AlertTriangle, Clock, ChevronRight, Zap } from 'lucide-react';
import GlassCard from './ui/GlassCard';

export interface CriticalAlertItem {
  id: string;
  type: string;
  message: string;
  time: string;
}

interface CriticalAlertsFeedProps {
  alerts: CriticalAlertItem[];
}

const AlertItem = ({ alert }: { alert: CriticalAlertItem }) => {
  const isCritical = alert.type.toLowerCase() === 'critical';

  return (
    <div className="flex items-center gap-4 p-4 rounded-2xl hover:bg-black/5 dark:hover:bg-white/5 transition-all group border border-transparent hover:border-white/5">
      <div className={`p-2.5 rounded-xl shrink-0 ${isCritical ? 'bg-red-500/10 text-red-500' : 'bg-amber-500/10 text-amber-500'}`}>
        {isCritical ? <AlertCircle size={20} /> : <AlertTriangle size={20} />}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-start">
          <p className="text-sm font-bold text-gray-900 dark:text-gray-100 pr-4 leading-snug">
            {alert.message}
          </p>
          <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-500 uppercase whitespace-nowrap">
            <Clock size={12} />
            {alert.time}
          </div>
        </div>
      </div>

      <button
        type="button"
        className="px-4 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-[10px] font-bold uppercase tracking-widest text-gray-500 group-hover:text-blue-600 dark:group-hover:text-orange-500 transition-colors flex items-center gap-1"
      >
        View
        <ChevronRight size={12} />
      </button>
    </div>
  );
};

const CriticalAlertsFeed: React.FC<CriticalAlertsFeedProps> = ({ alerts }) => {
  return (
    <GlassCard className="h-full flex flex-col" noPadding>
      <div className="px-6 py-5 border-b border-gray-100 dark:border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-orange-500 text-white shadow-lg shadow-orange-500/20">
            <Zap size={16} fill="currentColor" />
          </div>
          <div>
            <h3 className="font-bold dark:text-white">Critical Alerts</h3>
            <p className="text-[10px] text-gray-500 uppercase tracking-widest mt-0.5">Live Incident Feed</p>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-lg bg-red-500 text-white text-[10px] font-bold uppercase">
          {alerts.length} Unresolved
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
        <div className="space-y-1">
          {alerts.map((alert, index) => (
            <AlertItem key={`${alert.id}-${index}`} alert={alert} />
          ))}
          {alerts.length === 0 && (
            <p className="text-sm text-gray-500 px-4 py-8">No critical alerts.</p>
          )}
        </div>
      </div>
    </GlassCard>
  );
};

export default CriticalAlertsFeed;
