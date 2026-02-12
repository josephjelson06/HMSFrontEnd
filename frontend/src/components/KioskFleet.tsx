'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Monitor, Search } from 'lucide-react';
import GlassCard from './ui/GlassCard';
import Pagination from './ui/Pagination';
import { adminKiosksApi } from '@/lib/api/admin/kiosks';
import { useDebouncedValue } from '@/lib/hooks/use-debounced-value';
import type { Kiosk } from '@/lib/types/kiosks';
import { toKioskListItem } from '@/lib/adapters/admin';

interface KioskFleetProps {
  onNavigateDetail?: (id: string) => void;
}

const KioskFleet: React.FC<KioskFleetProps> = ({ onNavigateDetail }) => {
  const [items, setItems] = useState<(Kiosk & Record<string, unknown>)[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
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

  return (
    <div className="p-4 md:p-8 space-y-8 min-h-screen pb-20 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter uppercase leading-none">Kiosk Fleet</h1>
        <p className="text-[11px] font-bold text-gray-500 uppercase tracking-[0.2em] mt-2">API-backed device command center</p>
      </div>

      <GlassCard className="flex flex-col md:flex-row md:items-center gap-3" noPadding>
        <div className="relative flex-1 px-4 py-3">
          <Search size={16} className="absolute left-8 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(event) => {
              setPage(1);
              setSearch(event.target.value);
            }}
            placeholder="Search by ID, hotel, or location..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-sm"
          />
        </div>
        <div className="px-4 pb-3 md:pb-0">
          <select
            value={status}
            onChange={(event) => {
              setPage(1);
              setStatus(event.target.value);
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
        {loading && <p className="p-6 text-sm text-gray-500">Loading kiosks...</p>}
        {error && <p className="p-6 text-sm text-red-500">{error}</p>}
        {!loading && !error && rows.length === 0 && <p className="p-6 text-sm text-gray-500">No kiosk records found.</p>}
        {!loading && !error && rows.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-black/10 dark:bg-white/5 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">
                  <th className="px-6 py-4">Device</th>
                  <th className="px-6 py-4">Hotel</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Signal</th>
                  <th className="px-6 py-4">Battery</th>
                  <th className="px-6 py-4">Paper</th>
                  <th className="px-6 py-4">Last Seen</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {rows.map((row) => (
                  <tr key={row.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 font-semibold inline-flex items-center gap-2">
                      <Monitor size={14} />
                      {row.id}
                    </td>
                    <td className="px-6 py-4 text-sm">{row.hotel}</td>
                    <td className="px-6 py-4 text-xs uppercase">{row.status}</td>
                    <td className="px-6 py-4 text-sm">{row.signal}%</td>
                    <td className="px-6 py-4 text-sm">{row.battery}%</td>
                    <td className="px-6 py-4 text-sm">{row.paper}%</td>
                    <td className="px-6 py-4 text-xs text-gray-500">{row.lastSeen}</td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => onNavigateDetail?.(row.id)}
                        className="p-2 rounded-lg bg-black/5 dark:bg-white/5 hover:text-blue-600 dark:hover:text-orange-500"
                      >
                        <ExternalLink size={14} />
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

export default KioskFleet;
