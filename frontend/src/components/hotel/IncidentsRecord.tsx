'use client';

import React, { useEffect, useState } from 'react';
import GlassCard from '@/components/ui/GlassCard';
import Pagination from '@/components/ui/Pagination';
import NewIncidentModal from './NewIncidentModal';
import IncidentDetailModal from './IncidentDetailModal';
import { hotelIncidentsApi } from '@/lib/api/hotel/incidents';
import { useDebouncedValue } from '@/lib/hooks/use-debounced-value';
import { mapIncidentToApi, mapPriorityToSeverity } from '@/lib/api/mappers/incidents';
import type { Incident as ApiIncident } from '@/lib/types/incidents';
import { toUiDate, toUiStatus } from '@/lib/adapters/formatters';

export type IncidentCategory = 'Maintenance' | 'Housekeeping' | 'Guest Complaint' | 'Security' | 'IT' | 'Other';
export type IncidentPriority = 'Low' | 'Medium' | 'High' | 'Critical';
export type IncidentStatus = 'Open' | 'In Progress' | 'Resolved' | 'Closed';

export interface Incident {
  id: string;
  category: IncidentCategory;
  subject: string;
  room: string;
  bookingRef?: string;
  guestName?: string;
  priority: IncidentPriority;
  status: IncidentStatus;
  reportedBy: string;
  assignedTo: string;
  createdAt: string;
  updatedAt: string;
  slaBreached: boolean;
  description: string;
}

function normalizeCategory(value: unknown): IncidentCategory {
  const text = String(value ?? '').toLowerCase();
  if (text.includes('maint')) return 'Maintenance';
  if (text.includes('house')) return 'Housekeeping';
  if (text.includes('guest')) return 'Guest Complaint';
  if (text.includes('security')) return 'Security';
  if (text.includes('it')) return 'IT';
  return 'Other';
}

function normalizePriority(value: unknown): IncidentPriority {
  const text = String(value ?? '').toLowerCase();
  if (text === 'critical') return 'Critical';
  if (text === 'high') return 'High';
  if (text === 'low') return 'Low';
  return 'Medium';
}

function normalizeStatus(value: unknown): IncidentStatus {
  const text = String(value ?? '').toLowerCase().replace(/_/g, ' ');
  if (text === 'resolved') return 'Resolved';
  if (text === 'closed') return 'Closed';
  if (text === 'in progress') return 'In Progress';
  return 'Open';
}

function mapIncident(item: ApiIncident & Record<string, unknown>): Incident {
  return {
    id: item.id,
    category: normalizeCategory(item.category),
    subject: item.title,
    room: String(item['room'] ?? item['room_number'] ?? 'N/A'),
    bookingRef: item['booking_ref'] ? String(item['booking_ref']) : undefined,
    guestName: item['guest_name'] ? String(item['guest_name']) : undefined,
    priority: normalizePriority(item.severity),
    status: normalizeStatus(item.status),
    reportedBy: String(item.reported_by ?? 'N/A'),
    assignedTo: String(item['assigned_to'] ?? 'Unassigned'),
    createdAt: toUiDate(item.created_at ?? item.occurred_at),
    updatedAt: toUiDate(item.updated_at ?? item.resolved_at),
    slaBreached: Boolean(item['sla_breached']),
    description: String(item.description ?? 'No description provided')
  };
}

function uiStatusToApi(value: IncidentStatus): string {
  if (value === 'In Progress') return 'in_progress';
  return value.toLowerCase();
}

