'use client';

import React, { useEffect, useState } from 'react';
import GlassCard from './ui/GlassCard';
import Pagination from './ui/Pagination';
import { adminPlansApi } from '@/lib/api/admin/plans';
import { useDebouncedValue } from '@/lib/hooks/use-debounced-value';
import type { Plan } from '@/lib/types/plans';
import { centsToInr, toUiStatus } from '@/lib/adapters/formatters';

const Plans: React.FC = () => {
  const [items, setItems] = useState<(Plan & Record<string, unknown>)[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 300);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await adminPlansApi.list({
          page,
          limit,
          search: debouncedSearch || undefined
        });
        if (!mounted) return;
        setItems((response.items ?? []) as (Plan & Record<string, unknown>)[]);
        setTotal(response.pagination?.total ?? 0);
      } catch (err: unknown) {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : 'Failed to load plans');
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, [page, limit, debouncedSearch]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="p-8 space-y-8 min-h-screen pb-20 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter">Product Catalog</h1>
        <p className="text-sm text-gray-500 font-bold uppercase tracking-widest mt-1">Plans from `/admin/plans`</p>
      </div>

      <GlassCard className="flex items-center gap-3" noPadding>
        <div className="px-4 py-3 w-full">
          <input
            type="text"
            value={search}
            onChange={(event) => {
              setPage(1);
              setSearch(event.target.value);
            }}
            placeholder="Search plans..."
            className="w-full px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-sm"
          />
        </div>
      </GlassCard>

      <GlassCard noPadding className="overflow-hidden border-white/10">
        {loading && <p className="p-6 text-sm text-gray-500">Loading plans...</p>}
        {error && <p className="p-6 text-sm text-red-500">{error}</p>}
        {!loading && !error && items.length === 0 && <p className="p-6 text-sm text-gray-500">No plans found.</p>}
        {!loading && !error && items.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-black/10 dark:bg-white/5 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">
                  <th className="px-6 py-4">Plan</th>
                  <th className="px-6 py-4">Code</th>
                  <th className="px-6 py-4">Price</th>
                  <th className="px-6 py-4">Interval</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Subscribers</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {items.map((item) => (
                  <tr key={item.id}>
                    <td className="px-6 py-4 text-sm font-semibold">{item.name}</td>
                    <td className="px-6 py-4 text-xs uppercase">{item.code}</td>
                    <td className="px-6 py-4 text-sm font-bold">{centsToInr(item.price_cents)}</td>
                    <td className="px-6 py-4 text-xs uppercase">{toUiStatus(item.billing_interval)}</td>
                    <td className="px-6 py-4 text-xs uppercase">{item.is_active ? 'Active' : 'Inactive'}</td>
                    <td className="px-6 py-4 text-sm">{Number(item.subscribers_count ?? 0)}</td>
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

export default Plans;
