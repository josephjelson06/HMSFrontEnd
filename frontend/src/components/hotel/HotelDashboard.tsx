'use client';

import React, { useEffect, useState } from 'react';
import GlassCard from '@/components/ui/GlassCard';
import { hotelDashboardApi } from '@/lib/api/hotel/dashboard';
import type { HotelDashboardSummary } from '@/lib/types/dashboard';
import { centsToInr, toUiDate, toUiStatus } from '@/lib/adapters/formatters';

const HotelDashboard: React.FC = () => {
  const [summary, setSummary] = useState<HotelDashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await hotelDashboardApi.summary();
        if (!mounted) return;
        setSummary(response);
      } catch (err: unknown) {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : 'Failed to load hotel dashboard');
      } finally {
        if (mounted) setLoading(false);
      }
    };

    void load();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="p-8 space-y-6 min-h-screen pb-20">
      <div>
        <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter">Hotel Dashboard</h1>
        <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mt-1">Live property summary from `/hotel/dashboard/summary`</p>
      </div>

      {loading && <p className="text-sm text-gray-500">Loading dashboard...</p>}
      {error && <p className="text-sm text-red-500">{error}</p>}

      {!loading && !error && summary && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <MetricCard label="Total Guests" value={String(summary.total_guests)} />
            <MetricCard label="Active Guests" value={String(summary.active_guests)} />
            <MetricCard label="Occupied Rooms" value={`${summary.occupied_rooms}/${summary.total_rooms}`} />
            <MetricCard label="Occupancy Rate" value={`${summary.occupancy_rate.toFixed(1)}%`} />
            <MetricCard label="Open Incidents" value={String(summary.open_incidents)} />
            <MetricCard label="Open Helpdesk" value={String(summary.open_helpdesk_tickets)} />
            <MetricCard label="Active Kiosks" value={String(summary.active_kiosks)} />
            <MetricCard label="Outstanding Balance" value={centsToInr(summary.outstanding_balance_cents)} />
          </div>

          <GlassCard noPadding className="overflow-hidden border-white/10">
            <div className="px-6 py-4 border-b border-white/10 bg-black/5">
              <h2 className="text-sm font-black uppercase tracking-[0.2em] text-gray-500">Recent Incidents</h2>
            </div>

            {summary.recent_incidents.length === 0 ? (
              <p className="p-6 text-sm text-gray-500">No recent incidents.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-black/10 dark:bg-white/5 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">
                      <th className="px-6 py-4">Incident</th>
                      <th className="px-6 py-4">Title</th>
                      <th className="px-6 py-4">Severity</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4 text-right">Occurred</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {summary.recent_incidents.map((item) => (
                      <tr key={item.id}>
                        <td className="px-6 py-4 text-sm font-mono">{item.id}</td>
                        <td className="px-6 py-4 text-sm font-semibold dark:text-white">{item.title}</td>
                        <td className="px-6 py-4 text-xs uppercase">{toUiStatus(item.severity)}</td>
                        <td className="px-6 py-4 text-xs uppercase">{toUiStatus(item.status)}</td>
                        <td className="px-6 py-4 text-right text-xs text-gray-500">{toUiDate(item.occurred_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </GlassCard>
        </>
      )}
    </div>
  );
};

const MetricCard = ({ label, value }: { label: string; value: string }) => (
  <GlassCard>
    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">{label}</p>
    <p className="mt-2 text-2xl font-black dark:text-white tracking-tight">{value}</p>
  </GlassCard>
);

export default HotelDashboard;