const IncidentsRecord: React.FC = () => {
  const [rows, setRows] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [reloadToken, setReloadToken] = useState(0);

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 300);
  const [statusFilter, setStatusFilter] = useState<'all' | IncidentStatus>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | IncidentPriority>('all');

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalItems, setTotalItems] = useState(0);

  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);

  const handleUpdateIncident = async (incident: Incident, payload: Record<string, unknown>) => {
    await hotelIncidentsApi.update(incident.id, payload as never);
    setReloadToken((value) => value + 1);
  };

  const handleCreateIncident = async (payload: {
    category: string;
    priority: 'low' | 'medium' | 'high' | 'critical';
    room: string;
    assignedTo: string;
    subject: string;
    description: string;
  }) => {
    setCreating(true);
    setError(null);
    try {
      await hotelIncidentsApi.create(mapIncidentToApi({
        title: payload.subject,
        description: payload.room
          ? `${payload.description}\n\nRoom/Area: ${payload.room}\nAssigned To: ${payload.assignedTo}`
          : `${payload.description}\n\nAssigned To: ${payload.assignedTo}`,
        status: 'open',
        priority: payload.priority,
        category: payload.category,
        reported_by: payload.assignedTo
      }));
      setIsNewModalOpen(false);
      setCurrentPage(1);
      setReloadToken((value) => value + 1);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create incident');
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
        const response = await hotelIncidentsApi.list({
          page: currentPage,
          limit: itemsPerPage,
          search: debouncedSearch || undefined,
          status: statusFilter === 'all' ? undefined : uiStatusToApi(statusFilter),
          severity: priorityFilter === 'all' ? undefined : mapPriorityToSeverity(priorityFilter)
        });

        if (!mounted) return;
        setRows((response.items ?? []).map((item) => mapIncident(item as ApiIncident & Record<string, unknown>)));
        setTotalItems(response.pagination?.total ?? 0);
      } catch (err: unknown) {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : 'Failed to load incidents');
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
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter">Incident Records</h1>
          <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mt-1">API-backed incidents from `/hotel/incidents`</p>
        </div>

        <button
          onClick={() => setIsNewModalOpen(true)}
          className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-black uppercase tracking-widest"
        >
          Raise Incident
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
            placeholder="Search by incident id, room, or title..."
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
            <option value="Open">Open</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
            <option value="Closed">Closed</option>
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
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Critical">Critical</option>
          </select>
        </div>
      </GlassCard>

      <GlassCard noPadding className="overflow-hidden border-white/10">
        {loading && <p className="p-6 text-sm text-gray-500">Loading incidents...</p>}
        {error && <p className="p-6 text-sm text-red-500">{error}</p>}
        {!loading && !error && rows.length === 0 && <p className="p-6 text-sm text-gray-500">No incidents found.</p>}

        {!loading && !error && rows.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-black/10 dark:bg-white/5 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">
                  <th className="px-6 py-4">Incident</th>
                  <th className="px-6 py-4">Subject</th>
                  <th className="px-6 py-4">Room</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Priority</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {rows.map((incident) => (
                  <tr key={incident.id} className="cursor-pointer hover:bg-white/5" onClick={() => setSelectedIncident(incident)}>
                    <td className="px-6 py-4 text-sm font-mono text-red-600">{incident.id}</td>
                    <td className="px-6 py-4 text-sm font-semibold dark:text-white">{incident.subject}</td>
                    <td className="px-6 py-4 text-sm">#{incident.room}</td>
                    <td className="px-6 py-4 text-xs uppercase">{incident.category}</td>
                    <td className="px-6 py-4 text-xs uppercase">{incident.priority}</td>
                    <td className="px-6 py-4 text-xs uppercase">{toUiStatus(incident.status)}</td>
                    <td className="px-6 py-4 text-right text-xs text-gray-500">{incident.updatedAt}</td>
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

      <NewIncidentModal
        isOpen={isNewModalOpen}
        onClose={() => setIsNewModalOpen(false)}
        onSubmit={handleCreateIncident}
        submitting={creating}
      />
      <IncidentDetailModal
        isOpen={Boolean(selectedIncident)}
        incident={selectedIncident}
        onClose={() => setSelectedIncident(null)}
        onResolve={async (incident) => {
          await handleUpdateIncident(incident, { status: 'resolved' });
          setSelectedIncident(null);
        }}
        onCloseIncident={async (incident) => {
          await handleUpdateIncident(incident, { status: 'closed' });
          setSelectedIncident(null);
        }}
        onReply={(incident, message) =>
          handleUpdateIncident(incident, {
            description: `${incident.description}\n\n[Update] ${message}`
          })
        }
      />
    </div>
  );
};

export default IncidentsRecord;
