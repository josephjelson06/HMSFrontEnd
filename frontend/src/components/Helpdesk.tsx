'use client';

import React, { useEffect, useState } from 'react';
import GlassCard from './ui/GlassCard';
import Pagination from './ui/Pagination';
import { adminHelpdeskApi } from '@/lib/api/admin/helpdesk';
import { useDebouncedValue } from '@/lib/hooks/use-debounced-value';
import type { HelpdeskTicket } from '@/lib/types/helpdesk';
import { toUiDate, toUiStatus } from '@/lib/adapters/formatters';

const Helpdesk: React.FC = () => {
  const [items, setItems] = useState<(HelpdeskTicket & Record<string, unknown>)[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 300);
  const [status, setStatus] = useState('all');
  const [priority, setPriority] = useState('all');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await adminHelpdeskApi.list({
          page,
          limit,
          search: debouncedSearch || undefined,
          status: status === 'all' ? undefined : status,
          priority: priority === 'all' ? undefined : priority
        });
        if (!mounted) return;
        setItems((response.items ?? []) as (HelpdeskTicket & Record<string, unknown>)[]);
        setTotal(response.pagination?.total ?? 0);
      } catch (err: unknown) {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : 'Failed to load tickets');
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, [page, limit, debouncedSearch, status, priority]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="p-4 md:p-8 space-y-8 min-h-screen pb-24 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter uppercase leading-none">Support Helpdesk</h1>
        <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mt-2">Tickets from `/admin/helpdesk`</p>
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
            placeholder="Search by ID, subject, or hotel..."
            className="w-full px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-sm"
          />
        </div>
        <div className="px-4 pb-3 md:pb-0 flex gap-2">
          <select
            value={status}
            onChange={(event) => {
              setPage(1);
              setStatus(event.target.value);
            }}
            className="px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-xs uppercase font-bold"
          >
            <option value="all">All Status</option>
            <option value="open">Open</option>
            <option value="in progress">In Progress</option>
            <option value="waiting on client">Waiting on Client</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>
          <select
            value={priority}
            onChange={(event) => {
              setPage(1);
              setPriority(event.target.value);
            }}
            className="px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-xs uppercase font-bold"
          >
            <option value="all">All Priority</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
        </div>
      </GlassCard>

      <GlassCard noPadding className="overflow-hidden border-white/10">
        {loading && <p className="p-6 text-sm text-gray-500">Loading tickets...</p>}
        {error && <p className="p-6 text-sm text-red-500">{error}</p>}
        {!loading && !error && items.length === 0 && <p className="p-6 text-sm text-gray-500">No tickets found.</p>}
        {!loading && !error && items.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-black/10 dark:bg-white/5 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">
                  <th className="px-6 py-4">Ticket</th>
                  <th className="px-6 py-4">Hotel</th>
                  <th className="px-6 py-4">Priority</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Assignee</th>
                  <th className="px-6 py-4">Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {items.map((item) => (
                  <tr key={item.id}>
                    <td className="px-6 py-4">
                      <p className="text-sm font-semibold">{item.id}</p>
                      <p className="text-xs text-gray-500">{item.subject}</p>
                    </td>
                    <td className="px-6 py-4 text-sm">{item.tenant_name ?? '-'}</td>
                    <td className="px-6 py-4 text-xs uppercase">{toUiStatus(item.priority)}</td>
                    <td className="px-6 py-4 text-xs uppercase">{toUiStatus(item.status)}</td>
                    <td className="px-6 py-4 text-sm">{item.assigned_to ?? 'Unassigned'}</td>
                    <td className="px-6 py-4 text-xs text-gray-500">{toUiDate(item.updated_at)}</td>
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

export default Helpdesk;
