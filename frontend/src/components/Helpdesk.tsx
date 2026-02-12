'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Building2, CheckCircle2, LayoutGrid, List, Plus, Search } from 'lucide-react';
import GlassCard from './ui/GlassCard';
import Pagination from './ui/Pagination';
import { adminHelpdeskApi } from '@/lib/api/admin/helpdesk';
import { useDebouncedValue } from '@/lib/hooks/use-debounced-value';
import type { HelpdeskTicket } from '@/lib/types/helpdesk';
import { toUiDate, toUiStatus } from '@/lib/adapters/formatters';
import HelpdeskDetailModal from './HelpdeskDetailModal';

type ViewMode = 'table' | 'kanban';
type Priority = 'Low' | 'Medium' | 'High' | 'Critical';
type Status = 'Open' | 'In Progress' | 'Waiting on Client' | 'Resolved' | 'Closed';

const PriorityBadge = ({ priority }: { priority: Priority }) => {
  const styles = {
    Low: 'bg-gray-500/10 text-gray-500 border-gray-500/20',
    Medium: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
    High: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    Critical: 'bg-red-600 text-white shadow-lg shadow-red-900/40 font-black border-transparent'
  };
  return (
    <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest border ${styles[priority]}`}>
      {priority}
    </span>
  );
};

const StatusBadge = ({ status }: { status: Status }) => {
  const styles = {
    Open: 'bg-blue-600 text-white shadow-lg shadow-blue-900/20',
    'In Progress': 'bg-purple-500 text-white shadow-lg shadow-purple-900/20',
    'Waiting on Client': 'bg-amber-500 text-white shadow-lg shadow-amber-900/20',
    Resolved: 'bg-emerald-500 text-white shadow-lg shadow-emerald-900/20',
    Closed: 'bg-gray-500 text-white shadow-lg shadow-gray-900/20'
  };
  return <span className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${styles[status]}`}>{status}</span>;
};

