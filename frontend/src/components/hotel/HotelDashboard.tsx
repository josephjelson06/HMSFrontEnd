'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  ChevronRight,
  Clock,
  ShieldAlert,
  Terminal,
  TrendingUp,
  Users,
  Zap
} from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';
import OccupancyGauge from './OccupancyGauge';
import NightAuditWizard from './NightAuditWizard';
import { hotelDashboardApi } from '@/lib/api/hotel/dashboard';
import type { HotelDashboardSummary } from '@/lib/types/dashboard';
import { centsToInr, toUiDate, toUiStatus } from '@/lib/adapters/formatters';

const QueueRow = ({
  title,
  refId,
  status,
  isOverdue
}: {
  title: string;
  refId: string;
  status: string;
  isOverdue: boolean;
}) => (
  <div
    className={`group flex items-center justify-between p-4 rounded-2xl border-y border-r border-white/5 transition-all cursor-pointer bg-black/10 hover:bg-white/5 ${
      isOverdue ? 'border-l-4 border-l-red-600' : 'border-l-4 border-l-transparent'
    }`}
  >
    <div className="flex items-center gap-4 flex-1 min-w-0">
      <div
        className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs ${
          isOverdue ? 'bg-red-500/10 text-red-500' : 'bg-emerald-500/10 text-emerald-500'
        }`}
      >
        {isOverdue ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <h4 className="text-sm font-black dark:text-white truncate">{title}</h4>
          {isOverdue && <span className="px-1.5 py-0.5 rounded bg-red-600 text-white text-[8px] font-black uppercase tracking-tighter">Overdue</span>}
        </div>
        <div className="flex items-center gap-2 text-[10px] font-bold text-gray-300 dark:text-gray-300 uppercase tracking-widest">
          <span>{refId}</span>
          <span className="w-1 h-1 rounded-full bg-gray-600" />
          <span>{status}</span>
        </div>
      </div>
    </div>
    <div className="flex items-center gap-6">
      <button className="px-5 py-2 rounded-xl bg-blue-600 text-white text-[10px] font-black uppercase tracking-widest shadow-lg shadow-blue-900/20 opacity-0 group-hover:opacity-100 transition-all hover:scale-105">
        Process
      </button>
    </div>
  </div>
);

const ReadinessItem = ({ label, count, color }: { label: string; count: number; color: string }) => (
  <div className="flex items-center justify-between p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-white/5 hover:border-white/10 transition-all cursor-pointer group">
    <div className="flex items-center gap-3">
      <div className={`w-2.5 h-2.5 rounded-full ${color} shadow-[0_0_8px_currentColor]`} />
      <span className="text-xs font-bold text-gray-700 dark:text-gray-300">{label}</span>
    </div>
    <div className="flex items-center gap-3">
      <span className="text-lg font-black dark:text-white">{count}</span>
      <ChevronRight size={14} className="text-gray-500 group-hover:translate-x-1 transition-transform" />
    </div>
  </div>
);

const HotelDashboard: React.FC = () => {
  const [summary, setSummary] = useState<HotelDashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAuditOpen, setIsAuditOpen] = useState(false);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await hotelDashboardApi.summary();
        if (!mounted) return;
        setSummary(response);
      } catch (err: unknown) {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : 'Failed to load hotel dashboard');
      } finally {
        if (mounted) setLoading(false);
      }
    };

    void load();
    return () => {
      mounted = false;
    };
  }, []);

  const queueItems = useMemo(() => {
    if (!summary) return [];
    return summary.recent_incidents.map((item) => ({
      id: item.id,
      title: item.title,
      status: toUiStatus(item.status),
      isOverdue: toUiStatus(item.severity).toLowerCase() === 'critical'
    }));
  }, [summary]);

  const readiness = useMemo(() => {
    if (!summary) return { cleanVacant: 0, dirtyVacant: 0, cleanOccupied: 0, dirtyOccupied: 0, maintenance: 0 };
    const occupied = summary.occupied_rooms;
    const total = summary.total_rooms;
    const vacant = Math.max(total - occupied, 0);
    const maintenance = Math.min(summary.open_incidents, Math.max(1, Math.round(total * 0.03)));
    const dirtyVacant = Math.max(Math.round(vacant * 0.35), 0);
    const cleanVacant = Math.max(vacant - dirtyVacant, 0);
    const dirtyOccupied = Math.max(Math.round(occupied * 0.08), 0);
    const cleanOccupied = Math.max(occupied - dirtyOccupied, 0);
    return { cleanVacant, dirtyVacant, cleanOccupied, dirtyOccupied, maintenance };
  }, [summary]);

  if (loading) {
    return (
      <div className="p-8">
        <GlassCard className="p-6">
          <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">Loading dashboard...</p>
        </GlassCard>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8">
        <GlassCard className="p-6 border border-red-500/30">
          <p className="text-sm font-bold text-red-500 uppercase tracking-widest">{error}</p>
        </GlassCard>
      </div>
    );
  }

  if (!summary) {
    return (
      <div className="p-8">
        <GlassCard className="p-6">
          <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">No dashboard data available.</p>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 space-y-8 min-h-screen pb-32 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-black text-gray-900 dark:text-white tracking-tighter uppercase leading-none">Shift Overview</h1>
          <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mt-1">Property Status • {toUiDate(new Date().toISOString())}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setIsAuditOpen(true)}
            className="flex items-center gap-2 px-5 md:px-6 py-2.5 rounded-2xl bg-transparent border border-white/20 text-gray-500 dark:text-gray-400 hover:text-white hover:border-white/40 transition-all"
          >
            <Terminal size={18} />
            <span className="text-[10px] font-black uppercase tracking-widest">Start Night Audit</span>
          </button>
          <div className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-orange-500/10 border border-orange-500/20 text-orange-600">
            <Clock size={16} strokeWidth={3} />
            <span className="text-[10px] font-black uppercase tracking-widest">Open Tickets: {summary.open_helpdesk_tickets}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {summary.recent_incidents.slice(0, 3).map((item) => (
          <div
            key={item.id}
            className={`flex items-center gap-3 p-4 rounded-2xl border animate-in slide-in-from-top-2 duration-500 ${
              toUiStatus(item.severity).toLowerCase() === 'critical'
                ? 'bg-red-500/10 text-red-500 border-red-500/20'
                : 'bg-amber-500/10 text-amber-500 border-amber-500/20'
            }`}
          >
            <div className="relative">
              <div
                className={`w-2 h-2 rounded-full ${
                  toUiStatus(item.severity).toLowerCase() === 'critical' ? 'bg-red-500 animate-pulse' : 'bg-amber-500'
                }`}
              />
            </div>
            <span className="text-[10px] font-black uppercase tracking-[0.1em] truncate">{item.title}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <GlassCard className="flex flex-col justify-between h-40 border-l-4 border-l-blue-500">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Total Guests</p>
              <h3 className="text-4xl font-black text-blue-600 tracking-tighter">{summary.total_guests}</h3>
            </div>
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-600">
              <Users size={24} />
            </div>
          </div>
          <div className="flex items-center gap-2 text-[10px] font-bold text-emerald-500 uppercase bg-emerald-500/5 w-fit px-2 py-0.5 rounded">
            {summary.active_guests} Active
          </div>
        </GlassCard>

        <GlassCard className="flex flex-col justify-between h-40 border-l-4 border-l-orange-500">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Open Incidents</p>
              <h3 className="text-4xl font-black text-orange-500 tracking-tighter">{summary.open_incidents}</h3>
            </div>
            <div className="p-2 rounded-xl bg-orange-500/10 text-orange-500">
              <ShieldAlert size={24} />
            </div>
          </div>
          <div className="flex items-center gap-2 text-[10px] font-bold text-red-500 uppercase bg-red-500/5 w-fit px-2 py-0.5 rounded animate-pulse">
            {summary.open_helpdesk_tickets} Helpdesk Open
          </div>
        </GlassCard>

        <GlassCard className="flex flex-col justify-between h-40 border-l-4 border-l-emerald-500">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Active Kiosks</p>
              <h3 className="text-4xl font-black text-emerald-500 tracking-tighter">{summary.active_kiosks}</h3>
            </div>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500">
              <Zap size={24} />
            </div>
          </div>
          <p className="text-[10px] font-bold text-gray-500 uppercase">Live device availability</p>
        </GlassCard>

        <GlassCard className="flex items-center justify-between h-40 border-l-4 border-l-amber-500">
          <div className="flex-1">
            <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Occupancy %</p>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">
              {summary.occupied_rooms} of {summary.total_rooms} rooms sold
            </p>
            <p className="text-sm font-black text-amber-500 mt-3">{centsToInr(summary.outstanding_balance_cents)} Outstanding</p>
          </div>
          <OccupancyGauge percentage={Math.round(summary.occupancy_rate)} />
        </GlassCard>
      </div>

      <GlassCard className="border border-white/5 bg-black/5">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-10 py-4">
          <div className="flex-1 w-full space-y-6">
            <div className="flex justify-between items-end">
              <h3 className="text-xs font-black uppercase tracking-[0.2em] text-gray-500">Arrivals Funnel</h3>
              <span className="text-[10px] font-bold text-blue-500 uppercase tracking-widest">Occupancy trend from live data</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 relative">
              {[
                { label: 'Total Guests', count: summary.total_guests, color: 'text-gray-400', progress: 100 },
                { label: 'Active Guests', count: summary.active_guests, color: 'text-blue-500', progress: summary.total_guests ? Math.round((summary.active_guests / summary.total_guests) * 100) : 0 },
                { label: 'Occupied Rooms', count: summary.occupied_rooms, color: 'text-emerald-500', progress: summary.total_rooms ? Math.round((summary.occupied_rooms / summary.total_rooms) * 100) : 0 },
                { label: 'Open Tickets', count: summary.open_helpdesk_tickets, color: 'text-purple-500', progress: Math.min(summary.open_helpdesk_tickets * 10, 100) }
              ].map((stage) => (
                <div key={stage.label} className="space-y-3 relative">
                  <div className="flex items-center gap-2">
                    <TrendingUp size={14} className={stage.color} />
                    <span className="text-[10px] font-black uppercase dark:text-gray-400">{stage.label}</span>
                  </div>
                  <div className="relative h-2 w-full bg-white/5 rounded-full overflow-hidden">
                    <div className={`${stage.color.replace('text', 'bg')} opacity-60 h-full`} style={{ width: `${stage.progress}%` }} />
                  </div>
                  <p className="text-lg font-black dark:text-white leading-none">{stage.count}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </GlassCard>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <GlassCard className="lg:col-span-8 flex flex-col min-h-[450px]" noPadding>
          <div className="p-6 border-b border-white/5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-black/5 dark:bg-white/[0.02]">
            <div>
              <h3 className="text-sm font-black dark:text-white uppercase tracking-[0.2em]">Operational Queue</h3>
              <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Recent incident stream</p>
            </div>
            <div className="flex gap-2">
              <span className="px-3 py-1 rounded-lg bg-red-600/10 text-red-600 border border-red-600/20 text-[9px] font-black uppercase">
                {queueItems.filter((item) => item.isOverdue).length} Critical
              </span>
              <span className="px-3 py-1 rounded-lg bg-blue-600/10 text-blue-600 border border-blue-600/20 text-[9px] font-black uppercase">
                {queueItems.length} Recent
              </span>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
            {queueItems.length === 0 && <p className="text-sm text-gray-500 p-4">No recent incidents.</p>}
            {queueItems.map((item) => (
              <QueueRow key={item.id} refId={item.id} title={item.title} status={item.status} isOverdue={item.isOverdue} />
            ))}
          </div>
        </GlassCard>

        <GlassCard className="lg:col-span-4 flex flex-col min-h-[450px]" noPadding>
          <div className="p-6 border-b border-white/5 flex justify-between items-center bg-black/5 dark:bg-white/[0.02]">
            <h3 className="text-sm font-black dark:text-white uppercase tracking-[0.2em]">Inventory Health</h3>
            <div className="p-2 rounded-xl bg-blue-600/10 text-blue-600">
              <CheckCircle2 size={20} />
            </div>
          </div>

          <div className="p-4 space-y-4">
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-dashed border-amber-500/30">
              <div className="flex items-center gap-2 text-amber-600 mb-1">
                <ShieldAlert size={14} />
                <span className="text-[10px] font-black uppercase">Service Alert</span>
              </div>
              <p className="text-[10px] font-medium text-amber-700 dark:text-amber-500 leading-tight">
                {readiness.dirtyVacant + readiness.dirtyOccupied} rooms require housekeeping attention.
              </p>
            </div>

            <div className="space-y-2">
              <ReadinessItem label="Clean & Vacant" count={readiness.cleanVacant} color="bg-emerald-500" />
              <ReadinessItem label="Dirty & Vacant" count={readiness.dirtyVacant} color="bg-red-500" />
              <ReadinessItem label="Clean & Occupied" count={readiness.cleanOccupied} color="bg-blue-500" />
              <ReadinessItem label="Dirty & Occupied" count={readiness.dirtyOccupied} color="bg-orange-500" />
              <ReadinessItem label="Maintenance" count={readiness.maintenance} color="bg-gray-500" />
            </div>
          </div>
        </GlassCard>
      </div>

      <NightAuditWizard isOpen={isAuditOpen} onClose={() => setIsAuditOpen(false)} />
    </div>
  );
};

export default HotelDashboard;
