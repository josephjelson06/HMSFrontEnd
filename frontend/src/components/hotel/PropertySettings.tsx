'use client';

import React, { useEffect, useState } from 'react';
import GlassCard from '@/components/ui/GlassCard';
import Pagination from '@/components/ui/Pagination';
import { hotelSettingsApi } from '@/lib/api/hotel/settings';
import { useDebouncedValue } from '@/lib/hooks/use-debounced-value';
import type { JsonValue, Setting } from '@/lib/types/settings';
import { toUiDate } from '@/lib/adapters/formatters';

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

const PropertySettings: React.FC = () => {
  const [items, setItems] = useState<Setting[]>([]);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 300);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);
  const [totalItems, setTotalItems] = useState(0);

  const [savingId, setSavingId] = useState<string | null>(null);

  const loadSettings = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await hotelSettingsApi.list(currentPage, itemsPerPage, debouncedSearch || undefined);
      setItems(response.items ?? []);
      setTotalItems(response.pagination?.total ?? 0);
      setDraft(
        Object.fromEntries((response.items ?? []).map((item) => [item.id, stringifyValue(item.value)]))
      );
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load property settings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadSettings();
  }, [currentPage, itemsPerPage, debouncedSearch]);

  const saveSetting = async (id: string) => {
    const setting = items.find((item) => item.id === id);
    if (!setting) return;

    setSavingId(id);
    setError(null);
    try {
      await hotelSettingsApi.update(id, { value: parseValue(draft[id] ?? '') });
      await loadSettings();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update setting');
    } finally {
      setSavingId(null);
    }
  };

  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));

  return (
    <div className="p-8 space-y-6 min-h-screen pb-20">
      <div>
        <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter">Property Settings</h1>
        <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mt-1">Configuration from `/hotel/settings`</p>
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}

      <GlassCard className="flex flex-col lg:flex-row gap-3 lg:items-center" noPadding>
        <div className="px-4 py-3 flex-1">
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Filter by key or description..."
            className="w-full px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-sm"
          />
        </div>
      </GlassCard>

      <GlassCard noPadding className="overflow-hidden border-white/10">
        {loading && <p className="p-6 text-sm text-gray-500">Loading settings...</p>}
        {!loading && items.length === 0 && <p className="p-6 text-sm text-gray-500">No settings found.</p>}

        {!loading && items.length > 0 && (
          <div className="divide-y divide-white/5">
            {items.map((item) => (
              <div key={item.id} className="p-6 grid grid-cols-1 lg:grid-cols-[1fr_2fr_auto] gap-4 items-start">
                <div>
                  <p className="text-xs font-black uppercase tracking-widest text-gray-500">{item.key}</p>
                  <p className="text-xs text-gray-500 mt-1">{item.description ?? 'No description'}</p>
                  <p className="text-[10px] text-gray-400 mt-1">Updated: {toUiDate(item.updated_at)}</p>
                </div>

                <textarea
                  rows={2}
                  value={draft[item.id] ?? ''}
                  onChange={(event) =>
                    setDraft((prev) => ({
                      ...prev,
                      [item.id]: event.target.value
                    }))
                  }
                  className="w-full px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-sm"
                />

                <button
                  onClick={() => void saveSetting(item.id)}
                  disabled={savingId === item.id}
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-black uppercase tracking-widest disabled:opacity-50"
                >
                  {savingId === item.id ? 'Saving...' : 'Save'}
                </button>
              </div>
            ))}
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
    </div>
  );
};

export default PropertySettings;
