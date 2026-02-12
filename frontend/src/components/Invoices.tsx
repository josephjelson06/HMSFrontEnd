'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Calendar, CheckCircle2, Clock, Download, FileText } from 'lucide-react';
import GlassCard from './ui/GlassCard';
import Pagination from './ui/Pagination';
import { adminInvoicesApi } from '@/lib/api/admin/invoices';
import { useDebouncedValue } from '@/lib/hooks/use-debounced-value';
import type { Invoice } from '@/lib/types/invoices';
import { centsToInr, toUiDate, toUiStatus } from '@/lib/adapters/formatters';

function normalizeStatus(status: unknown): 'paid' | 'pending' | 'overdue' | 'failed' | 'other' {
  const value = String(status ?? '').toLowerCase();
  if (value === 'paid') return 'paid';
  if (value === 'pending') return 'pending';
  if (value === 'overdue') return 'overdue';
  if (value === 'failed') return 'failed';
  return 'other';
}

function StatusBadge({ status }: { status: string }) {
  const normalized = normalizeStatus(status);
  const styles: Record<string, string> = {
    paid: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    pending: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    overdue: 'bg-red-500/10 text-red-500 border-red-500/20',
    failed: 'bg-zinc-500/10 text-zinc-500 border-zinc-500/20',
    other: 'bg-blue-500/10 text-blue-500 border-blue-500/20'
  };

  return (
    <span className={`px-2.5 py-1 rounded-full border text-[10px] font-black uppercase tracking-widest ${styles[normalized]}`}>
      {toUiStatus(status)}
    </span>
  );
}

function SummaryCard({
  title,
  value,
  subtext,
  icon: Icon,
  color = 'text-gray-400'
}: {
  title: string;
  value: string;
  subtext: string;
  icon: React.ComponentType<{ size?: number; strokeWidth?: number }>;
  color?: string;
}) {
  return (
    <GlassCard className="flex flex-col justify-between h-36 relative group border-white/10">
      <div className="flex justify-between items-start gap-3">
        <div>
          <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">{title}</p>
          <h3 className="text-3xl font-black tracking-tighter dark:text-white">{value}</h3>
        </div>
        <div className={`p-2.5 rounded-xl bg-black/5 dark:bg-white/5 ${color}`}>
          <Icon size={20} strokeWidth={2.5} />
        </div>
      </div>
      <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500">{subtext}</p>
    </GlassCard>
  );
}

