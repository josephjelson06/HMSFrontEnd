'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Calendar as CalendarIcon,
  Check,
  ChevronRight,
  LayoutGrid,
  List,
  Plus,
  PlusCircle,
  Search,
  ShieldCheck,
  Smartphone
} from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';
import Pagination from '@/components/ui/Pagination';
import RoomDetailPanel from './RoomDetailPanel';
import { hotelRoomsApi } from '@/lib/api/hotel/rooms';
import { useDebouncedValue } from '@/lib/hooks/use-debounced-value';
import type { Room as ApiRoom } from '@/lib/types/rooms';
import { toUiDate, toUiStatus } from '@/lib/adapters/formatters';

export type RoomStatus =
  | 'CLEAN_VACANT'
  | 'DIRTY_VACANT'
  | 'CLEAN_OCCUPIED'
  | 'DIRTY_OCCUPIED'
  | 'MAINTENANCE';

export type ViewMode = 'GRID' | 'LIST' | 'TIMELINE';

export interface Room {
  apiId: string;
  id: string;
  building: string;
  floor: number;
  category: string;
  status: RoomStatus;
  guestName?: string;
  lastUpdate: string;
  isDND?: boolean;
  hasIncident?: boolean;
  maintenanceNote?: string;
  maintenanceETA?: string;
  type: 'Hostel Room' | 'Apartment' | 'Hostel';
  housekeeper?: string;
}

function normalizeRoomStatus(value: unknown): RoomStatus {
  const status = String(value ?? '').toUpperCase();
  if (status === 'DIRTY_VACANT') return 'DIRTY_VACANT';
  if (status === 'CLEAN_OCCUPIED') return 'CLEAN_OCCUPIED';
  if (status === 'DIRTY_OCCUPIED') return 'DIRTY_OCCUPIED';
  if (status === 'MAINTENANCE') return 'MAINTENANCE';
  return 'CLEAN_VACANT';
}

function mapRoom(item: ApiRoom & Record<string, unknown>): Room {
  const floorValue = Number(item.floor ?? 0);
  return {
    apiId: item.id,
    id: item.number || item.id,
    building: String(item.building ?? 'Main Building'),
    floor: Number.isFinite(floorValue) ? floorValue : 0,
    category: item.room_type,
    status: normalizeRoomStatus(item.status),
    guestName: item['guest_name'] ? String(item['guest_name']) : undefined,
    lastUpdate: toUiDate(item.updated_at ?? item.created_at),
    isDND: Boolean(item['is_dnd']),
    hasIncident: Boolean(item['has_incident']),
    maintenanceNote: item['maintenance_note'] ? String(item['maintenance_note']) : undefined,
    maintenanceETA: item['maintenance_eta'] ? String(item['maintenance_eta']) : undefined,
    type: 'Hostel Room',
    housekeeper: item['housekeeper'] ? String(item['housekeeper']) : undefined
  };
}

