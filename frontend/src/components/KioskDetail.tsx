'use client';

import React, { useEffect, useState } from 'react';
import { ArrowLeft, Monitor, RefreshCw } from 'lucide-react';
import GlassCard from './ui/GlassCard';
import { adminKiosksApi } from '@/lib/api/admin/kiosks';
import type { Kiosk } from '@/lib/types/kiosks';
import { toUiDate, toUiStatus } from '@/lib/adapters/formatters';

interface KioskDetailProps {
  kioskId: string;
  onBack: () => void;
}

const KioskDetail: React.FC<KioskDetailProps> = ({ kioskId, onBack }) => {
  const [kiosk, setKiosk] = useState<(Kiosk & Record<string, unknown>) | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadKiosk = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await adminKiosksApi.get(kioskId);
      setKiosk(response as Kiosk & Record<string, unknown>);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load kiosk');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadKiosk();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kioskId]);

  if (loading) return <div className="p-8 text-sm text-gray-500">Loading kiosk details...</div>;
  if (error) return <div className="p-8 text-sm text-red-500">{error}</div>;
  if (!kiosk) return <div className="p-8 text-sm text-gray-500">Kiosk not found.</div>;

  return (
    <div className="p-8 space-y-8 min-h-screen pb-20 animate-in fade-in duration-500">
      <button type="button" onClick={onBack} className="flex items-center gap-2 text-sm font-black text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors">
        <ArrowLeft size={18} />
        Back to Fleet
      </button>

      <GlassCard>
        <div className="flex flex-col md:flex-row justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-blue-500/10 text-blue-600 dark:text-orange-500 flex items-center justify-center">
              <Monitor size={30} />
            </div>
            <div>
              <h1 className="text-2xl font-black">{kiosk.id}</h1>
              <p className="text-sm text-gray-500">{String(kiosk.tenant_name ?? 'Unassigned')}</p>
              <p className="text-xs text-gray-500 mt-1">Location: {String(kiosk.location ?? 'N/A')}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void loadKiosk()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-sm"
          >
            <RefreshCw size={14} />
            Refresh Telemetry
          </button>
        </div>
      </GlassCard>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard>
          <p className="text-[10px] uppercase tracking-widest text-gray-500">Status</p>
          <p className="text-xl font-black mt-2">{toUiStatus(kiosk.status)}</p>
        </GlassCard>
        <GlassCard>
          <p className="text-[10px] uppercase tracking-widest text-gray-500">Signal</p>
          <p className="text-xl font-black mt-2">{Number(kiosk.signal ?? 0)}%</p>
        </GlassCard>
        <GlassCard>
          <p className="text-[10px] uppercase tracking-widest text-gray-500">Battery</p>
          <p className="text-xl font-black mt-2">{Number(kiosk.battery ?? 0)}%</p>
        </GlassCard>
        <GlassCard>
          <p className="text-[10px] uppercase tracking-widest text-gray-500">Paper</p>
          <p className="text-xl font-black mt-2">{Number(kiosk.paper ?? 0)}%</p>
        </GlassCard>
      </div>

      <GlassCard noPadding className="overflow-hidden">
        <table className="w-full text-left">
          <tbody className="divide-y divide-white/5">
            <tr>
              <th className="px-6 py-4 text-xs uppercase text-gray-500">Device ID</th>
              <td className="px-6 py-4 text-sm">{String(kiosk.device_id ?? kiosk.id)}</td>
            </tr>
            <tr>
              <th className="px-6 py-4 text-xs uppercase text-gray-500">Firmware</th>
              <td className="px-6 py-4 text-sm">{String(kiosk.firmware ?? 'N/A')}</td>
            </tr>
            <tr>
              <th className="px-6 py-4 text-xs uppercase text-gray-500">Update Available</th>
              <td className="px-6 py-4 text-sm">{String(Boolean(kiosk.update_available))}</td>
            </tr>
            <tr>
              <th className="px-6 py-4 text-xs uppercase text-gray-500">Last Seen</th>
              <td className="px-6 py-4 text-sm">{toUiDate(String(kiosk.last_seen_at ?? ''))}</td>
            </tr>
          </tbody>
        </table>
      </GlassCard>
    </div>
  );
};

export default KioskDetail;
