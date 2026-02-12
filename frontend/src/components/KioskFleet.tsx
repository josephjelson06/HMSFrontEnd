'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckSquare,
  ChevronDown,
  Clock,
  Download,
  ExternalLink,
  LayoutGrid,
  List,
  Monitor,
  MoreVertical,
  Printer,
  Search,
  ShieldCheck,
  Signal,
  Square,
  Wifi,
  WifiOff
} from 'lucide-react';
import GlassCard from './ui/GlassCard';
import GlassDropdown from './ui/GlassDropdown';
import Pagination from './ui/Pagination';
import { adminKiosksApi } from '@/lib/api/admin/kiosks';
import { useDebouncedValue } from '@/lib/hooks/use-debounced-value';
import type { Kiosk } from '@/lib/types/kiosks';
import { toKioskListItem } from '@/lib/adapters/admin';

interface KioskFleetProps {
  onNavigateDetail?: (id: string) => void;
}

const PaperLevel = ({ level }: { level: number }) => {
  const color = level < 10 ? 'bg-red-500' : level < 20 ? 'bg-amber-500' : 'bg-emerald-500';
  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-1">
        <div className="flex items-center gap-1 text-[8px] font-black text-gray-500 uppercase tracking-widest">
          <Printer size={10} />
          Paper
        </div>
        <span className="text-[9px] font-black dark:text-gray-300">{level}%</span>
      </div>
      <div className="h-1 w-full bg-gray-200 dark:bg-white/10 rounded-full overflow-hidden">
        <div className={`h-full ${color} transition-all duration-1000`} style={{ width: `${level}%` }} />
      </div>
    </div>
  );
};

