'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Clock, Filter, HelpCircle, LifeBuoy, MessageSquare, Monitor, Plus, Search } from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';
import Pagination from '@/components/ui/Pagination';
import NewTicketModal from './NewTicketModal';
import HotelTicketDetailModal from './HotelTicketDetailModal';
import { hotelHelpdeskApi } from '@/lib/api/hotel/helpdesk';
import { useDebouncedValue } from '@/lib/hooks/use-debounced-value';
import type { HelpdeskTicket } from '@/lib/types/helpdesk';
import { toUiDate, toUiStatus } from '@/lib/adapters/formatters';

export type TicketCategory = 'Hardware' | 'Software' | 'Billing' | 'General';
export type TicketPriority = 'Low' | 'Medium' | 'High' | 'Critical';
export type TicketStatus = 'Open' | 'In Progress' | 'Waiting on Client' | 'Resolved' | 'Closed';

export interface Ticket {
  id: string;
  subject: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  createdAt: string;
  updatedAt: string;
  description: string;
}

function normalizeCategory(value: unknown): TicketCategory {
  const text = String(value ?? '').toLowerCase();
  if (text.includes('hard')) return 'Hardware';
  if (text.includes('soft')) return 'Software';
  if (text.includes('bill')) return 'Billing';
  return 'General';
}

function normalizePriority(value: unknown): TicketPriority {
  const text = String(value ?? '').toLowerCase();
  if (text === 'critical') return 'Critical';
  if (text === 'high') return 'High';
  if (text === 'low') return 'Low';
  return 'Medium';
}

function normalizeStatus(value: unknown): TicketStatus {
  const text = String(value ?? '').toLowerCase().replace(/_/g, ' ');
  if (text === 'closed') return 'Closed';
  if (text === 'resolved') return 'Resolved';
  if (text === 'waiting on client' || text === 'waiting') return 'Waiting on Client';
  if (text === 'in progress') return 'In Progress';
  return 'Open';
}

function mapTicket(item: HelpdeskTicket & Record<string, unknown>): Ticket {
  return {
    id: item.id,
    subject: item.subject,
    category: normalizeCategory(item['category']),
    priority: normalizePriority(item.priority),
    status: normalizeStatus(item.status),
    createdAt: toUiDate(item.created_at),
    updatedAt: toUiDate(item.updated_at),
    description: String(item.description ?? 'No description provided')
  };
}

