'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Building2, ExternalLink, LogIn, Search } from 'lucide-react';
import GlassCard from './ui/GlassCard';
import Pagination from './ui/Pagination';
import { hotelAdminApi } from '@/lib/api/admin/hotels';
import { useDebouncedValue } from '@/lib/hooks/use-debounced-value';
import type { Hotel } from '@/lib/types/tenant';
import { toHotelListItem } from '@/lib/adapters/admin';

interface HotelsProps {
  onSelectHotel: (hotelId: string) => void;
  onLoginAsAdmin?: (tenantId: string, hotelName: string) => void;
}

const Hotels: React.FC<HotelsProps> = ({ onSelectHotel, onLoginAsAdmin }) => {
  const [items, setItems] = useState<(Hotel & Record<string, unknown>)[]>([]);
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
        const response = await hotelAdminApi.list({
          page,
          limit,
          search: debouncedSearch || undefined,
          status: status === 'all' ? undefined : status
        });
        if (!mounted) return;
        setItems((response.items ?? []) as (Hotel & Record<string, unknown>)[]);
        setTotal(response.pagination?.total ?? 0);
      } catch (err: unknown) {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : 'Failed to load hotels');
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, [page, limit, debouncedSearch, status]);

  const rows = useMemo(() => items.map(toHotelListItem), [items]);
  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="p-4 md:p-8 space-y-8 min-h-screen pb-24 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter uppercase leading-none">
          Hotels Registry
        </h1>
        <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mt-2">
          API-backed tenant list
        </p>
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
            placeholder="Search by hotel, owner, email or GSTIN..."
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
            <option value="active">Active</option>
            <option value="onboarding">Onboarding</option>
            <option value="past_due">Past Due</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>
      </GlassCard>

      <GlassCard noPadding className="overflow-hidden border-white/10">
        {loading && <p className="p-6 text-sm text-gray-500">Loading hotels...</p>}
        {error && <p className="p-6 text-sm text-red-500">{error}</p>}
        {!loading && !error && rows.length === 0 && <p className="p-6 text-sm text-gray-500">No hotels found.</p>}
        {!loading && !error && rows.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-black/10 dark:bg-white/5 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">
                  <th className="px-6 py-4">Hotel</th>
                  <th className="px-6 py-4">Owner</th>
                  <th className="px-6 py-4">Plan</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Kiosks</th>
                  <th className="px-6 py-4">MRR</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {rows.map((row) => (
                  <tr key={row.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4">
                      <button
                        type="button"
                        onClick={() => onSelectHotel(row.id)}
                        className="text-sm font-black text-blue-600 dark:text-orange-500 hover:underline inline-flex items-center gap-2"
                      >
                        <Building2 size={14} />
                        {row.name}
                      </button>
                      <p className="text-xs text-gray-500 mt-1">{row.address}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-semibold">{row.owner}</p>
                      <p className="text-xs text-gray-500">{row.email}</p>
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold">{row.plan}</td>
                    <td className="px-6 py-4 text-xs uppercase font-bold">{row.status}</td>
                    <td className="px-6 py-4 text-sm">{row.kiosks}</td>
                    <td className="px-6 py-4 text-sm font-bold">{row.mrr}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectHotel(row.id)}
                          className="p-2 rounded-lg bg-black/5 dark:bg-white/5 hover:text-blue-600 dark:hover:text-orange-500"
                          title="View hotel"
                        >
                          <ExternalLink size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onLoginAsAdmin?.(row.id, row.name)}
                          className="p-2 rounded-lg bg-black/5 dark:bg-white/5 hover:text-blue-600 dark:hover:text-orange-500"
                          title="Impersonate"
                        >
                          <LogIn size={14} />
                        </button>
                      </div>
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

export default Hotels;