const RoomManagement: React.FC = () => {
  const [rows, setRows] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 300);
  const [statusFilter, setStatusFilter] = useState<'all' | RoomStatus>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalItems, setTotalItems] = useState(0);
  const [viewMode, setViewMode] = useState<ViewMode>('GRID');
  const [activeBuilding, setActiveBuilding] = useState('All Buildings');
  const [activeFloor, setActiveFloor] = useState<number | 'All'>('All');

  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await hotelRoomsApi.list({
          page: currentPage,
          limit: itemsPerPage,
          search: debouncedSearch || undefined,
          status: statusFilter === 'all' ? undefined : statusFilter
        });

        if (!mounted) return;
        setRows((response.items ?? []).map((item) => mapRoom(item as ApiRoom & Record<string, unknown>)));
        setTotalItems(response.pagination?.total ?? 0);
      } catch (err: unknown) {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : 'Failed to load rooms');
      } finally {
        if (mounted) setLoading(false);
      }
    };

    void load();
    return () => {
      mounted = false;
    };
  }, [currentPage, itemsPerPage, debouncedSearch, statusFilter, reloadToken]);

  const handleUpdateRoom = async (room: Room, payload: Record<string, unknown>) => {
    await hotelRoomsApi.update(room.apiId, payload as never);
    setReloadToken((value) => value + 1);
  };

  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
  const buildings = useMemo(() => {
    const values = Array.from(new Set(rows.map((room) => room.building)));
    return ['All Buildings', ...values];
  }, [rows]);

  useEffect(() => {
    if (activeBuilding === 'All Buildings' && buildings.length > 1) {
      setActiveBuilding(buildings[1]);
    }
  }, [activeBuilding, buildings]);

  const filteredRooms = useMemo(() => {
    return rows.filter((room) => {
      const matchesBuilding = activeBuilding === 'All Buildings' || room.building === activeBuilding;
      const matchesFloor = activeFloor === 'All' || room.floor === activeFloor;
      const matchesSearch =
        room.id.toLowerCase().includes(search.toLowerCase()) || room.category.toLowerCase().includes(search.toLowerCase());
      return matchesBuilding && matchesFloor && matchesSearch;
    });
  }, [activeBuilding, activeFloor, rows, search]);

  return (
    <div className="p-4 md:p-8 space-y-8 min-h-screen pb-32 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex-1 w-full flex items-center justify-between md:justify-start gap-8">
          <h1 className="text-2xl md:text-3xl font-black text-gray-900 dark:text-white tracking-tighter uppercase leading-none">
            Room Management
          </h1>
          <div className="hidden lg:flex items-center gap-4">
            <div className="flex p-1.5 rounded-2xl bg-black/5 dark:bg-white/5 border border-white/10">
              <button
                onClick={() => setViewMode('GRID')}
                className={`p-2.5 rounded-xl transition-all ${
                  viewMode === 'GRID' ? 'bg-white dark:bg-white/10 text-blue-600 dark:text-orange-500 shadow-md' : 'text-gray-400'
                }`}
              >
                <LayoutGrid size={20} />
              </button>
              <button
                onClick={() => setViewMode('LIST')}
                className={`p-2.5 rounded-xl transition-all ${
                  viewMode === 'LIST' ? 'bg-white dark:bg-white/10 text-blue-600 dark:text-orange-500 shadow-md' : 'text-gray-400'
                }`}
              >
                <List size={20} />
              </button>
              <button
                onClick={() => setViewMode('TIMELINE')}
                className={`p-2.5 rounded-xl transition-all ${
                  viewMode === 'TIMELINE' ? 'bg-white dark:bg-white/10 text-blue-600 dark:text-orange-500 shadow-md' : 'text-gray-400'
                }`}
              >
                <Calendar size={20} />
              </button>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <button className="flex-1 md:flex-none flex items-center justify-center gap-3 bg-accent-coral text-white px-10 py-3.5 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] shadow-lg">
            Create Task
          </button>
        </div>
      </div>

      <div className="flex flex-col xl:flex-row gap-6 items-center">
        <div className="flex p-1.5 rounded-2xl bg-black/5 dark:bg-white/5 border border-white/5 w-full xl:w-auto overflow-x-auto no-scrollbar">
          {buildings.map((building) => (
            <button
              key={building}
              onClick={() => setActiveBuilding(building)}
              className={`px-10 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
                activeBuilding === building
                  ? 'bg-gray-900 text-white dark:bg-white dark:text-black shadow-lg'
                  : 'text-gray-500 hover:text-gray-900 dark:hover:text-gray-300'
              }`}
            >
              {building}
            </button>
          ))}
        </div>

        <div className="relative flex-1 w-full group">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-blue-500 dark:group-focus-within:text-orange-500 transition-colors" />
          <input
            type="text"
            value={search}
            onChange={(event) => {
              setCurrentPage(1);
              setSearch(event.target.value);
            }}
            className="block w-full pl-16 pr-6 py-4 border border-white/10 rounded-[1.5rem] bg-white/40 dark:bg-black/40 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10 dark:focus:ring-orange-500/10 sm:text-sm shadow-sm backdrop-blur-md font-bold"
            placeholder="Search Room Identity..."
          />
        </div>

        <div className="px-4 py-2 flex items-center gap-2 overflow-x-auto">
          {[
            { label: 'All Status', value: 'all' },
            { label: 'Clean Vacant', value: 'CLEAN_VACANT' },
            { label: 'Dirty Vacant', value: 'DIRTY_VACANT' },
            { label: 'Clean Occupied', value: 'CLEAN_OCCUPIED' },
            { label: 'Dirty Occupied', value: 'DIRTY_OCCUPIED' },
            { label: 'Maintenance', value: 'MAINTENANCE' }
          ].map((option) => (
            <button
              key={option.value}
              onClick={() => {
                setCurrentPage(1);
                setStatusFilter(option.value as typeof statusFilter);
              }}
              className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest whitespace-nowrap ${
                statusFilter === option.value ? 'bg-white dark:bg-white/10 text-blue-600 dark:text-orange-500' : 'bg-black/5 dark:bg-white/5 text-gray-500'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <GlassCard className="p-6">
          <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">Loading rooms...</p>
        </GlassCard>
      )}
      {error && (
        <GlassCard className="p-6 border border-red-500/30">
          <p className="text-sm font-bold text-red-500 uppercase tracking-widest">{error}</p>
        </GlassCard>
      )}

      {!loading && !error && viewMode === 'GRID' && (
        <div className="space-y-6 animate-in fade-in duration-500">
          <GlassCard className="border border-white/5 bg-black/5 dark:bg-white/[0.01]" noPadding>
            <div className="px-6 py-4 flex items-center justify-between border-b border-white/5">
              <div className="flex gap-10 overflow-x-auto no-scrollbar">
                {['All', 1, 2, 3, 4, 5, 6].map((floor) => (
                  <button
                    key={floor}
                    onClick={() => setActiveFloor(floor as number | 'All')}
                    className={`text-[10px] font-black uppercase tracking-widest pb-3 border-b-2 transition-all ${
                      activeFloor === floor
                        ? 'text-blue-600 border-blue-600 dark:text-orange-500 dark:border-orange-500'
                        : 'text-gray-400 border-transparent'
                    }`}
                  >
                    {floor === 'All' ? 'All Floors' : `Floor ${floor}`}
                  </button>
                ))}
              </div>
              <button className="flex items-center gap-2 px-5 py-2 rounded-xl border-2 border-dashed border-gray-300 dark:border-white/20 text-[9px] font-black uppercase text-gray-500">
                <Plus size={14} /> Add Floor
              </button>
            </div>

            <div className="p-8">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-10 gap-5">
                <button className="group flex flex-col items-center justify-center h-32 rounded-2xl border-2 border-dashed border-gray-200 dark:border-white/10 hover:border-blue-500/50 hover:bg-blue-50/50 dark:hover:bg-white/5 transition-all bg-white/40 dark:bg-transparent">
                  <PlusCircle size={28} className="text-gray-300 group-hover:text-blue-500 transition-colors mb-2" />
                  <span className="text-[9px] font-black uppercase tracking-widest text-gray-400 group-hover:text-blue-500">+ Add Room</span>
                </button>

                {filteredRooms.map((room) => (
                  <div
                    key={room.id}
                    onClick={() => setSelectedRoom(room)}
                    className="flex flex-col items-center justify-between h-32 p-4 rounded-2xl bg-white dark:bg-white/5 border border-white/10 shadow-sm hover:shadow-xl hover:border-blue-500/30 hover:-translate-y-1 transition-all cursor-pointer group"
                  >
                    <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest group-hover:text-blue-500 transition-colors">
                      Room no
                    </span>
                    <span className="text-2xl font-black dark:text-white group-hover:scale-110 transition-transform tracking-tighter">#{room.id}</span>
                    <span className="text-[10px] font-black text-gray-500 uppercase tracking-tighter bg-gray-100 dark:bg-white/5 px-2.5 py-1 rounded-lg group-hover:bg-blue-500/10 group-hover:text-blue-500 transition-colors">
                      {room.category}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </GlassCard>
        </div>
      )}

      {!loading && !error && viewMode === 'LIST' && (
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
          <div className="p-5 rounded-[2rem] bg-blue-600/5 border border-blue-600/20 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-lg">
              <Smartphone size={24} />
            </div>
            <div>
              <h4 className="text-sm font-black dark:text-white uppercase tracking-tight">Logical Sequencing Active</h4>
              <p className="text-[10px] font-bold text-gray-500 uppercase">Dirty vacant rooms prioritized for incoming assignments.</p>
            </div>
            <div className="ml-auto hidden sm:flex items-center gap-2 px-5 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600">
              <ShieldCheck size={18} />
              <span className="text-[10px] font-black uppercase">Balanced</span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {filteredRooms.map((room) => (
              <div
                key={room.id}
                className={`flex items-center justify-between p-6 rounded-[2rem] glass-card border-white/5 transition-all hover:border-orange-500/50 group ${
                  room.status === 'DIRTY_VACANT' ? 'bg-amber-500/5 border-l-8 border-l-amber-500' : 'border-l-8 border-l-transparent'
                }`}
              >
                <div className="flex items-center gap-12">
                  <div className="w-20">
                    <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1 leading-none">Room</p>
                    <h3 className="text-3xl font-black dark:text-white leading-none">#{room.id}</h3>
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1 leading-none">State</p>
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-2 h-2 rounded-full ${
                          room.status.includes('CLEAN')
                            ? 'bg-emerald-500'
                            : room.status === 'MAINTENANCE'
                            ? 'bg-zinc-600'
                            : 'bg-amber-500'
                        } shadow-[0_0_8px_currentColor]`}
                      />
                      <span className="text-xs font-black dark:text-gray-300 uppercase leading-none">{toUiStatus(room.status)}</span>
                    </div>
                  </div>
                  <div className="hidden md:block">
                    <p className="text-[10px] font-black text-gray-500 uppercase mb-1 leading-none">Identity</p>
                    <p className="text-xs font-black dark:text-white leading-none">{room.guestName || room.category}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {room.status === 'DIRTY_VACANT' || room.status === 'DIRTY_OCCUPIED' ? (
                    <button className="flex items-center gap-2 px-8 py-3 rounded-xl bg-gray-900 dark:bg-white text-white dark:text-black text-[10px] font-black uppercase tracking-widest shadow-xl hover:scale-105 transition-all">
                      Start
                    </button>
                  ) : (
                    <div className="flex items-center gap-2 px-8 py-3 rounded-xl border border-white/10 text-[10px] font-black uppercase tracking-widest text-gray-400 opacity-60">
                      <Check size={14} strokeWidth={3} /> Ready
                    </div>
                  )}
                  <button
                    onClick={() => setSelectedRoom(room)}
                    className="p-3 rounded-xl bg-black/5 dark:bg-white/5 text-gray-400 hover:text-white transition-all"
                  >
                    <ChevronRight size={22} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!loading && !error && viewMode === 'TIMELINE' && (
        <div className="animate-in zoom-in-95 duration-500 h-[600px]">
          <TimelineView rooms={filteredRooms} />
        </div>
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

      <RoomDetailPanel
        isOpen={Boolean(selectedRoom)}
        room={selectedRoom}
        onClose={() => setSelectedRoom(null)}
        onUpdateRoom={handleUpdateRoom}
      />
    </div>
  );
};

const TimelineView = ({ rooms }: { rooms: Room[] }) => {
  const days = Array.from({ length: 22 }, (_, i) => (i + 1).toString().padStart(2, '0'));
  const dayWidth = 45;

  return (
    <GlassCard noPadding className="overflow-hidden h-full flex flex-col shadow-2xl border-white/10 bg-white/50 dark:bg-black/50">
      <div className="flex border-b border-gray-200 dark:border-white/10 shrink-0 bg-gray-50 dark:bg-white/[0.02]">
        <div className="w-[240px] p-5 border-r border-gray-200 dark:border-white/10 flex items-center justify-between">
          <button className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 text-[10px] font-black uppercase text-gray-500">
            <CalendarIcon size={14} /> Full Month
          </button>
        </div>
        <div className="flex-1 overflow-x-auto no-scrollbar">
          <div className="px-6 py-2 text-[10px] font-black uppercase tracking-widest text-gray-400">Current Month</div>
          <div className="flex">
            {days.map((day) => (
              <div
                key={day}
                style={{ width: `${dayWidth}px` }}
                className="shrink-0 text-center py-2 text-[10px] font-black text-gray-500 border-r border-gray-100 dark:border-white/[0.03]"
              >
                {day}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        <div className="w-[240px] border-r border-gray-200 dark:border-white/10 overflow-y-auto custom-scrollbar bg-black/5">
          {rooms.map((room) => (
            <div key={room.id} className="px-6 py-4 border-b border-white/5 text-[11px] font-black dark:text-gray-300 uppercase tracking-tighter">
              {room.category} - {room.id}
            </div>
          ))}
        </div>
        <div className="flex-1 overflow-auto custom-scrollbar relative">
          <div className="absolute inset-0 pointer-events-none">
            {rooms.map((room) => (
              <div key={room.id} className="h-[49px] border-b border-white/[0.03]" />
            ))}
          </div>
          <div className="relative">
            {rooms.map((room, index) => (
              <div key={room.id} className="h-[49px] relative">
                {index % 3 === 0 && (
                  <div
                    style={{ left: `${(index + 1) * dayWidth}px`, width: `${3 * dayWidth}px` }}
                    className="absolute top-2 bottom-2 rounded-lg bg-blue-500/20 border border-blue-500/30 flex items-center px-3"
                  >
                    <span className="text-[9px] font-black dark:text-white uppercase truncate">Guest Stay</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </GlassCard>
  );
};

export default RoomManagement;
