'use client';

import React, { useEffect, useMemo, useState } from 'react';
import GlassCard from '@/components/ui/GlassCard';
import { hotelRevenueApi } from '@/lib/api/hotel/revenue';
import type { RevenueCell, RevenueMatrix, RevenueRoomType } from '@/lib/types/revenue';
import { toUiDate } from '@/lib/adapters/formatters';

function key(roomTypeId: string, date: string): string {
  return `${roomTypeId}::${date}`;
}

function toInr(cents: number): string {
  return `INR ${(cents / 100).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
}

const RateInventoryManager: React.FC = () => {
  const [matrix, setMatrix] = useState<RevenueMatrix | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedRoomTypes, setSelectedRoomTypes] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const loadMatrix = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await hotelRevenueApi.matrix();
      setMatrix(response);
      setSelectedRoomTypes((prev) => {
        if (prev.length > 0) return prev;
        return response.room_types.length > 0 ? [response.room_types[0].id] : [];
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load revenue matrix');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadMatrix();
  }, []);

  const dates = useMemo(() => {
    if (!matrix) return [];
    const start = new Date(matrix.start_date);
    return Array.from({ length: matrix.days }).map((_, index) => {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      return date.toISOString().slice(0, 10);
    });
  }, [matrix]);

  const cellsByKey = useMemo(() => {
    const map = new Map<string, RevenueCell>();
    if (!matrix) return map;
    for (const cell of matrix.cells) {
      map.set(key(cell.room_type_id, cell.date), cell);
    }
    return map;
  }, [matrix]);

  const toggleRoomType = (roomTypeId: string) => {
    setSelectedRoomTypes((prev) => {
      if (prev.includes(roomTypeId)) return prev.filter((id) => id !== roomTypeId);
      return [...prev, roomTypeId];
    });
  };

  const applyRackRate = async () => {
    if (!matrix || selectedRoomTypes.length === 0 || dates.length === 0) return;

    setSaving(true);
    setError(null);
    try {
      const selected = matrix.room_types.filter((roomType) => selectedRoomTypes.includes(roomType.id));
      for (const roomType of selected) {
        await hotelRevenueApi.bulkUpdate({
          room_type_ids: [roomType.id],
          date_from: dates[0],
          date_to: dates[dates.length - 1],
          rate_cents: roomType.rack_rate_cents
        });
      }
      await loadMatrix();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to apply rack rates');
    } finally {
      setSaving(false);
    }
  };

  const toggleBlockCell = async (roomTypeId: string, date: string, isBlocked: boolean) => {
    setSaving(true);
    setError(null);
    try {
      await hotelRevenueApi.blockRange({
        room_type_id: roomTypeId,
        date_from: date,
        date_to: date,
        is_blocked: !isBlocked
      });
      await loadMatrix();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update block state');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-8 space-y-6 min-h-screen pb-20">
      <div className="flex flex-col md:flex-row justify-between md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter">Revenue Matrix</h1>
          <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mt-1">Live rates and availability from `/hotel/revenue/matrix`</p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => void loadMatrix()}
            disabled={loading || saving}
            className="px-4 py-2 rounded-xl border border-white/10 text-xs font-black uppercase tracking-widest disabled:opacity-50"
          >
            Refresh
          </button>
          <button
            onClick={() => void applyRackRate()}
            disabled={saving || selectedRoomTypes.length === 0}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-black uppercase tracking-widest disabled:opacity-50"
          >
            Apply Rack Rate
          </button>
        </div>
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}
      {loading && <p className="text-sm text-gray-500">Loading matrix...</p>}

      {!loading && matrix && (
        <>
          <GlassCard>
            <p className="text-xs font-black uppercase tracking-widest text-gray-500 mb-3">Room Type Selection</p>
            <div className="flex flex-wrap gap-2">
              {matrix.room_types.map((roomType) => (
                <button
                  key={roomType.id}
                  onClick={() => toggleRoomType(roomType.id)}
                  className={`px-3 py-2 rounded-xl text-xs font-black uppercase tracking-widest border ${
                    selectedRoomTypes.includes(roomType.id)
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-black/5 dark:bg-white/5 border-transparent text-gray-500'
                  }`}
                >
                  {roomType.name}
                </button>
              ))}
            </div>
          </GlassCard>

          <GlassCard noPadding className="overflow-hidden border-white/10">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-black/10 dark:bg-white/5 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">
                    <th className="px-6 py-4">Room Type</th>
                    <th className="px-6 py-4">Rack Rate</th>
                    {dates.map((date) => (
                      <th key={date} className="px-4 py-4 text-center min-w-[130px]">
                        {toUiDate(date)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {matrix.room_types.map((roomType: RevenueRoomType) => (
                    <tr key={roomType.id}>
                      <td className="px-6 py-4">
                        <p className="text-sm font-semibold dark:text-white">{roomType.name}</p>
                        <p className="text-xs text-gray-500">{roomType.total_rooms} rooms</p>
                      </td>
                      <td className="px-6 py-4 text-xs text-gray-500">{toInr(roomType.rack_rate_cents)}</td>
                      {dates.map((date) => {
                        const cell = cellsByKey.get(key(roomType.id, date));
                        if (!cell) {
                          return <td key={`${roomType.id}-${date}`} className="px-4 py-4 text-center text-xs text-gray-400">-</td>;
                        }

                        return (
                          <td
                            key={`${roomType.id}-${date}`}
                            className={`px-2 py-3 text-center text-xs border-l border-white/5 cursor-pointer ${
                              cell.is_blocked ? 'bg-gray-100 dark:bg-white/5' : ''
                            }`}
                            onClick={() => void toggleBlockCell(roomType.id, date, cell.is_blocked)}
                            title="Click to toggle block/unblock for this date"
                          >
                            <p className="font-black">{toInr(cell.rate_cents)}</p>
                            <p className="text-gray-500">Avail: {cell.available}</p>
                            <p className="text-gray-500">Booked: {cell.booked_count}</p>
                            <p className="uppercase">{cell.is_blocked ? 'Blocked' : 'Open'}</p>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </GlassCard>
        </>
      )}
    </div>
  );
};

export default RateInventoryManager;
