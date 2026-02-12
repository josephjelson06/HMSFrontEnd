'use client';

import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Ban,
  ChevronDown,
  CreditCard,
  Filter,
  MoreVertical,
  RefreshCcw,
  Search,
  Zap
} from 'lucide-react';
import GlassCard from './ui/GlassCard';
import GlassDropdown from './ui/GlassDropdown';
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

  const filteredData = items
    .filter((item) => {
      const hotel = String(item.tenant_name ?? item.tenant_id ?? '').toLowerCase();
      const query = search.toLowerCase();
      const matchesSearch = hotel.includes(query);
      const planLabel = toUiStatus(String(item.plan_name ?? item.plan_code ?? item.plan_id ?? ''));
      const itemStatus = toUiStatus(item.status).toLowerCase();
      const matchesPlan = plan === 'all' || planLabel.toLowerCase() === plan;
      const matchesStatus = status === 'all' || itemStatus === status.replace('_', ' ');
      return matchesSearch && matchesPlan && matchesStatus;
    })
    .sort((a, b) => {
      const dateA = new Date(String(a.current_period_end ?? '')).getTime();
      const dateB = new Date(String(b.current_period_end ?? '')).getTime();
      return dateA - dateB;
    });

  const activeCount = filteredData.filter((item) => toUiStatus(item.status).toLowerCase() === 'active').length;
  const expiringCount = filteredData.filter((item) => toUiStatus(item.status).toLowerCase().includes('expiring')).length;
  const portfolioMrr = filteredData.reduce((acc, item) => acc + Number(item.price_cents ?? 0), 0);
  const totalPages = Math.max(1, Math.ceil(total / limit));

  const getStatusStyle = (statusLabel: string) => {
    const statusKey = statusLabel.toLowerCase();
    if (statusKey === 'active') return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
    if (statusKey.includes('expiring')) return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
    if (statusKey === 'expired') return 'bg-red-500/10 text-red-500 border-red-500/20';
    if (statusKey === 'cancelled') return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
    return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
  };

  const getRenewalDateStyle = (dateStr: string | null | undefined) => {
    if (!dateStr) return 'text-gray-500';
    const today = new Date();
    const renewal = new Date(dateStr);
    const diffDays = Math.ceil((renewal.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays < 0) return 'text-red-500 font-bold';
    if (diffDays <= 7) return 'text-amber-500 font-bold';
    return 'dark:text-gray-300';
  };

  return (
    <div className="p-8 space-y-8 min-h-screen pb-20 animate-in fade-in duration-500">
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter">Subscriptions Hub</h1>
          <p className="text-sm text-gray-500 font-bold uppercase tracking-widest mt-1">Lifecycle Management & Churn Prevention</p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <GlassCard className="py-2 px-5 border-white/5 flex items-center gap-3" noPadding>
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <div className="flex flex-col">
              <span className="text-[9px] font-bold text-gray-500 uppercase">Live Portfolio MRR</span>
              <span className="text-sm font-black dark:text-white">{centsToInr(portfolioMrr)}</span>
            </div>
          </GlassCard>
          <GlassCard className="py-2 px-5 border-white/5 flex items-center gap-3" noPadding>
            <AlertCircle size={16} className="text-amber-500" />
            <div className="flex flex-col">
              <span className="text-[9px] font-bold text-gray-500 uppercase">Attention Needed</span>
              <span className="text-sm font-black text-amber-500">
                {expiringCount} Expiring Soon • {activeCount} Active
              </span>
            </div>
          </GlassCard>
        </div>
      </div>

      <GlassCard className="flex flex-col lg:flex-row gap-4 items-center justify-between" noPadding>
        <div className="p-2 w-full flex-1 flex flex-col md:flex-row gap-2">
          <div className="relative group flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(event) => {
                setPage(1);
                setSearch(event.target.value);
              }}
              className="block w-full pl-10 pr-4 py-3 border-none rounded-xl bg-transparent text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none sm:text-sm font-bold"
              placeholder="Filter by Hotel Name..."
            />
          </div>

          <div className="flex items-center gap-2 px-2">
            <GlassDropdown
              trigger={
                <div className="flex items-center justify-between gap-3 px-5 py-2.5 bg-black/5 dark:bg-white/5 rounded-xl cursor-pointer hover:bg-black/10 transition-all min-w-[140px]">
                  <span className="text-[10px] font-black uppercase text-gray-700 dark:text-gray-300">
                    {plan === 'all' ? 'All Plans' : toUiStatus(plan)}
                  </span>
                  <ChevronDown size={14} className="text-gray-400" />
                </div>
              }
              items={[
                { label: 'All Plans', onClick: () => setPlan('all'), variant: plan === 'all' ? 'selected' : 'default' },
                { label: 'Starter', onClick: () => setPlan('starter'), variant: plan === 'starter' ? 'selected' : 'default' },
                { label: 'Professional', onClick: () => setPlan('professional'), variant: plan === 'professional' ? 'selected' : 'default' },
                { label: 'Enterprise', onClick: () => setPlan('enterprise'), variant: plan === 'enterprise' ? 'selected' : 'default' }
              ]}
            />

            <GlassDropdown
              trigger={
                <div className="flex items-center justify-between gap-3 px-5 py-2.5 bg-black/5 dark:bg-white/5 rounded-xl cursor-pointer hover:bg-black/10 transition-all min-w-[140px]">
                  <span className="text-[10px] font-black uppercase text-gray-700 dark:text-gray-300">
                    {status === 'all' ? 'All Status' : toUiStatus(status)}
                  </span>
                  <ChevronDown size={14} className="text-gray-400" />
                </div>
              }
              items={[
                { label: 'All Status', onClick: () => setStatus('all'), variant: status === 'all' ? 'selected' : 'default' },
                { label: 'Active', onClick: () => setStatus('active'), variant: status === 'active' ? 'selected' : 'default' },
                {
                  label: 'Expiring Soon',
                  onClick: () => setStatus('expiring_soon'),
                  variant: status === 'expiring_soon' ? 'selected' : 'default'
                },
                { label: 'Expired', onClick: () => setStatus('expired'), variant: status === 'expired' ? 'selected' : 'default' },
                { label: 'Cancelled', onClick: () => setStatus('cancelled'), variant: status === 'cancelled' ? 'selected' : 'default' }
              ]}
            />

            <button className="p-2.5 rounded-xl bg-black/5 dark:bg-white/5 text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">
              <Filter size={18} />
            </button>
          </div>
        </div>
      </GlassCard>

      <GlassCard noPadding className="overflow-hidden border-white/10">
        {loading && <p className="p-6 text-sm text-gray-500">Loading subscriptions...</p>}
        {error && <p className="p-6 text-sm text-red-500">{error}</p>}
        {!loading && !error && filteredData.length === 0 && <p className="p-6 text-sm text-gray-500">No subscriptions found.</p>}
        {!loading && !error && filteredData.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-black/10 dark:bg-white/5 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">
                  <th className="px-6 py-5">Hotel Name</th>
                  <th className="px-6 py-5">Plan</th>
                  <th className="px-6 py-5">Start Date</th>
                  <th className="px-6 py-5">Renewal Date</th>
                  <th className="px-6 py-5">Status</th>
                  <th className="px-6 py-5 text-center">Auto-Renew</th>
                  <th className="px-6 py-5 text-right">Price</th>
                  <th className="px-6 py-5 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredData.map((item) => {
                  const planLabel = toUiStatus(String(item.plan_name ?? item.plan_code ?? item.plan_id ?? 'Unknown'));
                  const statusLabel = toUiStatus(item.status);
                  const autoRenew = Boolean(item.auto_renew ?? false);
                  return (
                    <tr key={item.id} className="hover:bg-white/5 transition-colors group">
                      <td className="px-6 py-5 text-sm font-bold text-gray-900 dark:text-white">{item.tenant_name ?? item.tenant_id}</td>
                      <td className="px-6 py-5">
                        <span
                          className={`px-2 py-1 rounded-md text-[9px] font-black uppercase tracking-tighter border ${
                            planLabel.toLowerCase() === 'enterprise'
                              ? 'border-orange-500/30 text-orange-500'
                              : planLabel.toLowerCase() === 'professional'
                              ? 'border-purple-500/30 text-purple-500'
                              : 'border-blue-500/30 text-blue-500'
                          }`}
                        >
                          {planLabel}
                        </span>
                      </td>
                      <td className="px-6 py-5 text-xs font-mono font-medium dark:text-gray-400">{toUiDate(item.current_period_start ?? item.start_date)}</td>
                      <td className={`px-6 py-5 text-xs font-mono ${getRenewalDateStyle(item.current_period_end)}`}>
                        {toUiDate(item.current_period_end)}
                      </td>
                      <td className="px-6 py-5">
                        <div className={`px-3 py-1 rounded-full border w-fit text-[9px] font-black uppercase tracking-widest ${getStatusStyle(statusLabel)}`}>
                          {statusLabel}
                        </div>
                      </td>
                      <td className="px-6 py-5 text-center">
                        <div className="flex justify-center">
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" className="sr-only peer" checked={autoRenew} readOnly />
                            <div className="w-9 h-5 bg-gray-200 dark:bg-white/10 rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-emerald-500 after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all" />
                          </label>
                        </div>
                      </td>
                      <td className="px-6 py-5 text-right text-sm font-black dark:text-white">{centsToInr(Number(item.price_cents ?? 0))}</td>
                      <td className="px-6 py-5 text-center">
                        <GlassDropdown
                          trigger={
                            <button className="p-2 text-gray-400 hover:text-white">
                              <MoreVertical size={18} />
                            </button>
                          }
                          items={[
                            { icon: RefreshCcw, label: 'Change Plan', onClick: () => {} },
                            { icon: Zap, label: 'Extend Subscription', onClick: () => {} },
                            { icon: Ban, label: 'Cancel Subscription', onClick: () => {}, variant: 'danger', hasSeparatorAfter: false }
                          ]}
                        />
                      </td>
                    </tr>
                  );
                })}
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

      {!loading && !error && filteredData.length === 0 && (
        <div className="py-20 flex flex-col items-center justify-center text-center opacity-50">
          <CreditCard size={48} className="text-gray-500 mb-4" />
          <h3 className="text-xl font-bold dark:text-white">No matching subscriptions</h3>
          <p className="text-sm dark:text-gray-400 mt-2">Adjust your filters to find paying hotels.</p>
        </div>
      )}
    </div>
  );
};

export default Subscriptions;
