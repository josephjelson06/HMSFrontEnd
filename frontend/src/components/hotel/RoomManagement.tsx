'use client';

import React, { useEffect, useState } from 'react';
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

  return (
    <div className="p-8 space-y-6 min-h-screen pb-20">
      <div>
        <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter">Room Management</h1>
        <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mt-1">API-backed inventory from `/hotel/rooms`</p>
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
            placeholder="Search by room number or type..."
            className="w-full px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-sm"
          />
        </div>

        <div className="px-4 pb-3 lg:pb-0">
          <select
            value={statusFilter}
            onChange={(event) => {
              setCurrentPage(1);
              setStatusFilter(event.target.value as typeof statusFilter);
            }}
            className="px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-xs uppercase font-bold"
          >
            <option value="all">All Status</option>
            <option value="CLEAN_VACANT">Clean Vacant</option>
            <option value="DIRTY_VACANT">Dirty Vacant</option>
            <option value="CLEAN_OCCUPIED">Clean Occupied</option>
            <option value="DIRTY_OCCUPIED">Dirty Occupied</option>
            <option value="MAINTENANCE">Maintenance</option>
          </select>
        </div>
      </GlassCard>

      <GlassCard noPadding className="overflow-hidden border-white/10">
        {loading && <p className="p-6 text-sm text-gray-500">Loading rooms...</p>}
        {error && <p className="p-6 text-sm text-red-500">{error}</p>}
        {!loading && !error && rows.length === 0 && <p className="p-6 text-sm text-gray-500">No rooms found.</p>}

        {!loading && !error && rows.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-black/10 dark:bg-white/5 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">
                  <th className="px-6 py-4">Room</th>
                  <th className="px-6 py-4">Building</th>
                  <th className="px-6 py-4">Floor</th>
                  <th className="px-6 py-4">Type</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Guest</th>
                  <th className="px-6 py-4 text-right">Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {rows.map((room) => (
                  <tr key={room.id} className="cursor-pointer hover:bg-white/5" onClick={() => setSelectedRoom(room)}>
                    <td className="px-6 py-4 text-sm font-black dark:text-white">#{room.id}</td>
                    <td className="px-6 py-4 text-sm">{room.building}</td>
                    <td className="px-6 py-4 text-sm">{room.floor || '-'}</td>
                    <td className="px-6 py-4 text-sm">{room.category}</td>
                    <td className="px-6 py-4 text-xs uppercase">{toUiStatus(room.status)}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{room.guestName ?? '-'}</td>
                    <td className="px-6 py-4 text-right text-xs text-gray-500">{room.lastUpdate}</td>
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

      <RoomDetailPanel
        isOpen={Boolean(selectedRoom)}
        room={selectedRoom}
        onClose={() => setSelectedRoom(null)}
        onUpdateRoom={handleUpdateRoom}
      />
    </div>
  );
};

export default RoomManagement;