const KioskFleet: React.FC<KioskFleetProps> = ({ onNavigateDetail }) => {
  const [items, setItems] = useState<(Kiosk & Record<string, unknown>)[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<'grid' | 'table'>('table');
  const [selectedKiosks, setSelectedKiosks] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 300);
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await adminKiosksApi.list({
          page,
          limit,
          search: debouncedSearch || undefined,
          status: status === 'all' ? undefined : status
        });
        if (!mounted) return;
        setItems((response.items ?? []) as (Kiosk & Record<string, unknown>)[]);
        setTotal(response.pagination?.total ?? 0);
      } catch (err: unknown) {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : 'Failed to load kiosk fleet');
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, [page, limit, debouncedSearch, status]);

  const rows = useMemo(() => items.map(toKioskListItem), [items]);
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const totalCount = rows.length;
  const onlineCount = rows.filter((row) => row.status.toLowerCase() === 'online').length;
  const offlineCount = rows.filter((row) => row.status.toLowerCase() === 'offline').length;
  const criticalCount = rows.filter((row) => row.status.toLowerCase() === 'critical').length;
  const statusLabel = status === 'all' ? 'ALL STATUS' : status.toUpperCase();

  const toggleSelect = (id: string) => {
    setSelectedKiosks((prev) => (prev.includes(id) ? prev.filter((kioskId) => kioskId !== id) : [...prev, id]));
  };

  return (
    <div className="p-4 md:p-8 space-y-8 min-h-screen pb-20 animate-in fade-in duration-500">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter uppercase leading-none">Kiosk Fleet</h1>
          <p className="text-[11px] font-bold text-gray-500 uppercase tracking-[0.2em] mt-2">
            Hardware Command Center • {Math.max(total, totalCount)} Devices Tracked
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border shadow-sm bg-black/5 dark:bg-white/5 text-gray-500 dark:text-gray-400 border-white/5">
            {Math.max(total, totalCount)} Total
          </div>
          <div className="px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border shadow-sm bg-emerald-500/10 text-emerald-600 dark:text-emerald-500 border-emerald-500/20">
            {onlineCount} Online
          </div>
          <div className="px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border shadow-sm bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20">
            {offlineCount} Offline
          </div>
          <div className="px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border shadow-sm bg-red-600 text-white shadow-lg shadow-red-900/40 animate-pulse">
            {criticalCount} Critical
          </div>
        </div>
      </div>

      <div className="relative z-30">
        <GlassCard className="flex flex-col md:flex-row gap-4 items-center justify-between" noPadding>
          <div className="p-2 w-full flex-1 flex flex-col md:flex-row gap-2">
            <div className="relative group flex-1">
              <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400 group-focus-within:text-blue-500 dark:group-focus-within:text-orange-500 transition-colors" />
              </div>
              <input
                type="text"
                value={search}
                onChange={(event) => {
                  setPage(1);
                  setSearch(event.target.value);
                }}
                className="block w-full pl-14 pr-4 py-4 border-none rounded-xl bg-transparent text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none sm:text-sm font-bold"
                placeholder="Search Device ID or Hotel Name..."
              />
            </div>

            <div className="flex items-center gap-2 px-3">
              <GlassDropdown
                trigger={
                  <div className="flex items-center justify-between gap-3 px-5 py-3 bg-black/5 dark:bg-white/5 rounded-xl cursor-pointer hover:bg-black/10 transition-all min-w-[140px]">
                    <span className="text-[10px] font-black uppercase text-gray-700 dark:text-gray-300">{statusLabel}</span>
                    <ChevronDown size={14} className="text-gray-400" />
                  </div>
                }
                items={[
                  { label: 'ALL STATUS', onClick: () => setStatus('all'), variant: status === 'all' ? 'selected' : 'default' },
                  { label: 'ONLINE', onClick: () => setStatus('online'), variant: status === 'online' ? 'selected' : 'default' },
                  { label: 'OFFLINE', onClick: () => setStatus('offline'), variant: status === 'offline' ? 'selected' : 'default' },
                  { label: 'CRITICAL', onClick: () => setStatus('critical'), variant: status === 'critical' ? 'selected' : 'default' }
                ]}
              />

              <div className="h-8 w-px bg-white/10 mx-2 hidden md:block" />

              <div className="flex bg-black/5 dark:bg-white/5 rounded-xl p-1 border border-white/5">
                <button
                  type="button"
                  onClick={() => setView('grid')}
                  className={`p-2.5 rounded-lg transition-all ${
                    view === 'grid' ? 'bg-white dark:bg-white/10 shadow-sm text-blue-600 dark:text-orange-500' : 'text-gray-400'
                  }`}
                >
                  <LayoutGrid size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => setView('table')}
                  className={`p-2.5 rounded-lg transition-all ${
                    view === 'table' ? 'bg-white dark:bg-white/10 shadow-sm text-blue-600 dark:text-orange-500' : 'text-gray-400'
                  }`}
                >
                  <List size={18} />
                </button>
              </div>
            </div>
          </div>
        </GlassCard>
      </div>

      <div className="relative z-10">
        {loading && (
          <GlassCard className="p-8">
            <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">Loading kiosks...</p>
          </GlassCard>
        )}
        {error && (
          <GlassCard className="p-8 border border-red-500/30">
            <p className="text-sm font-bold text-red-500 uppercase tracking-widest">{error}</p>
          </GlassCard>
        )}
        {!loading && !error && rows.length === 0 && (
          <div className="py-24 flex flex-col items-center justify-center text-center opacity-40">
            <Monitor size={64} className="text-gray-500 mb-6" />
            <h3 className="text-2xl font-black dark:text-white uppercase tracking-tighter">No Devices Found</h3>
            <p className="text-sm font-bold text-gray-500 uppercase mt-2">Adjust your filters or try a different asset tag.</p>
          </div>
        )}

        {!loading && !error && rows.length > 0 && view === 'grid' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {rows.map((kiosk) => {
              const statusValue = kiosk.status.toUpperCase();
              const isCritical = statusValue === 'CRITICAL';
              const isOffline = statusValue === 'OFFLINE';
              const statusColor = isCritical ? 'border-red-600' : isOffline ? 'border-red-500' : 'border-emerald-500';

              return (
                <div
                  key={kiosk.id}
                  onClick={() => onNavigateDetail?.(kiosk.id)}
                  className={`group relative glass-card p-6 rounded-[2rem] border-l-4 cursor-pointer transition-all duration-300 ${statusColor} ${
                    isCritical ? 'animate-[pulse_2s_infinite]' : ''
                  }`}
                >
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <h3 className="text-lg font-black dark:text-white tracking-tighter uppercase">{kiosk.id}</h3>
                      <p className="text-[10px] font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest truncate max-w-[140px] mt-1">
                        {kiosk.hotel}
                      </p>
                    </div>
                    <div className={`p-2 rounded-xl ${isOffline || isCritical ? 'bg-red-500/10 text-red-500' : 'bg-emerald-500/10 text-emerald-500'}`}>
                      {isOffline || isCritical ? <WifiOff size={18} /> : <Wifi size={18} />}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between py-2 border-y border-white/5">
                      <div className="flex items-center gap-2">
                        <Clock size={12} className="text-gray-400" />
                        <span className={`text-[9px] font-black uppercase tracking-widest ${isCritical || isOffline ? 'text-red-500' : 'text-emerald-500'}`}>
                          {kiosk.lastSeen}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Signal size={12} className={kiosk.signal > 50 ? 'text-emerald-500' : 'text-amber-500'} />
                        <span className="text-[10px] font-black dark:text-white">{kiosk.signal}%</span>
                      </div>
                    </div>

                    <PaperLevel level={kiosk.paper} />

                    <div className="flex items-center justify-between pt-2">
                      <span className="text-[9px] font-black text-gray-500 uppercase tracking-widest">{kiosk.firmware}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {!loading && !error && rows.length > 0 && view === 'table' && (
          <div className="space-y-0.5 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="px-8 py-5 grid grid-cols-12 gap-4 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 bg-black/10 dark:bg-white/5 rounded-t-[1.5rem] border-x border-t border-white/5">
              <div className="col-span-1 flex items-center">
                <CheckSquare size={14} className="opacity-30" />
              </div>
              <div className="col-span-2 flex items-center">Device ID</div>
              <div className="col-span-3 flex items-center">Hotel Identity</div>
              <div className="col-span-1 flex items-center">Status</div>
              <div className="col-span-1 flex items-center justify-center">Last Heartbeat</div>
              <div className="col-span-2 flex items-center justify-center">Paper Level</div>
              <div className="col-span-1 flex items-center justify-center">Firmware</div>
              <div className="col-span-1 flex items-center justify-end pr-2">Action</div>
            </div>

            <div className="space-y-2.5 pt-2.5">
              {rows.map((kiosk) => (
                <div
                  key={kiosk.id}
                  onClick={() => onNavigateDetail?.(kiosk.id)}
                  className="group relative grid grid-cols-12 gap-4 items-center p-5 rounded-[1.5rem] glass-card border-white/5 dark:border-white/10 transition-all cursor-pointer"
                >
                  <div
                    className="col-span-1"
                    onClick={(event) => {
                      event.stopPropagation();
                      toggleSelect(kiosk.id);
                    }}
                  >
                    {selectedKiosks.includes(kiosk.id) ? (
                      <CheckSquare size={18} className="text-blue-600 dark:text-orange-500" />
                    ) : (
                      <Square size={18} className="text-gray-500" />
                    )}
                  </div>
                  <div className="col-span-2 text-sm font-black dark:text-white font-mono">{kiosk.id}</div>
                  <div className="col-span-3">
                    <span className="text-sm font-bold dark:text-gray-300">{kiosk.hotel}</span>
                  </div>
                  <div className="col-span-1">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-1.5 h-1.5 rounded-full ${
                          kiosk.status.toLowerCase() === 'online' ? 'bg-emerald-500 shadow-[0_0_8px_currentColor]' : 'bg-red-500 shadow-[0_0_8px_currentColor]'
                        }`}
                      />
                      <span className="text-[10px] font-black uppercase tracking-widest dark:text-gray-400">{kiosk.status}</span>
                    </div>
                  </div>
                  <div className="col-span-1 text-center text-[10px] font-black text-gray-500 uppercase">{kiosk.lastSeen}</div>
                  <div className="col-span-2 px-4">
                    <PaperLevel level={kiosk.paper} />
                  </div>
                  <div className="col-span-1 flex justify-center">
                    <span className="text-[10px] font-mono font-bold text-gray-500">{kiosk.firmware}</span>
                  </div>
                  <div className="col-span-1 flex justify-end">
                    <GlassDropdown
                      trigger={
                        <button className="p-2.5 rounded-xl text-gray-400 hover:text-white transition-all">
                          <MoreVertical size={20} />
                        </button>
                      }
                      items={[
                        { icon: ExternalLink, label: 'Full Diagnostics', onClick: () => onNavigateDetail?.(kiosk.id), variant: 'primary' },
                        { icon: Clock, label: 'Shift Logs', onClick: () => {} },
                        { icon: Download, label: 'Update Firmware', onClick: () => {}, variant: 'warning' },
                        { icon: WifiOff, label: 'Force Reboot', onClick: () => {}, variant: 'danger' }
                      ]}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {!loading && !error && (
        <Pagination
          currentPage={Math.min(page, totalPages)}
          totalPages={totalPages}
          onPageChange={setPage}
          itemsPerPage={limit}
          onItemsPerPageChange={(value) => {
            setPage(1);
            setLimit(value);
          }}
          totalItems={total}
        />
      )}

      {selectedKiosks.length > 0 && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[100] w-full max-w-2xl px-4 animate-in slide-in-from-bottom-10">
          <div className="bg-gray-900 dark:bg-orange-600 p-5 rounded-[2rem] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.8)] border border-white/20 flex justify-between items-center">
            <div className="flex items-center gap-4 pl-4">
              <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center text-white">
                <ShieldCheck size={20} />
              </div>
              <span className="text-xs font-black uppercase tracking-[0.2em] text-white">{selectedKiosks.length} Devices Mapped</span>
            </div>
            <div className="flex gap-2">
              <button className="px-6 py-3 bg-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest text-white hover:bg-white/20 transition-all flex items-center gap-2">
                <Download size={14} /> Bulk Firmware
              </button>
              <button className="px-6 py-3 bg-white text-black rounded-xl text-[10px] font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all">
                Reboot Fleet
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default KioskFleet;
