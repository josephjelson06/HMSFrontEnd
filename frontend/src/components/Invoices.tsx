'use client';

import React, { useEffect, useState } from 'react';
import GlassCard from './ui/GlassCard';
import Pagination from './ui/Pagination';
import { adminInvoicesApi } from '@/lib/api/admin/invoices';
import { useDebouncedValue } from '@/lib/hooks/use-debounced-value';
import type { Invoice } from '@/lib/types/invoices';
import { centsToInr, toUiDate, toUiStatus } from '@/lib/adapters/formatters';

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

  return (
    <div className="p-8 space-y-8 min-h-screen pb-20 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter">Invoices</h1>
        <p className="text-sm text-gray-500 font-bold uppercase tracking-widest mt-1">Billing ledger from `/admin/invoices`</p>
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
            placeholder="Search by invoice number or hotel..."
            className="w-full px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-sm"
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
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="overdue">Overdue</option>
            <option value="failed">Failed</option>
          </select>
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
                  <th className="px-6 py-4">Invoice</th>
                  <th className="px-6 py-4">Hotel</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Issued</th>
                  <th className="px-6 py-4">Due</th>
                  <th className="px-6 py-4">Paid</th>
                  <th className="px-6 py-4 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {items.map((item) => (
                  <tr key={item.id}>
                    <td className="px-6 py-4 text-sm font-semibold">{item.invoice_number || item.id}</td>
                    <td className="px-6 py-4 text-sm">{item.tenant_name ?? item.tenant_id}</td>
                    <td className="px-6 py-4 text-xs uppercase">{toUiStatus(item.status)}</td>
                    <td className="px-6 py-4 text-xs text-gray-500">{toUiDate(item.issued_at)}</td>
                    <td className="px-6 py-4 text-xs text-gray-500">{toUiDate(item.due_at)}</td>
                    <td className="px-6 py-4 text-xs text-gray-500">{toUiDate(item.paid_at)}</td>
                    <td className="px-6 py-4 text-right text-sm font-bold">{centsToInr(item.amount_cents)}</td>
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

export default Invoices;
