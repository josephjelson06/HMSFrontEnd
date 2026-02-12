'use client';

import React, { useEffect, useState } from 'react';
import GlassCard from './ui/GlassCard';
import Pagination from './ui/Pagination';
import { adminSubscriptionsApi } from '@/lib/api/admin/subscriptions';
import { useDebouncedValue } from '@/lib/hooks/use-debounced-value';
import type { Subscription } from '@/lib/types/subscriptions';
import { centsToInr, toUiDate, toUiStatus } from '@/lib/adapters/formatters';

const Subscriptions: React.FC = () => {
  const [items, setItems] = useState<(Subscription & Record<string, unknown>)[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 300);
  const [status, setStatus] = useState('all');
  const [plan, setPlan] = useState('all');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await adminSubscriptionsApi.list({
          page,
          limit,
          search: debouncedSearch || undefined,
          status: status === 'all' ? undefined : status,
          plan: plan === 'all' ? undefined : plan
        });
        if (!mounted) return;
        setItems((response.items ?? []) as (Subscription & Record<string, unknown>)[]);
        setTotal(response.pagination?.total ?? 0);
      } catch (err: unknown) {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : 'Failed to load subscriptions');
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, [page, limit, debouncedSearch, status, plan]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="p-8 space-y-8 min-h-screen pb-20 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter">Subscriptions Hub</h1>
        <p className="text-sm text-gray-500 font-bold uppercase tracking-widest mt-1">Lifecycle data from `/admin/subscriptions`</p>
      </div>

      <GlassCard className="flex flex-col md:flex-row gap-3 md:items-center" noPadding>
        <div className="px-4 py-3 flex-1">
          <input
            type="text"
            value={search}
            onChange={(event) => {
              setPage(1);
              setSearch(event.target.value);
            }}
            placeholder="Search by hotel or plan..."
            className="w-full px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-sm"
          />
        </div>
        <div className="px-4 pb-3 md:pb-0 flex gap-2">
          <select
            value={plan}
            onChange={(event) => {
              setPage(1);
              setPlan(event.target.value);
            }}
            className="px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-xs uppercase font-bold"
          >
            <option value="all">All Plans</option>
            <option value="starter">Starter</option>
            <option value="professional">Professional</option>
            <option value="enterprise">Enterprise</option>
          </select>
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
            <option value="expiring_soon">Expiring Soon</option>
            <option value="expired">Expired</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </GlassCard>

      <GlassCard noPadding className="overflow-hidden border-white/10">
        {loading && <p className="p-6 text-sm text-gray-500">Loading subscriptions...</p>}
        {error && <p className="p-6 text-sm text-red-500">{error}</p>}
        {!loading && !error && items.length === 0 && <p className="p-6 text-sm text-gray-500">No subscriptions found.</p>}
        {!loading && !error && items.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-black/10 dark:bg-white/5 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">
                  <th className="px-6 py-4">Hotel</th>
                  <th className="px-6 py-4">Plan</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Period Start</th>
                  <th className="px-6 py-4">Period End</th>
                  <th className="px-6 py-4">Auto Renew</th>
                  <th className="px-6 py-4">Price</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {items.map((item) => (
                  <tr key={item.id}>
                    <td className="px-6 py-4 text-sm font-semibold">{item.tenant_name ?? item.tenant_id}</td>
                    <td className="px-6 py-4 text-xs uppercase">{item.plan_name ?? item.plan_code ?? item.plan_id}</td>
                    <td className="px-6 py-4 text-xs uppercase">{toUiStatus(item.status)}</td>
                    <td className="px-6 py-4 text-xs text-gray-500">{toUiDate(item.current_period_start)}</td>
                    <td className="px-6 py-4 text-xs text-gray-500">{toUiDate(item.current_period_end)}</td>
                    <td className="px-6 py-4 text-xs uppercase">{String(Boolean(item.auto_renew))}</td>
                    <td className="px-6 py-4 text-sm font-bold">{centsToInr(Number(item.price_cents ?? 0))}</td>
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

export default Subscriptions;
