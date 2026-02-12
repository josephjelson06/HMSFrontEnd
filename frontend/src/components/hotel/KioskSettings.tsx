'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Monitor, Save, Settings2, ShieldCheck, Signal, Zap } from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';
import Pagination from '@/components/ui/Pagination';
import { hotelKioskConfigApi } from '@/lib/api/hotel/kiosk-config';
import { hotelSettingsApi } from '@/lib/api/hotel/settings';
import { useDebouncedValue } from '@/lib/hooks/use-debounced-value';
import type { Kiosk } from '@/lib/types/kiosks';
import type { JsonValue, Setting } from '@/lib/types/settings';
import { toUiDate, toUiStatus } from '@/lib/adapters/formatters';

function stringifyValue(value: unknown): string {
  if (typeof value === 'string') return value;
  return JSON.stringify(value);
}

function parseValue(value: string): JsonValue {
  const trimmed = value.trim();
  if (trimmed === 'true') return true;
  if (trimmed === 'false') return false;
  if (trimmed === 'null') return null;
  if (trimmed !== '' && !Number.isNaN(Number(trimmed))) return Number(trimmed);
  try {
    return JSON.parse(trimmed) as JsonValue;
  } catch {
    return value;
  }
}

const KioskSettings: React.FC = () => {
  const [kiosks, setKiosks] = useState<Kiosk[]>([]);
  const [settings, setSettings] = useState<Setting[]>([]);
  const [settingsDraft, setSettingsDraft] = useState<Record<string, string>>({});

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 300);
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalItems, setTotalItems] = useState(0);

  const [savingId, setSavingId] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [kioskResponse, settingsResponse] = await Promise.all([
        hotelKioskConfigApi.kiosks({
          page: currentPage,
          limit: itemsPerPage,
          search: debouncedSearch || undefined,
          status: statusFilter === 'all' ? undefined : statusFilter
        }),
        hotelKioskConfigApi.settings(1, 100)
      ]);

      setKiosks(kioskResponse.items ?? []);
      setTotalItems(kioskResponse.pagination?.total ?? 0);
      setSettings(settingsResponse.items ?? []);
      setSettingsDraft(
        Object.fromEntries((settingsResponse.items ?? []).map((setting) => [setting.id, stringifyValue(setting.value)]))
      );
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load kiosk settings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, [currentPage, itemsPerPage, debouncedSearch, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));

  const sortedSettings = useMemo(() => {
    return [...settings].sort((a, b) => a.key.localeCompare(b.key));
  }, [settings]);

  const saveSetting = async (settingId: string) => {
    const current = settings.find((item) => item.id === settingId);
    if (!current) return;

    setSavingId(settingId);
    setError(null);
    try {
      await hotelSettingsApi.update(settingId, { value: parseValue(settingsDraft[settingId] ?? '') });
      await loadData();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update setting');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="p-8 space-y-8 min-h-screen pb-24 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-end gap-6">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter uppercase">Self-Service Config</h1>
          <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mt-1">Configure Guest Kiosk Behavior and UI</p>
        </div>
        <button
          onClick={() => void loadData()}
          disabled={loading}
          className="flex items-center gap-2 bg-blue-600 text-white px-10 py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest shadow-2xl hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-60"
        >
          <Save size={18} strokeWidth={3} />
          Sync to Hardware
        </button>
      </div>

      {error ? (
        <GlassCard className="border-red-500/30">
          <p className="text-sm text-red-500">{error}</p>
        </GlassCard>
      ) : null}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        <div className="xl:col-span-8 space-y-8">
          <GlassCard className="border-l-4 border-l-blue-600" noPadding>
            <div className="p-8 border-b border-white/10 flex items-center gap-3">
              <div className="p-2 rounded-xl bg-blue-500/10 text-blue-600"><Settings2 size={20} /></div>
              <h3 className="text-sm font-black uppercase tracking-[0.2em] dark:text-white">Workflow Governance</h3>
            </div>

            <div className="p-8 space-y-6">
              <div className="flex flex-col md:flex-row gap-3">
                <input
                  type="text"
                  value={search}
                  onChange={(event) => {
                    setCurrentPage(1);
                    setSearch(event.target.value);
                  }}
                  placeholder="Search kiosk name, id, or location..."
                  className="flex-1 px-4 py-3 rounded-2xl bg-black/5 dark:bg-white/5 text-sm"
                />

                <select
                  value={statusFilter}
                  onChange={(event) => {
                    setCurrentPage(1);
                    setStatusFilter(event.target.value);
                  }}
                  className="px-4 py-3 rounded-2xl bg-black/5 dark:bg-white/5 text-xs uppercase font-bold"
                >
                  <option value="all">All Status</option>
                  <option value="online">Online</option>
                  <option value="offline">Offline</option>
                  <option value="critical">Critical</option>
                </select>
              </div>

              <div className="space-y-4">
                {sortedSettings.length === 0 ? (
                  <p className="text-sm text-gray-500">No kiosk settings found.</p>
                ) : (
                  sortedSettings.map((setting) => (
                    <div key={setting.id} className="p-5 rounded-2xl bg-black/5 dark:bg-white/[0.02] border border-white/5 space-y-3">
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-gray-500">{setting.key}</p>
                        <p className="text-xs text-gray-500 mt-1">{setting.description ?? 'No description provided.'}</p>
                      </div>

                      <textarea
                        value={settingsDraft[setting.id] ?? ''}
                        onChange={(event) =>
                          setSettingsDraft((prev) => ({
                            ...prev,
                            [setting.id]: event.target.value
                          }))
                        }
                        rows={2}
                        className="w-full px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-sm"
                      />

                      <div className="flex justify-end">
                        <button
                          onClick={() => void saveSetting(setting.id)}
                          disabled={savingId === setting.id}
                          className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-black uppercase tracking-widest disabled:opacity-50"
                        >
                          {savingId === setting.id ? 'Saving...' : 'Save'}
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </GlassCard>
        </div>

        <div className="xl:col-span-4 space-y-6">
          <GlassCard className="sticky top-24">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500"><Monitor size={20} /></div>
                <h3 className="text-xs font-black uppercase tracking-[0.2em] dark:text-white">Assigned Hardware</h3>
              </div>
              <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">{totalItems} Units</span>
            </div>

            {loading ? <p className="text-sm text-gray-500">Loading kiosks...</p> : null}
            {!loading && kiosks.length === 0 ? <p className="text-sm text-gray-500">No kiosks assigned.</p> : null}

            <div className="space-y-4 mb-8">
              {kiosks.map((kiosk) => (
                <div key={kiosk.id} className="p-5 rounded-3xl bg-black/5 dark:bg-white/[0.02] border border-white/5 group">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h4 className="text-sm font-black dark:text-white">{kiosk.name}</h4>
                      <p className="text-[10px] font-mono text-gray-500 font-bold uppercase tracking-widest">{kiosk.device_id ?? kiosk.id}</p>
                    </div>
                    <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest border ${String(kiosk.status).toLowerCase() === 'online' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-red-500/10 text-red-500 border-red-500/20'}`}>
                      <div className={`w-1.5 h-1.5 rounded-full ${String(kiosk.status).toLowerCase() === 'online' ? 'bg-emerald-500 shadow-[0_0_5px_currentColor]' : 'bg-red-500'}`} />
                      {toUiStatus(kiosk.status)}
                    </div>
                  </div>
                  <div className="flex justify-between items-center pt-4 border-t border-white/5">
                    <div className="text-[9px] font-bold text-gray-500 uppercase">{kiosk.location ?? 'No location'}</div>
                    <div className="flex items-center gap-1 text-[9px] font-bold dark:text-gray-400 uppercase">
                      <Signal size={10} className="text-emerald-500" />
                      {toUiDate(kiosk.last_seen_at)}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <Pagination
              currentPage={Math.min(currentPage, totalPages)}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
              itemsPerPage={itemsPerPage}
              onItemsPerPageChange={(value) => {
                setCurrentPage(1);
                setItemsPerPage(value);
              }}
              totalItems={totalItems}
            />

            <div className="p-5 rounded-3xl bg-orange-500/10 border border-orange-500/20 flex gap-4 mt-6">
              <ShieldCheck size={24} className="text-orange-600 shrink-0" />
              <p className="text-[10px] font-medium text-orange-800 dark:text-orange-500 leading-relaxed">
                Hardware inventory is managed by platform support. Contact support to add or decommission kiosks.
              </p>
            </div>
          </GlassCard>

          <div className="p-8 rounded-[2.5rem] bg-blue-600 text-white shadow-2xl flex items-center gap-6">
            <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
              <Zap size={28} fill="currentColor" />
            </div>
            <div>
              <h4 className="text-sm font-black leading-tight mb-1 uppercase italic tracking-tighter">Pro-Tip</h4>
              <p className="text-[11px] font-medium opacity-90 leading-relaxed">
                Properties enabling self check-out usually improve room turnaround time.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default KioskSettings;
