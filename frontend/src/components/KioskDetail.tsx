'use client';

import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Camera,
  CheckCircle2,
  ChevronRight,
  CreditCard,
  FileQuestion,
  Monitor,
  Power,
  Printer,
  RefreshCw,
  Scan,
  Signal,
  Terminal,
  Unlink,
  Wifi,
  WifiOff,
  XCircle,
  Zap
} from 'lucide-react';
import GlassCard from './ui/GlassCard';
import { adminKiosksApi } from '@/lib/api/admin/kiosks';
import type { Kiosk } from '@/lib/types/kiosks';
import { toUiDate, toUiStatus } from '@/lib/adapters/formatters';

interface KioskDetailProps {
  kioskId: string;
  onBack: () => void;
}

const TelemetryGauge = ({
  label,
  value,
  unit,
  color,
  percentage
}: {
  label: string;
  value: number;
  unit: string;
  color: string;
  percentage: number;
}) => (
  <div className="flex flex-col gap-3">
    <div className="flex justify-between items-end">
      <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{label}</span>
      <span className="text-sm font-black dark:text-white">
        {value}
        {unit}
      </span>
    </div>
    <div className="h-2 w-full bg-black/10 dark:bg-white/5 rounded-full overflow-hidden">
      <div className={`h-full ${color} transition-all duration-1000 ease-out`} style={{ width: `${percentage}%` }} />
    </div>
  </div>
);