const Invoices: React.FC = () => {
  const [items, setItems] = useState<(Invoice & Record<string, unknown>)[]>([]);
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
        const response = await adminInvoicesApi.list({
          page,
          limit,
          search: debouncedSearch || undefined,
          status: status === 'all' ? undefined : status
        });
        if (!mounted) return;
        setItems((response.items ?? []) as (Invoice & Record<string, unknown>)[]);
        setTotal(response.pagination?.total ?? 0);
      } catch (err: unknown) {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : 'Failed to load invoices');
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, [page, limit, debouncedSearch, status]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  const metrics = useMemo(() => {
    let invoicedCents = 0;
    let paidCents = 0;
    let pendingCents = 0;
    let overdueCents = 0;

    for (const item of items) {
      const amount = Number(item.amount_cents ?? 0);
      invoicedCents += amount;

      const normalized = normalizeStatus(item.status);
      if (normalized === 'paid') paidCents += amount;
      if (normalized === 'pending') pendingCents += amount;
      if (normalized === 'overdue') overdueCents += amount;
    }

    return {
      invoicedCents,
      paidCents,
      pendingCents,
      overdueCents
    };
  }, [items]);

  return (
    <div className="p-8 space-y-8 min-h-screen pb-20 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter">The Money Trail</h1>
          <p className="text-sm text-gray-500 font-bold uppercase tracking-widest mt-1">B2B Billing Ledger</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-6 py-3 rounded-2xl border border-gray-200 dark:border-white/10 text-xs font-black uppercase tracking-widest hover:bg-black/5 dark:hover:bg-white/5 transition-all">
            <Calendar size={16} />
            Current Period
          </button>
          <button className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-gray-900 dark:bg-white text-white dark:text-black text-xs font-black uppercase tracking-widest shadow-xl hover:scale-[1.02] transition-all">
            <Download size={16} strokeWidth={3} />
            Bulk Export
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <SummaryCard title="Total Invoiced" value={centsToInr(metrics.invoicedCents)} subtext="Visible Rows" icon={FileText} />
        <SummaryCard title="Collected" value={centsToInr(metrics.paidCents)} subtext="Paid Status" icon={CheckCircle2} color="text-emerald-500" />
        <SummaryCard title="Pending" value={centsToInr(metrics.pendingCents)} subtext="Awaiting Payment" icon={Clock} color="text-amber-500" />
        <SummaryCard title="Overdue" value={centsToInr(metrics.overdueCents)} subtext="Past Due Date" icon={AlertCircle} color="text-red-500" />
      </div>

      <GlassCard className="flex flex-col lg:flex-row gap-4 items-center justify-between" noPadding>
        <div className="p-2 w-full flex-1 flex flex-col md:flex-row gap-2">
          <div className="relative group flex-1">
            <input
              type="text"
              value={search}
              onChange={(event) => {
                setPage(1);
                setSearch(event.target.value);
              }}
              className="block w-full px-4 py-3 border-none rounded-xl bg-transparent text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none sm:text-sm"
              placeholder="Search invoice number or hotel..."
            />
          </div>

          <div className="flex items-center gap-2 px-2">
            <select
              value={status}
              onChange={(event) => {
                setPage(1);
                setStatus(event.target.value);
              }}
              className="appearance-none bg-black/5 dark:bg-white/5 border-none rounded-xl px-4 py-2.5 text-xs font-bold text-gray-700 dark:text-gray-300 outline-none cursor-pointer"
            >
              <option value="all">All Status</option>
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
              <option value="overdue">Overdue</option>
              <option value="failed">Failed</option>
            </select>
          </div>
        </div>
      </GlassCard>

      <GlassCard noPadding className="overflow-hidden border-white/10">
        {loading && <p className="p-6 text-sm text-gray-500">Loading invoices...</p>}
        {error && <p className="p-6 text-sm text-red-500">{error}</p>}
        {!loading && !error && items.length === 0 && <p className="p-6 text-sm text-gray-500">No invoices found.</p>}
        {!loading && !error && items.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-black/10 dark:bg-white/5 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">
                  <th className="px-6 py-5">Invoice Number</th>
                  <th className="px-6 py-5">Hotel Name</th>
                  <th className="px-6 py-5">Plan</th>
                  <th className="px-6 py-5 text-right">Total Amount</th>
                  <th className="px-6 py-5">Issued</th>
                  <th className="px-6 py-5">Due Date</th>
                  <th className="px-6 py-5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {items.map((item) => {
                  const normalized = normalizeStatus(item.status);
                  return (
                    <tr
                      key={item.id}
                      className={`hover:bg-white/5 transition-all group border-l-4 ${
                        normalized === 'overdue'
                          ? 'border-red-500 bg-red-500/[0.02]'
                          : normalized === 'pending'
                            ? 'border-amber-500/40'
                            : 'border-transparent'
                      } ${normalized === 'failed' ? 'opacity-70' : ''}`}
                    >
                      <td className="px-6 py-5">
                        <span className="text-xs font-mono font-bold text-blue-600 dark:text-orange-500 underline underline-offset-4">
                          {item.invoice_number || item.id}
                        </span>
                      </td>
                      <td className="px-6 py-5 text-sm font-bold dark:text-white">{item.tenant_name ?? item.tenant_id}</td>
                      <td className="px-6 py-5 text-[11px] text-gray-500 font-medium uppercase tracking-tight">{item.plan_name ?? item.plan_code ?? '-'}</td>
                      <td className="px-6 py-5 text-right text-sm font-black dark:text-white">{centsToInr(item.amount_cents)}</td>
                      <td className="px-6 py-5 text-xs font-medium dark:text-gray-400">{toUiDate(item.issued_at)}</td>
                      <td className="px-6 py-5 text-xs font-medium dark:text-gray-400">{toUiDate(item.due_at)}</td>
                      <td className="px-6 py-5"><StatusBadge status={item.status} /></td>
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
    </div>
  );
};

export default Invoices;