function PriorityBadge({ level }: { level: TicketPriority }) {
  const styles: Record<TicketPriority, string> = {
    Critical: 'bg-red-600 text-white shadow-lg shadow-red-900/20',
    High: 'bg-orange-500 text-white',
    Medium: 'bg-blue-500 text-white',
    Low: 'bg-gray-500 text-white'
  };

  return <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest ${styles[level]}`}>{level}</span>;
}

function StatusBadge({ status }: { status: TicketStatus }) {
  const styles: Record<TicketStatus, string> = {
    Open: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
    'In Progress': 'bg-purple-500/10 text-purple-500 border-purple-500/20',
    'Waiting on Client': 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    Resolved: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    Closed: 'bg-gray-500/10 text-gray-500 border-gray-500/20'
  };

  return <span className={`px-2 py-0.5 rounded border text-[8px] font-black uppercase tracking-widest ${styles[status]}`}>{status}</span>;
}

const HotelHelp: React.FC = () => {
  const [rows, setRows] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [reloadToken, setReloadToken] = useState(0);

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 300);
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'in_progress' | 'resolved' | 'closed'>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | 'low' | 'medium' | 'high' | 'critical'>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalItems, setTotalItems] = useState(0);

  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);

  const handleUpdateTicket = async (ticket: Ticket, payload: { status?: string; description?: string }) => {
    await hotelHelpdeskApi.update(ticket.id, payload);
    setReloadToken((value) => value + 1);
  };

  const handleCreateTicket = async (payload: {
    subject: string;
    description: string;
    priority: 'low' | 'medium' | 'high' | 'critical';
  }) => {
    setCreating(true);
    setError(null);
    try {
      await hotelHelpdeskApi.create({
        subject: payload.subject,
        description: payload.description,
        priority: payload.priority,
        status: 'open'
      });
      setIsNewModalOpen(false);
      setCurrentPage(1);
      setReloadToken((value) => value + 1);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create ticket');
      throw err;
    } finally {
      setCreating(false);
    }
  };

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await hotelHelpdeskApi.list({
          page: currentPage,
          limit: itemsPerPage,
          search: debouncedSearch || undefined,
          status: statusFilter === 'all' ? undefined : statusFilter,
          priority: priorityFilter === 'all' ? undefined : priorityFilter
        });

        if (!mounted) return;
        setRows((response.items ?? []).map((item) => mapTicket(item as HelpdeskTicket & Record<string, unknown>)));
        setTotalItems(response.pagination?.total ?? 0);
      } catch (err: unknown) {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : 'Failed to load helpdesk tickets');
      } finally {
        if (mounted) setLoading(false);
      }
    };

    void load();
    return () => {
      mounted = false;
    };
  }, [currentPage, itemsPerPage, debouncedSearch, statusFilter, priorityFilter, reloadToken]);

  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));

  const summary = useMemo(() => {
    const openCount = rows.filter((row) => row.status === 'Open' || row.status === 'In Progress').length;
    const resolvedCount = rows.filter((row) => row.status === 'Resolved' || row.status === 'Closed').length;
    const criticalCount = rows.filter((row) => row.priority === 'Critical').length;

    return {
      openCount,
      resolvedCount,
      criticalCount
    };
  }, [rows]);

  return (
    <div className="p-8 space-y-8 min-h-screen pb-24 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-end gap-6">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter uppercase">Support Helpdesk</h1>
          <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mt-1">Direct Lifeline to Platform Team</p>
        </div>
        <button
          onClick={() => setIsNewModalOpen(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-10 py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest shadow-2xl hover:scale-[1.02] active:scale-95 transition-all"
        >
          <Plus size={18} strokeWidth={3} />
          Raise New Ticket
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <SummaryItem label="Active Tickets" value={String(summary.openCount).padStart(2, '0')} icon={LifeBuoy} color="text-blue-500" />
        <SummaryItem label="Critical" value={String(summary.criticalCount).padStart(2, '0')} icon={AlertTriangle} color="text-red-500" />
        <SummaryItem label="Resolved" value={String(summary.resolvedCount).padStart(2, '0')} icon={Clock} color="text-emerald-500" />
        <SummaryItem label="Visible Rows" value={String(rows.length).padStart(2, '0')} icon={MessageSquare} color="text-purple-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          <GlassCard noPadding className="overflow-hidden border-white/10 shadow-2xl">
            <div className="p-6 border-b border-white/5 flex flex-col md:flex-row md:items-center md:justify-between gap-3 bg-black/5 dark:bg-white/[0.02]">
              <div className="relative w-full md:w-72 group">
                <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                <input
                  type="text"
                  placeholder="Search ticket # or subject..."
                  value={search}
                  onChange={(event) => {
                    setCurrentPage(1);
                    setSearch(event.target.value);
                  }}
                  className="w-full bg-black/5 dark:bg-white/5 border border-white/10 rounded-xl py-2 pl-10 pr-4 text-xs font-bold dark:text-white focus:outline-none"
                />
              </div>

              <div className="flex gap-2">
                <select
                  value={statusFilter}
                  onChange={(event) => {
                    setCurrentPage(1);
                    setStatusFilter(event.target.value as typeof statusFilter);
                  }}
                  className="px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-[10px] font-black uppercase"
                >
                  <option value="all">All Status</option>
                  <option value="open">Open</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>

                <select
                  value={priorityFilter}
                  onChange={(event) => {
                    setCurrentPage(1);
                    setPriorityFilter(event.target.value as typeof priorityFilter);
                  }}
                  className="px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-[10px] font-black uppercase"
                >
                  <option value="all">All Priority</option>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>

                <button className="flex items-center gap-2 px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-[10px] font-black uppercase tracking-widest text-gray-500 hover:text-white transition-all">
                  <Filter size={14} />
                  Filters
                </button>
              </div>
            </div>

            {loading && <p className="p-6 text-sm text-gray-500">Loading tickets...</p>}
            {error && <p className="p-6 text-sm text-red-500">{error}</p>}
            {!loading && !error && rows.length === 0 && <p className="p-6 text-sm text-gray-500">No tickets found.</p>}

            {!loading && !error && rows.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-black/10 dark:bg-white/5 text-[9px] font-black uppercase tracking-[0.2em] text-gray-500">
                    <tr>
                      <th className="px-8 py-5">Ticket ID</th>
                      <th className="px-8 py-5">Issue Subject</th>
                      <th className="px-8 py-5">Category</th>
                      <th className="px-8 py-5">Priority</th>
                      <th className="px-8 py-5">Status</th>
                      <th className="px-8 py-5 text-right pr-10">Last Update</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {rows.map((ticket) => (
                      <tr
                        key={ticket.id}
                        onClick={() => setSelectedTicket(ticket)}
                        className="hover:bg-white/5 transition-all group cursor-pointer border-l-4 border-transparent hover:border-blue-600"
                      >
                        <td className="px-8 py-6">
                          <span className="text-xs font-mono font-bold text-blue-600 dark:text-orange-500 group-hover:underline">{ticket.id}</span>
                        </td>
                        <td className="px-8 py-6">
                          <span className="text-sm font-black dark:text-white group-hover:text-blue-500 transition-colors">{ticket.subject}</span>
                        </td>
                        <td className="px-8 py-6"><span className="text-[10px] font-black uppercase text-gray-400">{ticket.category}</span></td>
                        <td className="px-8 py-6"><PriorityBadge level={ticket.priority} /></td>
                        <td className="px-8 py-6"><StatusBadge status={ticket.status} /></td>
                        <td className="px-8 py-6 text-right pr-10 text-[10px] font-bold text-gray-500 uppercase">{ticket.updatedAt}</td>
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

        <div className="lg:col-span-4 space-y-6">
          <GlassCard className="border-white/5">
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-gray-500 mb-6">Staff Training and Docs</h3>
            <div className="space-y-3">
              {[
                { label: 'Kiosk Troubleshooting', icon: Monitor },
                { label: 'Billing and GST Logic', icon: MessageSquare },
                { label: 'KYC Compliance Guide', icon: HelpCircle },
                { label: 'Platform Release Notes', icon: LifeBuoy }
              ].map((resource) => (
                <button key={resource.label} className="w-full flex items-center justify-between p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-white/5 hover:bg-white/10 transition-all group">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-white/5 text-gray-500 group-hover:text-orange-500 transition-colors">
                      <resource.icon size={16} />
                    </div>
                    <span className="text-xs font-black uppercase dark:text-gray-300">{resource.label}</span>
                  </div>
                </button>
              ))}
            </div>
          </GlassCard>

          <div className="p-10 rounded-[2.5rem] bg-blue-600 text-white shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />
            <h4 className="text-xl font-black tracking-tighter mb-2 uppercase italic">Need Urgent Help?</h4>
            <p className="text-sm font-medium opacity-80 mb-8 leading-relaxed">Hardware engineers are available 24/7 for critical kiosk failures.</p>
            <div className="p-5 rounded-3xl bg-black/20 text-center space-y-1">
              <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Emergency Line</p>
              <p className="text-2xl font-black tracking-widest">+91 1800-ATC-HMS</p>
            </div>
          </div>
        </div>
      </div>

      <NewTicketModal
        isOpen={isNewModalOpen}
        onClose={() => setIsNewModalOpen(false)}
        onSubmit={handleCreateTicket}
        submitting={creating}
      />
      <HotelTicketDetailModal
        isOpen={Boolean(selectedTicket)}
        ticket={selectedTicket}
        onClose={() => setSelectedTicket(null)}
        onResolve={async (ticket) => {
          await handleUpdateTicket(ticket, { status: 'resolved' });
          setSelectedTicket(null);
        }}
        onCloseTicket={async (ticket) => {
          await handleUpdateTicket(ticket, { status: 'closed' });
          setSelectedTicket(null);
        }}
        onReply={(ticket, message) =>
          handleUpdateTicket(ticket, {
            description: `${ticket.description}\n\n[Reply] ${message}`
          })
        }
      />
    </div>
  );
};

const SummaryItem = ({
  label,
  value,
  icon: Icon,
  color
}: {
  label: string;
  value: string;
  icon: React.ComponentType<{ size?: number }>;
  color: string;
}) => (
  <GlassCard className="flex flex-col justify-between h-32 border-white/5 bg-black/5 dark:bg-white/[0.01]">
    <div className="flex justify-between items-start">
      <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">{label}</p>
      <div className={`p-2.5 rounded-xl bg-black/5 dark:bg-white/5 ${color}`}><Icon size={18} /></div>
    </div>
    <h3 className="text-3xl font-black dark:text-white tracking-tighter">{value}</h3>
  </GlassCard>
);

export default HotelHelp;
