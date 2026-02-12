'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Info, Lock, RefreshCcw, Zap } from 'lucide-react';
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

  const summary = useMemo(() => {
    if (!matrix) return { blocked: 0, soldOut: 0, aboveRack: 0 };

    let blocked = 0;
    let soldOut = 0;
    let aboveRack = 0;

    for (const roomType of matrix.room_types) {
      for (const date of dates) {
        const cell = cellsByKey.get(key(roomType.id, date));
        if (!cell) continue;
        if (cell.is_blocked) blocked += 1;
        if (cell.available <= 0) soldOut += 1;
        if (cell.rate_cents > roomType.rack_rate_cents) aboveRack += 1;
      }
    }

    return { blocked, soldOut, aboveRack };
  }, [matrix, dates, cellsByKey]);

  return (
    <div className="p-8 space-y-6 min-h-screen pb-24 animate-in fade-in duration-500">
      <div className="flex flex-col xl:flex-row justify-between xl:items-end gap-6">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter uppercase">Revenue Control</h1>
          <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mt-1">Rate and Inventory Management Engine</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => void loadMatrix()}
            disabled={loading || saving}
            className="flex items-center gap-2 px-6 py-3 rounded-2xl border border-white/10 text-xs font-black uppercase tracking-widest hover:bg-white/5 transition-all disabled:opacity-50"
          >
            <RefreshCcw size={16} />
            Sync Channel Manager
          </button>
          <button
            onClick={() => void applyRackRate()}
            disabled={saving || selectedRoomTypes.length === 0}
            className="flex items-center gap-2 bg-blue-600 text-white px-8 py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest shadow-2xl hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50"
          >
            <Zap size={18} strokeWidth={3} fill="currentColor" />
            Bulk Yield Update
          </button>
        </div>
      </div>

      {error ? (
        <GlassCard className="border-red-500/30">
          <p className="text-sm text-red-500">{error}</p>
        </GlassCard>
      ) : null}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <GlassCard>
          <p className="text-[10px] font-black uppercase tracking-widest text-gray-500">Blocked Cells</p>
          <p className="text-3xl font-black mt-2 text-orange-500">{summary.blocked}</p>
        </GlassCard>
        <GlassCard>
          <p className="text-[10px] font-black uppercase tracking-widest text-gray-500">Sold Out Cells</p>
          <p className="text-3xl font-black mt-2 text-red-500">{summary.soldOut}</p>
        </GlassCard>
        <GlassCard>
          <p className="text-[10px] font-black uppercase tracking-widest text-gray-500">Above Rack Rate</p>
          <p className="text-3xl font-black mt-2 text-emerald-500">{summary.aboveRack}</p>
        </GlassCard>
      </div>

      <GlassCard className="flex flex-wrap gap-3 items-center" noPadding>
        <div className="px-4 py-3 text-[10px] font-black uppercase tracking-widest text-gray-500">Room Type Selection</div>
        <div className="px-4 pb-3 md:pb-3 flex flex-wrap gap-2">
          {(matrix?.room_types ?? []).map((roomType) => (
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

      <div className="flex flex-wrap gap-4 items-center justify-start xl:justify-center">
        <div className="flex items-center gap-2">
          <ArrowUpRight size={14} className="text-emerald-500" />
          <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Yield Above Rack</span>
        </div>
        <div className="flex items-center gap-2">
          <ArrowDownRight size={14} className="text-amber-500" />
          <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Yield Below Rack</span>
        </div>
        <div className="flex items-center gap-2">
          <Lock size={14} className="text-zinc-500" />
          <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Blocked</span>
        </div>
      </div>

      {loading ? (
        <GlassCard>
          <p className="text-sm text-gray-500">Loading matrix...</p>
        </GlassCard>
      ) : null}

      {!loading && matrix ? (
        <GlassCard noPadding className="overflow-hidden shadow-2xl border-white/10">
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-black/10 dark:bg-white/5">
                  <th className="sticky left-0 z-30 bg-gray-100 dark:bg-surface-dark-muted p-6 text-left border-r border-white/10 w-[260px]">
                    <div className="text-[10px] font-black uppercase tracking-widest text-gray-500">Room Categories (INR)</div>
                  </th>
                  {dates.map((date) => (
                    <th key={date} className="p-4 min-w-[120px] text-center border-r border-white/5">
                      <p className="text-[10px] font-black text-gray-500 uppercase">{toUiDate(date)}</p>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {matrix.room_types.map((roomType: RevenueRoomType) => (
                  <tr key={roomType.id} className="border-t border-white/5 group">
                    <td className="sticky left-0 z-30 bg-gray-50 dark:bg-surface-dark-subtle p-6 border-r border-white/10 group-hover:bg-gray-100 dark:group-hover:bg-surface-dark-muted transition-colors">
                      <div className="flex flex-col">
                        <span className="text-sm font-black dark:text-white leading-tight mb-1">{roomType.name}</span>
                        <div className="flex items-center gap-2 text-[10px] font-bold text-gray-500 uppercase tracking-tight">
                          <span>{roomType.total_rooms} Rooms</span>
                          <span className="w-1 h-1 rounded-full bg-gray-600" />
                          <span className="text-blue-500">Rack: {toInr(roomType.rack_rate_cents)}</span>
                        </div>
                      </div>
                    </td>

                    {dates.map((date) => {
                      const cell = cellsByKey.get(key(roomType.id, date));
                      if (!cell) {
                        return <td key={`${roomType.id}-${date}`} className="p-2 border-r border-white/5 text-center text-xs text-gray-400">-</td>;
                      }

                      const isOverRack = cell.rate_cents > roomType.rack_rate_cents;
                      const isUnderRack = cell.rate_cents < roomType.rack_rate_cents;

                      return (
                        <td
                          key={`${roomType.id}-${date}`}
                          onClick={() => void toggleBlockCell(roomType.id, date, cell.is_blocked)}
                          className={`p-0 border-r border-white/5 transition-all cursor-pointer hover:ring-2 hover:ring-blue-500 hover:z-20 ${
                            cell.is_blocked
                              ? 'bg-zinc-100 dark:bg-zinc-900/50 grayscale opacity-60'
                              : isOverRack
                                ? 'bg-emerald-500/5 dark:bg-emerald-500/10'
                                : isUnderRack
                                  ? 'bg-amber-500/5 dark:bg-amber-500/10'
                                  : 'bg-white/40 dark:bg-white/[0.02]'
                          }`}
                          title="Click to block or unblock this cell"
                        >
                          <div className="flex flex-col items-center justify-center h-24 p-2 gap-1.5 relative overflow-hidden">
                            {isOverRack ? <div className="absolute top-0 left-0 right-0 h-1 bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" /> : null}
                            {isUnderRack ? <div className="absolute top-0 left-0 right-0 h-1 bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]" /> : null}

                            <span className={`text-sm font-black ${isOverRack ? 'text-emerald-500' : isUnderRack ? 'text-amber-500' : 'dark:text-gray-300'}`}>
                              {(cell.rate_cents / 100).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                            </span>

                            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-black/5 dark:bg-white/5">
                              <span className={`text-[11px] font-black ${cell.available < 5 ? 'text-red-500' : 'dark:text-white'}`}>{cell.is_blocked ? '--' : cell.available}</span>
                              <span className="text-[8px] font-bold uppercase text-gray-500 tracking-tighter">Units</span>
                            </div>

                            {cell.available === 0 && !cell.is_blocked ? (
                              <div className="absolute inset-0 flex items-center justify-center bg-red-600/10 backdrop-blur-[1px]">
                                <span className="text-[8px] font-black uppercase text-red-600 bg-white dark:bg-black px-2 py-0.5 rounded-md border border-red-600/20 shadow-sm">Sold Out</span>
                              </div>
                            ) : null}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      ) : null}

      <div className="p-8 rounded-[2.5rem] bg-blue-600 dark:bg-orange-500 text-white shadow-2xl flex flex-col md:flex-row items-center gap-8 animate-in slide-in-from-bottom-6 duration-700">
        <div className="w-24 h-24 rounded-3xl bg-white/20 flex items-center justify-center shrink-0 border border-white/20">
          <Info size={48} strokeWidth={2.5} />
        </div>
        <div className="flex-1 text-center md:text-left">
          <h4 className="text-xl font-black leading-tight mb-2 uppercase italic tracking-tighter">Seasonal Alert: Demand Surge</h4>
          <p className="text-base font-medium opacity-90 leading-relaxed max-w-3xl">
            Monitor high-demand windows and adjust selected room types to capture seasonal yield efficiently.
          </p>
        </div>
      </div>
    </div>
  );
};

export default RateInventoryManager;
