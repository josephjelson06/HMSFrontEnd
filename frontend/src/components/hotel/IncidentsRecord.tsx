'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Clock, Flag, LayoutGrid, List, Search, ShieldAlert, Wrench } from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';
import Pagination from '@/components/ui/Pagination';
import NewIncidentModal from './NewIncidentModal';
import IncidentDetailModal from './IncidentDetailModal';
import { hotelIncidentsApi } from '@/lib/api/hotel/incidents';
import { useDebouncedValue } from '@/lib/hooks/use-debounced-value';
import { mapIncidentToApi, mapPriorityToSeverity } from '@/lib/api/mappers/incidents';
import type { Incident as ApiIncident } from '@/lib/types/incidents';
import { toUiStatus } from '@/lib/adapters/formatters';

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
    createdAt: String(item.created_at ?? item.occurred_at ?? 'N/A'),
    updatedAt: String(item.updated_at ?? item.resolved_at ?? 'N/A'),
    slaBreached: Boolean(item['sla_breached']),
    description: String(item.description ?? 'No description provided')
  };
}

function uiStatusToApi(value: IncidentStatus): string {
  if (value === 'In Progress') return 'in_progress';
  return value.toLowerCase();
}

function PriorityBadge({ level }: { level: IncidentPriority }) {
  const styles: Record<IncidentPriority, string> = {
    Critical: 'bg-red-600 text-white shadow-lg shadow-red-900/20',
    High: 'bg-orange-500 text-white',
    Medium: 'bg-blue-500 text-white',
    Low: 'bg-gray-500 text-white'
  };

  return <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest ${styles[level]}`}>{level}</span>;
}

const IncidentsRecord: React.FC = () => {
  const [rows, setRows] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [reloadToken, setReloadToken] = useState(0);
  const [viewMode, setViewMode] = useState<'table' | 'kanban'>('kanban');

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

  const summary = useMemo(() => {
    const critical = rows.filter((row) => row.priority === 'Critical' && row.status !== 'Closed').length;
    const maintenance = rows.filter((row) => row.category === 'Maintenance').length;
    const breached = rows.filter((row) => row.slaBreached).length;
    return { critical, maintenance, breached };
  }, [rows]);

  const byStatus = useMemo(() => {
    const grouped: Record<IncidentStatus, Incident[]> = {
      Open: [],
      'In Progress': [],
      Resolved: [],
      Closed: []
    };

    for (const incident of rows) {
      grouped[incident.status].push(incident);
    }

    return grouped;
  }, [rows]);

  return (
    <div className="p-8 space-y-8 min-h-screen pb-24 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter uppercase">Incident Records</h1>
          <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mt-1">Operational Issue and Problem Tracker</p>
        </div>
        <div className="flex gap-3">
          <div className="flex bg-black/5 dark:bg-white/5 rounded-2xl p-1.5 border border-white/5">
            <button
              onClick={() => setViewMode('table')}
              className={`p-2 rounded-xl transition-all ${viewMode === 'table' ? 'bg-white dark:bg-white/10 shadow-lg text-blue-600 dark:text-orange-500' : 'text-gray-400 hover:text-white'}`}
            >
              <List size={20} />
            </button>
            <button
              onClick={() => setViewMode('kanban')}
              className={`p-2 rounded-xl transition-all ${viewMode === 'kanban' ? 'bg-white dark:bg-white/10 shadow-lg text-blue-600 dark:text-orange-500' : 'text-gray-400 hover:text-white'}`}
            >
              <LayoutGrid size={20} />
            </button>
          </div>
          <button
            onClick={() => setIsNewModalOpen(true)}
            className="flex items-center gap-2 bg-red-600 text-white px-8 py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest shadow-2xl hover:scale-[1.02] active:scale-95 transition-all"
          >
            <Flag size={18} strokeWidth={3} />
            Raise New Incident
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <SummaryCard label="Open Critical" value={String(summary.critical).padStart(2, '0')} sub="Immediate Attention" icon={ShieldAlert} color="text-red-500" />
        <SummaryCard label="Maintenance" value={String(summary.maintenance).padStart(2, '0')} sub="Live Repairs" icon={Wrench} color="text-orange-500" />
        <SummaryCard label="SLA Breached" value={String(summary.breached).padStart(2, '0')} sub="Watch List" icon={AlertCircle} color="text-amber-500" />
        <SummaryCard label="Visible Rows" value={String(rows.length).padStart(2, '0')} sub="Current Page" icon={Clock} color="text-emerald-500" />
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-center justify-between">
        <div className="flex p-1.5 rounded-2xl bg-black/5 dark:bg-white/5 border border-white/5 w-fit overflow-x-auto no-scrollbar">
          {['all', 'Open', 'In Progress', 'Resolved', 'Closed'].map((tab) => (
            <button
              key={tab}
              onClick={() => {
                setCurrentPage(1);
                setStatusFilter(tab === 'all' ? 'all' : (tab as IncidentStatus));
              }}
              className={`px-8 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
                (tab === 'all' && statusFilter === 'all') || statusFilter === tab
                  ? 'bg-white dark:bg-white/10 text-gray-900 dark:text-white shadow-lg'
                  : 'text-gray-500 hover:text-gray-900 dark:hover:text-gray-300'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex w-full lg:w-auto gap-3">
          <div className="relative group flex-1 min-w-[250px]">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-orange-500 transition-colors" />
            <input
              type="text"
              value={search}
              onChange={(event) => {
                setCurrentPage(1);
                setSearch(event.target.value);
              }}
              className="block w-full pl-16 pr-6 py-4 border border-white/10 rounded-[1.5rem] bg-white/40 dark:bg-black/40 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10 dark:focus:ring-orange-500/10 sm:text-sm shadow-sm"
              placeholder="Search subject, ID, room..."
            />
          </div>
          <select
            value={priorityFilter}
            onChange={(event) => {
              setCurrentPage(1);
              setPriorityFilter(event.target.value as typeof priorityFilter);
            }}
            className="px-4 py-3 rounded-2xl bg-black/5 dark:bg-white/5 text-[10px] font-black uppercase"
          >
            <option value="all">All Priority</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Critical">Critical</option>
          </select>
        </div>
      </div>

      {error && (
        <GlassCard className="border-red-500/30">
          <p className="text-sm text-red-500">{error}</p>
        </GlassCard>
      )}

      {loading ? (
        <GlassCard>
          <p className="text-sm text-gray-500">Loading incidents...</p>
        </GlassCard>
      ) : viewMode === 'kanban' ? (
        <div className="flex gap-6 overflow-x-auto pb-8 custom-scrollbar">
          {(['Open', 'In Progress', 'Resolved', 'Closed'] as IncidentStatus[]).map((status) => (
            <div key={status} className="flex flex-col gap-4 min-w-[300px] flex-1">
              <div className="flex items-center justify-between px-4">
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">{status}</h3>
                <span className="px-2 py-0.5 rounded-lg bg-black/5 dark:bg-white/5 text-[10px] font-black dark:text-gray-400 border border-white/5">{byStatus[status].length}</span>
              </div>
              <div className="space-y-4">
                {byStatus[status].map((incident) => (
                  <GlassCard
                    key={incident.id}
                    onClick={() => setSelectedIncident(incident)}
                    className={`p-5 group cursor-pointer hover:scale-[1.02] transition-all border-l-4 ${
                      incident.priority === 'Critical'
                        ? 'border-l-red-600'
                        : incident.priority === 'High'
                          ? 'border-l-orange-500'
                          : 'border-l-blue-500'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-3">
                      <PriorityBadge level={incident.priority} />
                      {incident.slaBreached ? (
                        <span className="flex items-center gap-1 text-[8px] font-black text-red-500 uppercase animate-pulse">
                          <AlertCircle size={10} />
                          SLA Breached
                        </span>
                      ) : null}
                    </div>
                    <h4 className="text-sm font-black dark:text-white leading-snug mb-3 group-hover:text-blue-600 dark:group-hover:text-orange-500 transition-colors">
                      {incident.subject}
                    </h4>
                    <div className="flex items-center justify-between pt-4 border-t border-white/5">
                      <span className="text-[10px] font-black dark:text-gray-300">#{incident.room}</span>
                      <span className="text-[9px] font-bold text-gray-500 uppercase">{toUiStatus(incident.category)}</span>
                    </div>
                  </GlassCard>
                ))}
                {byStatus[status].length === 0 ? (
                  <GlassCard>
                    <p className="text-xs text-gray-500">No incidents in this state.</p>
                  </GlassCard>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <GlassCard noPadding className="overflow-hidden border-white/10 shadow-2xl">
          {rows.length === 0 ? (
            <p className="p-6 text-sm text-gray-500">No incidents found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-black/10 dark:bg-white/5 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 border-b border-white/5">
                    <th className="px-8 py-6">Incident ID</th>
                    <th className="px-8 py-6">Priority</th>
                    <th className="px-8 py-6">Subject / Room</th>
                    <th className="px-8 py-6">Category</th>
                    <th className="px-8 py-6">Reported By</th>
                    <th className="px-8 py-6">Owner</th>
                    <th className="px-8 py-6 text-right pr-10">State</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {rows.map((incident) => (
                    <tr
                      key={incident.id}
                      onClick={() => setSelectedIncident(incident)}
                      className="hover:bg-white/5 transition-all group cursor-pointer border-l-4 border-transparent hover:border-red-600"
                    >
                      <td className="px-8 py-6">
                        <span className="text-xs font-mono font-bold text-red-600 group-hover:underline">{incident.id}</span>
                      </td>
                      <td className="px-8 py-6">
                        <PriorityBadge level={incident.priority} />
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex flex-col">
                          <span className="text-sm font-black dark:text-white mb-1 group-hover:text-orange-500 transition-colors">{incident.subject}</span>
                          <span className="text-[10px] font-bold text-gray-500 uppercase">Room #{incident.room}</span>
                        </div>
                      </td>
                      <td className="px-8 py-6"><span className="text-[10px] font-black uppercase text-gray-400 bg-black/5 dark:bg-white/5 px-2 py-1 rounded">{toUiStatus(incident.category)}</span></td>
                      <td className="px-8 py-6 text-xs font-bold dark:text-gray-300">{incident.reportedBy}</td>
                      <td className="px-8 py-6 text-xs font-bold dark:text-gray-300">{incident.assignedTo}</td>
                      <td className="px-8 py-6 text-right pr-10 text-[10px] font-bold text-gray-500 uppercase">{toUiStatus(incident.status)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </GlassCard>
      )}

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

const SummaryCard = ({
  label,
  value,
  sub,
  icon: Icon,
  color
}: {
  label: string;
  value: string;
  sub: string;
  icon: React.ComponentType<{ size?: number }>;
  color: string;
}) => (
  <GlassCard className="flex flex-col justify-between h-36 border-white/5 bg-black/5 dark:bg-white/[0.01]">
    <div className="flex justify-between items-start">
      <div>
        <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">{label}</p>
        <h3 className="text-3xl font-black dark:text-white tracking-tighter">{value}</h3>
      </div>
      <div className={`p-2.5 rounded-xl bg-black/5 dark:bg-white/5 ${color}`}><Icon size={20} /></div>
    </div>
    <p className="text-[10px] font-bold text-gray-500 uppercase">{sub}</p>
  </GlassCard>
);

export default IncidentsRecord;