const PeripheralItem = ({
  icon: Icon,
  name,
  status,
  detail
}: {
  icon: React.ComponentType<{ size?: number }>;
  name: string;
  status: 'ok' | 'warning' | 'error' | 'offline';
  detail: string;
}) => {
  const statusStyles = {
    ok: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
    warning: 'text-amber-500 bg-amber-500/10 border-amber-500/20',
    error: 'text-red-500 bg-red-500/10 border-red-500/20',
    offline: 'text-gray-500 bg-gray-500/10 border-gray-500/20'
  };
  const Icons = {
    ok: CheckCircle2,
    warning: AlertCircle,
    error: XCircle,
    offline: AlertCircle
  };
  const StatusIcon = Icons[status];

  return (
    <div className="flex items-center justify-between p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-transparent hover:border-white/5 transition-all">
      <div className="flex items-center gap-4">
        <div className="p-2 rounded-xl bg-white/5 dark:text-gray-400">
          <Icon size={18} />
        </div>
        <div>
          <h4 className="text-sm font-bold dark:text-white leading-none mb-1">{name}</h4>
          <p className="text-[10px] text-gray-500 font-medium">{detail}</p>
        </div>
      </div>
      <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full border ${statusStyles[status]}`}>
        <StatusIcon size={12} />
        <span className="text-[9px] font-black uppercase tracking-wider">{status}</span>
      </div>
    </div>
  );
};

const KioskDetail: React.FC<KioskDetailProps> = ({ kioskId, onBack }) => {
  const [kiosk, setKiosk] = useState<(Kiosk & Record<string, unknown>) | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [logs] = useState<{ t: string; type: string; msg: string; color: string }[]>([
    { t: '07:42 AM', type: 'ERROR', msg: 'Network timeout after 3 retries', color: 'text-red-500' },
    { t: '07:41 AM', type: 'SYNC', msg: 'Guest check-in synced from device', color: 'text-emerald-500' },
    { t: '07:38 AM', type: 'HEARTBEAT', msg: 'All systems normal', color: 'text-gray-500' },
    { t: '06:15 AM', type: 'PERIPHERAL', msg: 'Paper roll below threshold', color: 'text-amber-500' },
    { t: '02:00 AM', type: 'SYSTEM', msg: 'Auto-maintenance cycle complete', color: 'text-blue-500' }
  ]);

  const loadKiosk = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await adminKiosksApi.get(kioskId);
      setKiosk(response as Kiosk & Record<string, unknown>);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load kiosk');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadKiosk();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kioskId]);

  if (loading) {
    return (
      <div className="p-8">
        <GlassCard className="p-8">
          <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">Loading kiosk details...</p>
        </GlassCard>
      </div>
    );
  }
  if (error) {
    return (
      <div className="p-8">
        <GlassCard className="p-8 border border-red-500/30">
          <p className="text-sm font-bold text-red-500 uppercase tracking-widest">{error}</p>
        </GlassCard>
      </div>
    );
  }
  if (!kiosk) {
    return (
      <div className="p-8">
        <GlassCard className="p-8">
          <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">Kiosk not found.</p>
        </GlassCard>
      </div>
    );
  }

  const status = toUiStatus(kiosk.status);
  const statusUpper = status.toUpperCase();
  const isOnline = statusUpper === 'ONLINE';
  const isCritical = statusUpper === 'CRITICAL';
  const signal = Number(kiosk.signal ?? 0);
  const battery = Number(kiosk.battery ?? 0);
  const paper = Number(kiosk.paper ?? 0);
  const firmware = String(kiosk.firmware ?? 'N/A');
  const hotelName = String(kiosk.tenant_name ?? 'Unassigned');
  const location = String(kiosk.location ?? 'N/A');
  const lastSeen = toUiDate(String(kiosk.last_seen_at ?? ''));

  return (
    <div className="p-8 space-y-8 min-h-screen pb-20 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 text-sm font-black text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors group"
        >
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          Exit Command Center
        </button>
        <div className="flex gap-2">
          <button className="px-4 py-2.5 rounded-xl bg-red-500/10 text-red-500 text-[10px] font-black uppercase tracking-widest hover:bg-red-500/20 transition-all flex items-center gap-2 border border-red-500/20">
            <Power size={14} />
            Force Restart
          </button>
          <button
            type="button"
            onClick={() => void loadKiosk()}
            className="px-4 py-2.5 rounded-xl bg-blue-500 text-white dark:bg-orange-500 text-[10px] font-black uppercase tracking-widest shadow-lg hover:scale-105 transition-all flex items-center gap-2"
          >
            <RefreshCw size={14} />
            Refresh Telemetry
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <GlassCard className="flex flex-col md:flex-row gap-8 items-center justify-between relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
            <div className="flex items-center gap-6 relative z-10">
              <div className="w-20 h-20 rounded-[2.5rem] bg-gradient-to-tr from-blue-600 to-indigo-600 dark:from-orange-500 dark:to-orange-600 flex items-center justify-center text-white shadow-2xl border border-white/20">
                <Monitor size={40} />
              </div>
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <h1 className="text-3xl font-black dark:text-white tracking-tighter">{kiosk.id}</h1>
                  <span
                    className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest shadow-lg ${
                      isOnline ? 'bg-emerald-500 text-white shadow-emerald-500/20' : 'bg-red-500/20 text-red-500'
                    }`}
                  >
                    {status}
                  </span>
                </div>
                <p className="text-sm text-gray-500 font-bold uppercase tracking-widest">
                  {hotelName} • {location}
                </p>
              </div>
            </div>
            <div className="flex gap-8 relative z-10">
              <div className="text-center">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Last Heartbeat</p>
                <div className={`flex items-center gap-2 font-black ${isOnline ? 'text-emerald-500' : 'text-red-500'}`}>
                  {isOnline ? <Zap size={14} fill="currentColor" /> : <WifiOff size={14} />}
                  <span className="text-lg">{lastSeen}</span>
                </div>
              </div>
              <div className="text-center">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Signal</p>
                <div className={`flex items-center gap-2 font-black ${signal >= 50 ? 'text-emerald-500' : 'text-amber-500'}`}>
                  <Signal size={14} />
                  <span className="text-lg">{signal}%</span>
                </div>
              </div>
            </div>
          </GlassCard>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <GlassCard>
              <h3 className="text-xs font-black uppercase tracking-[0.2em] text-gray-500 mb-8">Connection & Network</h3>
              <div className="space-y-8">
                <TelemetryGauge label="Signal Strength" value={signal} unit="%" color={signal >= 50 ? 'bg-emerald-500' : 'bg-amber-500'} percentage={signal} />
                <div className="flex items-center justify-between p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-white/5">
                  <div className="flex items-center gap-3">
                    {isOnline ? <Wifi size={20} className="text-emerald-500" /> : <WifiOff size={20} className="text-red-500" />}
                    <div>
                      <p className="text-xs font-bold dark:text-white">Connection Type</p>
                      <p className="text-[10px] text-gray-500 font-bold uppercase">Wireless</p>
                    </div>
                  </div>
                  <span className="text-xs font-black dark:text-white">{isOnline ? 'Stable' : status}</span>
                </div>
              </div>
            </GlassCard>

            <GlassCard>
              <h3 className="text-xs font-black uppercase tracking-[0.2em] text-gray-500 mb-8">Hardware Environment</h3>
              <div className="space-y-8">
                <TelemetryGauge label="UPS Battery" value={battery} unit="%" color={battery >= 30 ? 'bg-emerald-500' : 'bg-red-500'} percentage={battery} />
                <TelemetryGauge label="Printer Paper" value={paper} unit="%" color={paper >= 20 ? 'bg-emerald-500' : 'bg-amber-500'} percentage={paper} />
              </div>
            </GlassCard>
          </div>

          <GlassCard className="flex flex-col h-[400px]" noPadding>
            <div className="px-6 py-5 border-b border-gray-100 dark:border-white/5 flex items-center justify-between bg-black/5">
              <div className="flex items-center gap-2">
                <Terminal size={16} className="text-gray-400" />
                <h3 className="text-xs font-black uppercase tracking-[0.2em] dark:text-white">Forensic System Events</h3>
              </div>
              <button className="text-[10px] font-black text-blue-600 dark:text-orange-500 uppercase tracking-widest hover:underline">
                Download full log
              </button>
            </div>
            <div className="flex-1 bg-surface-dark p-6 font-mono text-[11px] leading-relaxed overflow-y-auto custom-scrollbar">
              {logs.map((log, index) => (
                <div key={index} className="mb-2 group flex gap-4">
                  <span className="opacity-30 shrink-0">{log.t}</span>
                  <span className={`font-black shrink-0 w-24 ${log.color}`}>[{log.type}]</span>
                  <span className="text-gray-400 group-hover:text-gray-200 transition-colors">{log.msg}</span>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>

        <div className="space-y-6">
          <GlassCard className="h-full">
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-gray-500 mb-6">Peripheral Health</h3>
            <div className="space-y-3">
              <PeripheralItem
                icon={Printer}
                name="Thermal Printer"
                status={paper < 20 ? 'warning' : 'ok'}
                detail={`${paper}% Paper Remaining`}
              />
              <PeripheralItem icon={Camera} name="Face Camera" status="ok" detail="1080p Stream Active" />
              <PeripheralItem icon={Scan} name="ID Scanner" status="ok" detail="Aadhar/PAN Optimized" />
              <PeripheralItem icon={CreditCard} name="Card Reader" status={isCritical ? 'offline' : 'ok'} detail={isCritical ? 'Device Disconnected' : 'Operational'} />
            </div>

            <div className="mt-8 pt-6 border-t border-white/5">
              <h3 className="text-xs font-black uppercase tracking-[0.2em] text-gray-500 mb-6">Critical Actions</h3>
              <div className="space-y-3">
                <button className="w-full flex items-center justify-between p-4 rounded-2xl bg-black/5 hover:bg-red-500/10 hover:text-red-500 transition-all text-sm font-bold border border-white/5 group">
                  <span className="flex items-center gap-2">
                    <Unlink size={16} className="opacity-50 group-hover:opacity-100" /> Unmap from Hotel
                  </span>
                  <ChevronRight size={14} className="opacity-30" />
                </button>
                <button className="w-full flex items-center justify-between p-4 rounded-2xl bg-black/5 hover:bg-blue-500/10 hover:text-blue-500 dark:hover:text-orange-500 transition-all text-sm font-bold border border-white/5 group">
                  <span className="flex items-center gap-2">
                    <FileQuestion size={16} className="opacity-50 group-hover:opacity-100" /> Raise Support Ticket
                  </span>
                  <ChevronRight size={14} className="opacity-30" />
                </button>
              </div>
            </div>
          </GlassCard>

          <GlassCard className="bg-gradient-to-br from-gray-900 to-black text-white border-white/10">
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-gray-500 mb-6">Physical Specs</h3>
            <div className="space-y-4">
              {[
                { l: 'Device ID', v: String(kiosk.device_id ?? kiosk.id) },
                { l: 'Serial No', v: String(kiosk.serial_number ?? 'N/A') },
                { l: 'Status', v: status },
                { l: 'Last Seen', v: lastSeen },
                { l: 'Firmware', v: firmware }
              ].map((spec, index) => (
                <div key={index} className="flex justify-between items-center py-1">
                  <span className="text-[10px] font-bold text-gray-500 uppercase">{spec.l}</span>
                  <span className="text-xs font-mono font-bold">{spec.v}</span>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
};

export default KioskDetail;
