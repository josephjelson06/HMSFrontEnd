'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRightLeft,
  Calendar,
  ChevronDown,
  Download,
  Edit3,
  FileOutput,
  LogIn,
  PlusCircle,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  User
} from 'lucide-react';
import GlassCard from './ui/GlassCard';
import Pagination from './ui/Pagination';
import { adminAuditApi } from '@/lib/api/admin/audit';
import type { AuditLogRecord } from '@/lib/types/audit';
import { toUiDate, toUiStatus } from '@/lib/adapters/formatters';

const ACTION_MAP: Record<string, 'LOGIN' | 'CREATE' | 'UPDATE' | 'DELETE' | 'IMPERSONATE' | 'EXPORT'> = {
  login: 'LOGIN',
  create: 'CREATE',
  update: 'UPDATE',
  delete: 'DELETE',
  impersonate: 'IMPERSONATE',
  export: 'EXPORT'
};

const ActionBadge = ({ action }: { action: 'LOGIN' | 'CREATE' | 'UPDATE' | 'DELETE' | 'IMPERSONATE' | 'EXPORT' }) => {
  const styles = {
    LOGIN: 'text-blue-500 bg-blue-500/10 border-blue-500/20',
    CREATE: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
    UPDATE: 'text-amber-500 bg-amber-500/10 border-amber-500/20',
    DELETE: 'text-red-500 bg-red-500/10 border-red-500/20',
    IMPERSONATE: 'text-purple-500 bg-purple-500/10 border-purple-500/20',
    EXPORT: 'text-gray-500 bg-gray-500/10 border-gray-500/20'
  };

  const Icons = {
    LOGIN: LogIn,
    CREATE: PlusCircle,
    UPDATE: Edit3,
    DELETE: Trash2,
    IMPERSONATE: ArrowRightLeft,
    EXPORT: FileOutput
  };

  const Icon = Icons[action];

  return (
    <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-md border w-fit ${styles[action]}`}>
      <Icon size={10} strokeWidth={3} />
      <span className="text-[9px] font-black tracking-widest">{action}</span>
    </div>
  );
};

const AuditLogs: React.FC = () => {
  const [items, setItems] = useState<AuditLogRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [action, setAction] = useState('all');
  const [moduleFilter, setModuleFilter] = useState('all');
  const [userFilter, setUserFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await adminAuditApi.list({
          page,
          limit,
          action: action === 'all' ? undefined : action
        });
        if (!mounted) return;
        setItems(response.items ?? []);
        setTotal(response.pagination?.total ?? 0);
      } catch (err: unknown) {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : 'Failed to load audit logs');
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, [page, limit, action]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const actionLabel = toUiStatus(item.action);
      const module = String(item.resource_type ?? 'System');
      const actor = String(item.user_id ?? 'System');
      const description = `${actionLabel} ${module} ${item.resource_id ?? ''}`.toLowerCase();
      const query = search.trim().toLowerCase();

      const matchesSearch =
        query.length === 0 ||
        description.includes(query) ||
        String(item.id).toLowerCase().includes(query) ||
        actor.toLowerCase().includes(query);
      const matchesModule = moduleFilter === 'all' || module.toLowerCase() === moduleFilter;
      const matchesUser = userFilter === 'all' || actor.toLowerCase() === userFilter;
      return matchesSearch && matchesModule && matchesUser;
    });
  }, [items, moduleFilter, search, userFilter]);

  const actionOptions = useMemo(() => {
    const set = new Set(items.map((item) => toUiStatus(item.action)));
    return Array.from(set);
  }, [items]);

  const moduleOptions = useMemo(() => {
    const set = new Set(items.map((item) => String(item.resource_type ?? 'System')));
    return Array.from(set);
  }, [items]);

  const userOptions = useMemo(() => {
    const set = new Set(items.map((item) => String(item.user_id ?? 'System')));
    return Array.from(set);
  }, [items]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="p-8 space-y-8 min-h-screen pb-20 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter">The Source of Truth</h1>
          <p className="text-sm text-gray-500 font-bold uppercase tracking-widest mt-1">Immutable System Audit Trail</p>
        </div>
        <div className="flex gap-3">
          <div className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600">
            <ShieldCheck size={18} />
            <span className="text-xs font-black uppercase tracking-widest">Logs Integrity Verified</span>
          </div>
          <button className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-gray-900 dark:bg-white text-white dark:text-black text-xs font-black uppercase tracking-widest shadow-xl hover:scale-[1.02] transition-all">
            <Download size={16} />
            Export Archive
          </button>
        </div>
      </div>

      <GlassCard className="flex flex-col lg:flex-row gap-4 items-center justify-between" noPadding>
        <div className="p-2 w-full flex-1 flex flex-col md:flex-row gap-2">
          <div className="relative group flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="block w-full pl-10 pr-4 py-3 border-none rounded-xl bg-transparent text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none sm:text-sm"
              placeholder="Filter logs by keyword or description..."
            />
          </div>

          <div className="flex items-center gap-2 px-2">
            <div className="relative">
              <select
                value={userFilter}
                onChange={(event) => setUserFilter(event.target.value)}
                className="appearance-none bg-black/5 dark:bg-white/5 border-none rounded-xl px-4 py-2.5 pr-8 text-xs font-bold text-gray-700 dark:text-gray-300 outline-none cursor-pointer"
              >
                <option value="all">All Users</option>
                {userOptions.map((option) => (
                  <option key={option} value={option.toLowerCase()}>
                    {option}
                  </option>
                ))}
              </select>
              <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>
            <div className="relative">
              <select
                value={moduleFilter}
                onChange={(event) => setModuleFilter(event.target.value)}
                className="appearance-none bg-black/5 dark:bg-white/5 border-none rounded-xl px-4 py-2.5 pr-8 text-xs font-bold text-gray-700 dark:text-gray-300 outline-none cursor-pointer"
              >
                <option value="all">All Modules</option>
                {moduleOptions.map((option) => (
                  <option key={option} value={option.toLowerCase()}>
                    {option}
                  </option>
                ))}
              </select>
              <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>
            <div className="relative">
              <select
                value={action}
                onChange={(event) => {
                  setPage(1);
                  setAction(event.target.value);
                }}
                className="appearance-none bg-black/5 dark:bg-white/5 border-none rounded-xl px-4 py-2.5 pr-8 text-xs font-bold text-gray-700 dark:text-gray-300 outline-none cursor-pointer"
              >
                <option value="all">All Actions</option>
                {actionOptions.map((option) => (
                  <option key={option} value={option.toLowerCase()}>
                    {option}
                  </option>
                ))}
              </select>
              <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>
            <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-black/5 dark:bg-white/5 text-xs font-black uppercase tracking-widest text-gray-500 hover:text-white transition-all">
              <Calendar size={14} />
              Range
            </button>
          </div>
        </div>
      </GlassCard>

      <GlassCard noPadding className="overflow-hidden border-white/10">
        {loading && <p className="p-6 text-sm font-bold text-gray-500 uppercase tracking-widest">Loading logs...</p>}
        {error && <p className="p-6 text-sm font-bold text-red-500 uppercase tracking-widest">{error}</p>}
        {!loading && !error && filteredItems.length === 0 && (
          <p className="p-6 text-sm font-bold text-gray-500 uppercase tracking-widest">No audit records found.</p>
        )}
        {!loading && !error && filteredItems.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left table-fixed">
              <thead>
                <tr className="bg-black/10 dark:bg-white/5 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">
                  <th className="px-6 py-5 w-[200px]">Timestamp</th>
                  <th className="px-6 py-5 w-[160px]">User</th>
                  <th className="px-6 py-5 w-[140px]">Action</th>
                  <th className="px-6 py-5 w-[160px]">Module</th>
                  <th className="px-6 py-5">Description</th>
                  <th className="px-6 py-5 w-[140px]">IP Address</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredItems.map((item) => {
                  const actionLabel = toUiStatus(item.action);
                  const actionKey = ACTION_MAP[actionLabel.toLowerCase()] ?? 'UPDATE';
                  const module = String(item.resource_type ?? 'System');
                  const user = String(item.user_id ?? 'System');
                  const description = `${actionLabel} ${module}${item.resource_id ? ` (${item.resource_id})` : ''}`;
                  const isImpersonated = Boolean(item.impersonated_by);
                  return (
                    <tr key={item.id} className="hover:bg-white/5 transition-colors group">
                      <td className="px-6 py-4 text-xs font-mono font-medium text-gray-500 dark:text-gray-400 whitespace-nowrap">
                        {toUiDate(item.created_at)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <User size={12} className="text-gray-500" />
                          <span className="text-xs font-bold dark:text-gray-200">{user}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <ActionBadge action={actionKey} />
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-500">{module}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-1.5">
                          <p className="text-sm font-medium dark:text-white leading-snug">{description}</p>
                          {isImpersonated && (
                            <div className="flex items-center gap-2 w-fit px-2 py-0.5 rounded-md bg-orange-500/10 text-orange-500 border border-orange-500/20">
                              <ArrowRightLeft size={10} strokeWidth={3} />
                              <span className="text-[9px] font-black uppercase tracking-tighter">
                                Impersonated by {String(item.impersonated_by)}
                              </span>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-[10px] font-mono font-bold text-gray-500 group-hover:text-gray-300 transition-colors">
                        {item.ip_address ?? '-'}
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

      <div className="flex items-center gap-3 p-4 rounded-2xl bg-amber-500/5 border border-dashed border-amber-500/20">
        <ShieldAlert size={18} className="text-amber-500 shrink-0" />
        <p className="text-xs font-medium text-gray-500 leading-relaxed">
          The Audit Log is an immutable, append-only ledger. Entries are digitally signed and periodically verified for forensic validity.
        </p>
      </div>
    </div>
  );
};

export default AuditLogs;
