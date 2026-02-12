'use client';

import React, { useEffect, useState } from 'react';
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

  return (
    <div className="p-8 space-y-6 min-h-screen pb-20">
      <div className="flex flex-col md:flex-row justify-between md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter">Support Helpdesk</h1>
          <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mt-1">API-backed tickets from `/hotel/helpdesk`</p>
        </div>

        <button
          onClick={() => setIsNewModalOpen(true)}
          className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-black uppercase tracking-widest"
        >
          Raise Ticket
        </button>
      </div>

      <GlassCard className="flex flex-col lg:flex-row gap-3 lg:items-center" noPadding>
        <div className="px-4 py-3 flex-1">
          <input
            type="text"
            value={search}
            onChange={(event) => {
              setCurrentPage(1);
              setSearch(event.target.value);
            }}
            placeholder="Search ticket id or subject..."
            className="w-full px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-sm"
          />
        </div>

        <div className="px-4 pb-3 lg:pb-0 flex gap-2">
          <select
            value={statusFilter}
            onChange={(event) => {
              setCurrentPage(1);
              setStatusFilter(event.target.value as typeof statusFilter);
            }}
            className="px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-xs uppercase font-bold"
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
        {!loading && !error && rows.length === 0 && <p className="p-6 text-sm text-gray-500">No tickets found.</p>}

        {!loading && !error && rows.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-black/10 dark:bg-white/5 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">
                  <th className="px-6 py-4">Ticket</th>
                  <th className="px-6 py-4">Subject</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Priority</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {rows.map((ticket) => (
                  <tr key={ticket.id} className="cursor-pointer hover:bg-white/5" onClick={() => setSelectedTicket(ticket)}>
                    <td className="px-6 py-4 text-sm font-mono text-blue-600">{ticket.id}</td>
                    <td className="px-6 py-4 text-sm font-semibold dark:text-white">{ticket.subject}</td>
                    <td className="px-6 py-4 text-xs uppercase">{ticket.category}</td>
                    <td className="px-6 py-4 text-xs uppercase">{ticket.priority}</td>
                    <td className="px-6 py-4 text-xs uppercase">{toUiStatus(ticket.status)}</td>
                    <td className="px-6 py-4 text-right text-xs text-gray-500">{ticket.updatedAt}</td>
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

export default HotelHelp;
