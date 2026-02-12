'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, Download, ShieldAlert, ShieldCheck } from 'lucide-react';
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
  actionCode: string;
  module: string;
  description: string;
  ip: string;
};

function mapAudit(item: AuditLogRecord & Record<string, unknown>): AuditRow {
  const actionCode = String(item.action ?? '').toUpperCase();

  return {
    id: item.id,
    timestamp: toUiDate(item.created_at),
    userId: String(item.user_id ?? item['actor_name'] ?? 'N/A'),
    action: toUiStatus(item.action),
    actionCode,
    module: String(item['module'] ?? item.resource_type ?? 'System'),
    description: String(item['description'] ?? item.resource_id ?? 'No description'),
    ip: String(item.ip_address ?? 'N/A')
  };
}

function ActionBadge({ actionCode, action }: { actionCode: string; action: string }) {
  const styles: Record<string, string> = {
    CREATE: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
    UPDATE: 'text-amber-500 bg-amber-500/10 border-amber-500/20',
    DELETE: 'text-red-500 bg-red-500/10 border-red-500/20',
    LOGIN: 'text-blue-500 bg-blue-500/10 border-blue-500/20',
    CHECKOUT: 'text-purple-500 bg-purple-500/10 border-purple-500/20',
    NIGHT_AUDIT: 'text-white bg-blue-600 border-transparent shadow-lg shadow-blue-900/20'
  };

  const tone = styles[actionCode] ?? 'text-gray-500 bg-gray-500/10 border-gray-500/20';

  return (
    <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-md border w-fit text-[9px] font-black uppercase tracking-widest ${tone}`}>
      <span>{action}</span>
    </div>
  );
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

  const summary = useMemo(() => {
    const nightAudit = rows.filter((row) => row.actionCode === 'NIGHT_AUDIT').length;
    const risky = rows.filter((row) => row.actionCode === 'DELETE').length;
    return {
      nightAudit,
      risky
    };
  }, [rows]);

  return (
    <div className="p-8 space-y-8 min-h-screen pb-24 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter uppercase">Audit Forensic</h1>
          <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mt-1">Immutable Accountability Ledger</p>
        </div>
        <div className="flex gap-3">
          <div className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600">
            <ShieldCheck size={18} strokeWidth={3} />
            <span className="text-[10px] font-black uppercase tracking-widest">Logs Signed</span>
          </div>
          <button className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-gray-900 dark:bg-white text-white dark:text-black text-[10px] font-black uppercase tracking-widest shadow-xl hover:scale-105 transition-all">
            <Download size={16} strokeWidth={3} />
            Export CAR
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <GlassCard>
          <p className="text-[10px] font-black uppercase tracking-widest text-gray-500">Events (Visible)</p>
          <p className="text-3xl font-black mt-2 dark:text-white">{rows.length}</p>
        </GlassCard>
        <GlassCard>
          <p className="text-[10px] font-black uppercase tracking-widest text-gray-500">Night Audit Entries</p>
          <p className="text-3xl font-black mt-2 text-blue-500">{summary.nightAudit}</p>
        </GlassCard>
        <GlassCard>
          <p className="text-[10px] font-black uppercase tracking-widest text-gray-500">Delete Actions</p>
          <p className="text-3xl font-black mt-2 text-red-500">{summary.risky}</p>
        </GlassCard>
      </div>

      <GlassCard className="flex flex-col lg:flex-row gap-4 items-center justify-between" noPadding>
        <div className="p-2 w-full flex-1 flex flex-col md:flex-row gap-2">
          <div className="relative group flex-1">
            <input
              type="text"
              value={userIdFilter}
              onChange={(event) => {
                setCurrentPage(1);
                setUserIdFilter(event.target.value);
              }}
              className="block w-full px-4 py-3 border-none rounded-xl bg-transparent text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none sm:text-sm font-bold"
              placeholder="Filter by user ID..."
            />
          </div>

          <div className="flex items-center gap-2 px-2">
            <select
              value={actionFilter}
              onChange={(event) => {
                setCurrentPage(1);
                setActionFilter(event.target.value);
              }}
              className="appearance-none bg-black/5 dark:bg-white/5 border-none rounded-xl px-4 py-2.5 text-[10px] font-black uppercase text-gray-700 dark:text-gray-300 outline-none cursor-pointer"
            >
              <option value="all">All Actions</option>
              <option value="CREATE">Create</option>
              <option value="UPDATE">Update</option>
              <option value="DELETE">Delete</option>
              <option value="LOGIN">Login</option>
              <option value="CHECKOUT">Checkout</option>
              <option value="NIGHT_AUDIT">Night Audit</option>
            </select>
            <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-black/5 dark:bg-white/5 text-[10px] font-black uppercase tracking-widest text-gray-500 hover:text-white transition-all">
              <Calendar size={14} />
              Range
            </button>
          </div>
        </div>
      </GlassCard>

      <GlassCard noPadding className="overflow-hidden border-white/10 shadow-2xl">
        {loading && <p className="p-6 text-sm text-gray-500">Loading audit logs...</p>}
        {error && <p className="p-6 text-sm text-red-500">{error}</p>}
        {!loading && !error && rows.length === 0 && <p className="p-6 text-sm text-gray-500">No audit logs found.</p>}

        {!loading && !error && rows.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-black/10 dark:bg-white/5 text-[9px] font-black uppercase tracking-[0.2em] text-gray-500 border-b border-white/5">
                  <th className="px-8 py-6 w-48">Timestamp</th>
                  <th className="px-8 py-6 w-48">User Identity</th>
                  <th className="px-8 py-6 w-40">Action</th>
                  <th className="px-8 py-6 w-40">Module</th>
                  <th className="px-8 py-6 min-w-[300px]">Description</th>
                  <th className="px-8 py-6 text-right pr-10">Access Node</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {rows.map((entry) => (
                  <tr
                    key={entry.id}
                    className={`hover:bg-white/5 transition-all group border-l-4 border-transparent hover:border-orange-500 ${entry.actionCode === 'NIGHT_AUDIT' ? 'bg-blue-600/[0.03] border-l-blue-600' : ''}`}
                  >
                    <td className="px-8 py-5 text-xs font-mono font-medium text-gray-500 whitespace-nowrap">{entry.timestamp}</td>
                    <td className="px-8 py-5 text-sm font-black dark:text-white">{entry.userId}</td>
                    <td className="px-8 py-5">
                      <ActionBadge actionCode={entry.actionCode} action={entry.action} />
                    </td>
                    <td className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-gray-500">{toUiStatus(entry.module)}</td>
                    <td className="px-8 py-5">
                      <p className={`text-sm font-medium leading-relaxed ${entry.actionCode === 'NIGHT_AUDIT' ? 'text-blue-500 font-bold' : 'dark:text-gray-300'}`}>
                        {entry.description}
                      </p>
                    </td>
                    <td className="px-8 py-5 text-right pr-10 text-[10px] font-mono font-bold text-gray-500 uppercase">{entry.ip}</td>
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="p-8 rounded-[2.5rem] bg-gray-900 text-white shadow-2xl flex items-center gap-6">
          <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center shrink-0">
            <ShieldCheck size={28} />
          </div>
          <div>
            <h4 className="text-sm font-black leading-tight mb-1 uppercase italic tracking-tighter">System Integrity</h4>
            <p className="text-[11px] font-medium opacity-80 leading-relaxed">
              Shift logs are synced to HQ on schedule and retained as immutable records.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4 p-6 rounded-[2.5rem] bg-amber-500/5 border border-amber-500/20">
          <ShieldAlert size={24} className="text-amber-500 shrink-0" />
          <p className="text-[11px] font-medium text-gray-500 leading-relaxed">
            Privileged or destructive actions should be reviewed at least once per shift.
          </p>
        </div>
      </div>
    </div>
  );
};

export default HotelAudit;
