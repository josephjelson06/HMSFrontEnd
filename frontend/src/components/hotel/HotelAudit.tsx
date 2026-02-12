'use client';

import React, { useEffect, useState } from 'react';
import GlassCard from '@/components/ui/GlassCard';
import Pagination from '@/components/ui/Pagination';
import { hotelAuditApi } from '@/lib/api/hotel/audit';
import type { AuditLogRecord } from '@/lib/types/audit';
import { toUiDate, toUiStatus } from '@/lib/adapters/formatters';

type AuditRow = {
  id: string;
  timestamp: string;
  userId: string;
  action: string;
  module: string;
  description: string;
  ip: string;
};

function mapAudit(item: AuditLogRecord & Record<string, unknown>): AuditRow {
  return {
    id: item.id,
    timestamp: toUiDate(item.created_at),
    userId: String(item.user_id ?? item['actor_name'] ?? 'N/A'),
    action: toUiStatus(item.action),
    module: String(item['module'] ?? item.resource_type ?? 'System'),
    description: String(item['description'] ?? item.resource_id ?? 'No description'),
    ip: String(item.ip_address ?? 'N/A')
  };
}

const HotelAudit: React.FC = () => {
  const [rows, setRows] = useState<AuditRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [actionFilter, setActionFilter] = useState('all');
  const [userIdFilter, setUserIdFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalItems, setTotalItems] = useState(0);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await hotelAuditApi.list({
          page: currentPage,
          limit: itemsPerPage,
          user_id: userIdFilter || undefined,
          action: actionFilter === 'all' ? undefined : actionFilter
        });

        if (!mounted) return;
        setRows((response.items ?? []).map((item) => mapAudit(item as AuditLogRecord & Record<string, unknown>)));
        setTotalItems(response.pagination?.total ?? 0);
      } catch (err: unknown) {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : 'Failed to load hotel audit logs');
      } finally {
        if (mounted) setLoading(false);
      }
    };

    void load();
    return () => {
      mounted = false;
    };
  }, [currentPage, itemsPerPage, actionFilter, userIdFilter]);

  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));

  return (
    <div className="p-8 space-y-6 min-h-screen pb-20">
      <div>
        <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter">Audit Forensics</h1>
        <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mt-1">API-backed activity from `/hotel/audit`</p>
      </div>

      <GlassCard className="flex flex-col lg:flex-row gap-3 lg:items-center" noPadding>
        <div className="px-4 py-3 flex-1">
          <input
            type="text"
            value={userIdFilter}
            onChange={(event) => {
              setCurrentPage(1);
              setUserIdFilter(event.target.value);
            }}
            placeholder="Filter by user id..."
            className="w-full px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-sm"
          />
        </div>

        <div className="px-4 pb-3 lg:pb-0">
          <select
            value={actionFilter}
            onChange={(event) => {
              setCurrentPage(1);
              setActionFilter(event.target.value);
            }}
            className="px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-xs uppercase font-bold"
          >
            <option value="all">All Actions</option>
            <option value="CREATE">Create</option>
            <option value="UPDATE">Update</option>
            <option value="DELETE">Delete</option>
            <option value="LOGIN">Login</option>
            <option value="CHECKOUT">Checkout</option>
            <option value="NIGHT_AUDIT">Night Audit</option>
          </select>
        </div>
      </GlassCard>

      <GlassCard noPadding className="overflow-hidden border-white/10">
        {loading && <p className="p-6 text-sm text-gray-500">Loading audit logs...</p>}
        {error && <p className="p-6 text-sm text-red-500">{error}</p>}
        {!loading && !error && rows.length === 0 && <p className="p-6 text-sm text-gray-500">No audit logs found.</p>}

        {!loading && !error && rows.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-black/10 dark:bg-white/5 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">
                  <th className="px-6 py-4">Time</th>
                  <th className="px-6 py-4">User</th>
                  <th className="px-6 py-4">Action</th>
                  <th className="px-6 py-4">Module</th>
                  <th className="px-6 py-4">Description</th>
                  <th className="px-6 py-4 text-right">IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {rows.map((entry) => (
                  <tr key={entry.id}>
                    <td className="px-6 py-4 text-xs text-gray-500">{entry.timestamp}</td>
                    <td className="px-6 py-4 text-sm font-semibold dark:text-white">{entry.userId}</td>
                    <td className="px-6 py-4 text-xs uppercase">{entry.action}</td>
                    <td className="px-6 py-4 text-xs uppercase">{toUiStatus(entry.module)}</td>
                    <td className="px-6 py-4 text-sm">{entry.description}</td>
                    <td className="px-6 py-4 text-right text-xs text-gray-500">{entry.ip}</td>
                  </tr>
                ))}
              </tbody>
            </table>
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

export default HotelAudit;