const Helpdesk: React.FC = () => {
  const [items, setItems] = useState<(HelpdeskTicket & Record<string, unknown>)[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('table');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 300);
  const [status, setStatus] = useState('all');
  const [priority, setPriority] = useState('all');
  const [selectedTicket, setSelectedTicket] = useState<Record<string, unknown> | null>(null);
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

  const normalizedItems = useMemo(
    () =>
      items.map((item) => ({
        id: String(item.id),
        hotel: String(item.tenant_name ?? 'Unknown Property'),
        subject: String(item.subject ?? 'Untitled Ticket'),
        category: 'General',
        priority: toUiStatus(item.priority) as Priority,
        status: toUiStatus(item.status) as Status,
        assignedTo: String(item.assigned_to ?? 'Unassigned'),
        createdDate: toUiDate(item.created_at),
        lastUpdated: toUiDate(item.updated_at),
        slaBreached: false,
        linkedKiosk: undefined as string | undefined
      })),
    [items]
  );

  const filteredTickets = useMemo(() => {
    return normalizedItems.filter((ticket) => {
      const matchesSearch =
        ticket.subject.toLowerCase().includes(search.toLowerCase()) ||
        ticket.id.toLowerCase().includes(search.toLowerCase()) ||
        ticket.hotel.toLowerCase().includes(search.toLowerCase());
      return matchesSearch;
    });
  }, [normalizedItems, search]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  const KanbanColumn = ({ columnStatus, tickets }: { columnStatus: Status; tickets: typeof filteredTickets }) => (
    <div className="flex flex-col gap-4 min-w-[300px] flex-1">
      <div className="flex items-center justify-between px-2">
        <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">{columnStatus}</h3>
        <span className="px-2 py-0.5 rounded-lg bg-black/5 dark:bg-white/5 text-[10px] font-bold text-gray-500 border border-white/5">{tickets.length}</span>
      </div>
      <div className="space-y-4">
        {tickets.map((ticket) => (
          <div
            key={ticket.id}
            onClick={() => setSelectedTicket(ticket)}
            className="glass-card p-5 rounded-[1.5rem] border border-white/5 hover:border-blue-500/30 dark:hover:border-orange-500/30 cursor-pointer transition-all group shadow-sm"
          >
            <div className="flex justify-between items-start mb-3">
              <PriorityBadge priority={ticket.priority} />
              {ticket.slaBreached && (
                <div className="bg-red-500 text-white text-[8px] font-black px-1.5 py-0.5 rounded animate-pulse shadow-lg shadow-red-900/40">
                  SLA BREACHED
                </div>
              )}
            </div>
            <h4 className="text-sm font-black dark:text-white leading-snug mb-2 group-hover:text-blue-600 dark:group-hover:text-orange-500 transition-colors">
              {ticket.subject}
            </h4>
            <div className="space-y-2 mt-4">
              <div className="flex items-center gap-2 text-[10px] font-bold text-gray-500 uppercase">
                <Building2 size={12} />
                <span className="truncate">{ticket.hotel}</span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-white/5">
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full bg-blue-500/10 flex items-center justify-center text-[8px] font-black text-blue-600 border border-blue-500/20">
                    {ticket.assignedTo !== 'Unassigned'
                      ? ticket.assignedTo
                          .split(' ')
                          .map((part) => part[0])
                          .join('')
                      : '?'}
                  </div>
                  <span className="text-[9px] font-bold text-gray-400">{ticket.assignedTo}</span>
                </div>
                <span className="text-[9px] font-bold text-gray-500">{ticket.lastUpdated}</span>
              </div>
            </div>
          </div>
        ))}
        {tickets.length === 0 && (
          <div className="border-2 border-dashed border-black/5 dark:border-white/5 rounded-[1.5rem] py-10 flex flex-center justify-center opacity-20 grayscale">
            <CheckCircle2 size={32} />
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="p-4 md:p-8 space-y-8 min-h-screen pb-24 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter uppercase leading-none">Support Helpdesk</h1>
          <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mt-2">Tenant Issue Tracking & SLA Management</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-black/5 dark:bg-white/5 rounded-2xl p-1 border border-white/5">
            <button
              onClick={() => setViewMode('table')}
              className={`p-2 rounded-xl transition-all ${
                viewMode === 'table' ? 'bg-white dark:bg-white/10 shadow-lg text-blue-600 dark:text-orange-500' : 'text-gray-400'
              }`}
            >
              <List size={20} />
            </button>
            <button
              onClick={() => setViewMode('kanban')}
              className={`p-2 rounded-xl transition-all ${
                viewMode === 'kanban' ? 'bg-white dark:bg-white/10 shadow-lg text-blue-600 dark:text-orange-500' : 'text-gray-400'
              }`}
            >
              <LayoutGrid size={20} />
            </button>
          </div>
          <button className="flex items-center gap-2 bg-blue-600 dark:bg-orange-500 text-white px-8 py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl hover:scale-[1.02] active:scale-95 transition-all">
            <Plus size={18} strokeWidth={3} />
            New Ticket
          </button>
        </div>
      </div>

      <GlassCard className="flex flex-col md:flex-row gap-4 items-center justify-between" noPadding>
        <div className="p-2 w-full flex-1 flex flex-col md:flex-row gap-2">
          <div className="relative group flex-1">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-orange-500 transition-colors" />
            <input
              type="text"
              value={search}
              onChange={(event) => {
                setPage(1);
                setSearch(event.target.value);
              }}
              className="block w-full pl-16 pr-6 py-4 border border-white/10 rounded-[1.5rem] bg-white/40 dark:bg-black/40 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-orange-500/10 sm:text-sm shadow-sm backdrop-blur-md font-bold"
              placeholder="Search by ID, Hotel or Subject..."
            />
          </div>
          <div className="flex p-1.5 rounded-2xl bg-black/5 dark:bg-white/5 border border-white/5 w-full lg:w-fit overflow-x-auto no-scrollbar">
            {[
              { label: 'All', value: 'all' },
              { label: 'Open', value: 'open' },
              { label: 'In Progress', value: 'in progress' },
              { label: 'Waiting on Client', value: 'waiting on client' },
              { label: 'Resolved', value: 'resolved' },
              { label: 'Closed', value: 'closed' }
            ].map((filter) => (
              <button
                key={filter.label}
                onClick={() => {
                  setPage(1);
                  setStatus(filter.value);
                }}
                className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
                  status === filter.value ? 'bg-white dark:bg-white/10 text-gray-900 dark:text-white shadow-lg' : 'text-gray-500 hover:text-gray-900 dark:hover:text-gray-300'
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>
      </GlassCard>

      {loading && (
        <GlassCard className="p-6">
          <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">Loading tickets...</p>
        </GlassCard>
      )}
      {error && (
        <GlassCard className="p-6 border border-red-500/30">
          <p className="text-sm font-bold text-red-500 uppercase tracking-widest">{error}</p>
        </GlassCard>
      )}

      {!loading && !error && viewMode === 'kanban' && (
        <div className="flex gap-6 overflow-x-auto pb-6 no-scrollbar min-h-[500px]">
          <KanbanColumn columnStatus="Open" tickets={filteredTickets.filter((ticket) => ticket.status === 'Open')} />
          <KanbanColumn columnStatus="In Progress" tickets={filteredTickets.filter((ticket) => ticket.status === 'In Progress')} />
          <KanbanColumn columnStatus="Waiting on Client" tickets={filteredTickets.filter((ticket) => ticket.status === 'Waiting on Client')} />
          <KanbanColumn columnStatus="Resolved" tickets={filteredTickets.filter((ticket) => ticket.status === 'Resolved')} />
        </div>
      )}

      {!loading && !error && viewMode === 'table' && (
        <div className="space-y-6">
          <GlassCard noPadding className="overflow-hidden border-white/10 shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-black/10 dark:bg-white/5 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 border-b border-white/5">
                    <th className="px-8 py-6">Ticket ID</th>
                    <th className="px-8 py-6">Priority</th>
                    <th className="px-8 py-6">Subject / Hotel</th>
                    <th className="px-8 py-6">Category</th>
                    <th className="px-8 py-6">Assignee</th>
                    <th className="px-8 py-6">Last Update</th>
                    <th className="px-8 py-6 text-right pr-10">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredTickets.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-8 py-12 text-center text-sm font-bold text-gray-500 uppercase tracking-widest">
                        No tickets found.
                      </td>
                    </tr>
                  )}
                  {filteredTickets.map((ticket) => (
                    <tr
                      key={ticket.id}
                      onClick={() => setSelectedTicket(ticket)}
                      className="hover:bg-white/5 transition-all group cursor-pointer border-l-4 border-transparent hover:border-blue-500"
                    >
                      <td className="px-8 py-6">
                        <span className="text-xs font-mono font-bold text-blue-600 dark:text-orange-500 group-hover:underline">{ticket.id}</span>
                      </td>
                      <td className="px-8 py-6">
                        <PriorityBadge priority={ticket.priority} />
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex flex-col">
                          <span className="text-sm font-black dark:text-white leading-none mb-1.5">{ticket.subject}</span>
                          <span className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-1">
                            <Building2 size={10} /> {ticket.hotel}
                          </span>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <span className="text-[9px] font-black uppercase text-gray-500 border border-white/10 px-2 py-1 rounded-md">{ticket.category}</span>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-blue-500/10 flex items-center justify-center text-[8px] font-black text-blue-600">
                            {ticket.assignedTo !== 'Unassigned'
                              ? ticket.assignedTo
                                  .split(' ')
                                  .map((part) => part[0])
                                  .join('')
                              : '?'}
                          </div>
                          <span className="text-xs font-bold dark:text-gray-300">{ticket.assignedTo}</span>
                        </div>
                      </td>
                      <td className="px-8 py-6 text-[10px] font-bold text-gray-500 uppercase">{ticket.lastUpdated}</td>
                      <td className="px-8 py-6 text-right pr-10">
                        <StatusBadge status={ticket.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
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
      )}

      {selectedTicket && <HelpdeskDetailModal isOpen={Boolean(selectedTicket)} ticket={selectedTicket} onClose={() => setSelectedTicket(null)} />}
    </div>
  );
};

export default Helpdesk;
