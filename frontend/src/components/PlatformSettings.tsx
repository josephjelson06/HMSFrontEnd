'use client';

import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import GlassCard from './ui/GlassCard';
import Pagination from './ui/Pagination';
import { adminSettingsApi } from '@/lib/api/admin/settings';
import { useDebouncedValue } from '@/lib/hooks/use-debounced-value';
import type { Setting } from '@/lib/types/settings';
import { toUiDate } from '@/lib/adapters/formatters';

const PlatformSettings: React.FC = () => {
  const [items, setItems] = useState<Setting[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 300);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [total, setTotal] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedValue, setSelectedValue] = useState('');
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const loadSettings = async () => {
    const response = await adminSettingsApi.list(page, limit, debouncedSearch || undefined);
    setItems(response.items ?? []);
    setTotal(response.pagination?.total ?? 0);
  };

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await adminSettingsApi.list(page, limit, debouncedSearch || undefined);
        if (!mounted) return;
        setItems(response.items ?? []);
        setTotal(response.pagination?.total ?? 0);
      } catch (err: unknown) {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : 'Failed to load settings');
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, [page, limit, debouncedSearch]);

  const startEdit = (item: Setting) => {
    setSelectedId(item.id);
    setSelectedValue(typeof item.value === 'string' ? item.value : JSON.stringify(item.value));
  };

  const saveSetting = async () => {
    if (!selectedId) return;
    setSaveMessage(null);
    setError(null);
    try {
      let parsed: unknown = selectedValue;
      try {
        parsed = JSON.parse(selectedValue);
      } catch {
        parsed = selectedValue;
      }
      await adminSettingsApi.update(selectedId, { value: parsed as never });
      setSaveMessage('Setting updated.');
      setSelectedId(null);
      setSelectedValue('');
      await loadSettings();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update setting');
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="p-8 space-y-8 min-h-screen pb-20 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter">Platform Settings</h1>
          <p className="text-sm text-gray-500 font-bold uppercase tracking-widest mt-1">Settings from `/admin/settings`</p>
        </div>
        {selectedId && (
          <button
            type="button"
            onClick={() => void saveSetting()}
            className="flex items-center gap-2 bg-blue-600 dark:bg-orange-500 text-white px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl"
          >
            <Save size={16} />
            Save Setting
          </button>
        )}
      </div>

      {saveMessage && <p className="text-sm text-emerald-500">{saveMessage}</p>}
      {error && <p className="text-sm text-red-500">{error}</p>}

      <GlassCard className="flex items-center gap-3" noPadding>
        <div className="px-4 py-3 w-full">
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by setting key..."
            className="w-full px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-sm"
          />
        </div>
      </GlassCard>

      <GlassCard noPadding className="overflow-hidden border-white/10">
        {loading && <p className="p-6 text-sm text-gray-500">Loading settings...</p>}
        {!loading && items.length === 0 && <p className="p-6 text-sm text-gray-500">No settings found.</p>}
        {!loading && items.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-black/10 dark:bg-white/5 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">
                  <th className="px-6 py-4">Key</th>
                  <th className="px-6 py-4">Value</th>
                  <th className="px-6 py-4">Description</th>
                  <th className="px-6 py-4">Updated</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {items.map((item) => (
                  <tr key={item.id}>
                    <td className="px-6 py-4 text-xs font-mono">{item.key}</td>
                    <td className="px-6 py-4 text-sm">
                      {selectedId === item.id ? (
                        <input
                          value={selectedValue}
                          onChange={(event) => setSelectedValue(event.target.value)}
                          className="w-full px-2 py-1 rounded bg-black/5 dark:bg-white/5 text-xs"
                        />
                      ) : (
                        <span>{typeof item.value === 'string' ? item.value : JSON.stringify(item.value)}</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">{item.description ?? '-'}</td>
                    <td className="px-6 py-4 text-xs text-gray-500">{toUiDate(item.updated_at)}</td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => startEdit(item)}
                        className="px-3 py-1.5 rounded-lg bg-black/5 dark:bg-white/5 text-xs uppercase font-bold"
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </GlassCard>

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
    </div>
  );
};

export default PlatformSettings;
