'use client';

import React, { useEffect, useMemo, useState } from 'react';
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
    <div className="p-8 space-y-6 min-h-screen pb-20">
      <div>
        <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter">Kiosk Settings</h1>
        <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mt-1">Hardware and config from `/hotel/kiosks` and `/hotel/settings`</p>
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}

      <GlassCard className="flex flex-col lg:flex-row gap-3 lg:items-center" noPadding>
        <div className="px-4 py-3 flex-1">
          <input
            type="text"
            value={search}
            onChange={(event) => {
              setCurrentPage(1);
              setSearch(event.target.value);
            }}
            placeholder="Search kiosk name, id, or location..."
            className="w-full px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-sm"
          />
        </div>

        <div className="px-4 pb-3 lg:pb-0">
          <select
            value={statusFilter}
            onChange={(event) => {
              setCurrentPage(1);
              setStatusFilter(event.target.value);
            }}
            className="px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-xs uppercase font-bold"
          >
            <option value="all">All Status</option>
            <option value="online">Online</option>
            <option value="offline">Offline</option>
            <option value="critical">Critical</option>
          </select>
        </div>
      </GlassCard>

      <GlassCard noPadding className="overflow-hidden border-white/10">
        <div className="px-6 py-4 border-b border-white/10 bg-black/5">
          <h2 className="text-sm font-black uppercase tracking-[0.2em] text-gray-500">Assigned Kiosks</h2>
        </div>

        {loading && <p className="p-6 text-sm text-gray-500">Loading kiosks...</p>}
        {!loading && kiosks.length === 0 && <p className="p-6 text-sm text-gray-500">No kiosks found.</p>}

        {!loading && kiosks.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-black/10 dark:bg-white/5 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">
                  <th className="px-6 py-4">Kiosk</th>
                  <th className="px-6 py-4">Device</th>
                  <th className="px-6 py-4">Location</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Last Seen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {kiosks.map((kiosk) => (
                  <tr key={kiosk.id}>
                    <td className="px-6 py-4">
                      <p className="text-sm font-semibold dark:text-white">{kiosk.name}</p>
                      <p className="text-xs text-gray-500">{kiosk.id}</p>
                    </td>
                    <td className="px-6 py-4 text-xs font-mono">{kiosk.device_id ?? '-'}</td>
                    <td className="px-6 py-4 text-sm">{kiosk.location ?? '-'}</td>
                    <td className="px-6 py-4 text-xs uppercase">{toUiStatus(kiosk.status)}</td>
                    <td className="px-6 py-4 text-right text-xs text-gray-500">{toUiDate(kiosk.last_seen_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </GlassCard>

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

      <GlassCard noPadding className="overflow-hidden border-white/10">
        <div className="px-6 py-4 border-b border-white/10 bg-black/5">
          <h2 className="text-sm font-black uppercase tracking-[0.2em] text-gray-500">Kiosk Configuration Keys</h2>
        </div>

        {sortedSettings.length === 0 ? (
          <p className="p-6 text-sm text-gray-500">No kiosk settings found.</p>
        ) : (
          <div className="divide-y divide-white/5">
            {sortedSettings.map((setting) => (
              <div key={setting.id} className="p-6 grid grid-cols-1 lg:grid-cols-[1fr_2fr_auto] gap-4 items-start">
                <div>
                  <p className="text-xs font-black uppercase tracking-widest text-gray-500">{setting.key}</p>
                  <p className="text-xs text-gray-500 mt-1">{setting.description ?? 'No description'}</p>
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

                <button
                  onClick={() => void saveSetting(setting.id)}
                  disabled={savingId === setting.id}
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-black uppercase tracking-widest disabled:opacity-50"
                >
                  {savingId === setting.id ? 'Saving...' : 'Save'}
                </button>
              </div>
            ))}
          </div>
        )}
      </GlassCard>
    </div>
  );
};

export default KioskSettings;
