'use client';

import React, { useEffect, useState } from 'react';
import GlassCard from '@/components/ui/GlassCard';
import { hotelReportsApi } from '@/lib/api/hotel/reports';
import type { ReportCard, ReportDetail, ReportExport, ReportExportFormat } from '@/lib/types/reports';

const POLL_STATUSES = new Set(['pending', 'processing']);
const TERMINAL_FAILED_STATUSES = new Set(['failed']);

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const HotelReports: React.FC = () => {
  const [reports, setReports] = useState<ReportCard[]>([]);
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const [detail, setDetail] = useState<ReportDetail | null>(null);
  const [exportFormat, setExportFormat] = useState<ReportExportFormat>('csv');
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [lastExport, setLastExport] = useState<ReportExport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await hotelReportsApi.list();
        if (!mounted) return;
        setReports(response.items ?? []);
      } catch (err: unknown) {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : 'Failed to load reports');
      } finally {
        if (mounted) setLoading(false);
      }
    };

    void load();
    return () => {
      mounted = false;
    };
  }, []);

  const openReport = async (code: string) => {
    setSelectedCode(code);
    setDetail(null);
    setError(null);
    setExportError(null);
    setLastExport(null);
    try {
      const response = await hotelReportsApi.get(code);
      setDetail(response);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load report details');
    }
  };

  const startExport = async () => {
    if (!selectedCode) return;

    setExporting(true);
    setExportError(null);
    try {
      let exportState = await hotelReportsApi.export(selectedCode, { format: exportFormat });
      setLastExport(exportState);

      if (exportState.id && POLL_STATUSES.has(String(exportState.status).toLowerCase())) {
        for (let attempt = 0; attempt < 8; attempt += 1) {
          await sleep(1500);
          exportState = await hotelReportsApi.getExport(exportState.id);
          setLastExport(exportState);

          const status = String(exportState.status).toLowerCase();
          if (!POLL_STATUSES.has(status)) {
            break;
          }
        }
      }

      if (TERMINAL_FAILED_STATUSES.has(String(exportState.status).toLowerCase())) {
        setExportError(exportState.error_message ?? 'Export failed');
      }
    } catch (err: unknown) {
      setExportError(err instanceof Error ? err.message : 'Failed to export report');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="p-8 space-y-6 min-h-screen pb-20">
      <div className="flex flex-col md:flex-row justify-between md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter">Hotel Reports</h1>
          <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mt-1">Catalog and detail from `/hotel/reports`</p>
        </div>

        {selectedCode && (
          <div className="flex gap-2">
            <button
              onClick={() => {
                setSelectedCode(null);
                setDetail(null);
                setLastExport(null);
                setExportError(null);
              }}
              className="px-4 py-2 rounded-xl border border-white/10 text-xs font-black uppercase tracking-widest"
            >
              Back to Catalog
            </button>
          </div>
        )}
      </div>

      {loading && <p className="text-sm text-gray-500">Loading reports...</p>}
      {error && <p className="text-sm text-red-500">{error}</p>}
      {selectedCode && (
        <GlassCard className="flex flex-col md:flex-row md:items-center gap-3">
          <div className="flex items-center gap-2">
            <label className="text-[10px] uppercase tracking-widest text-gray-500 font-black">Export</label>
            <select
              value={exportFormat}
              onChange={(event) => setExportFormat(event.target.value as ReportExportFormat)}
              className="px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 text-xs uppercase font-bold"
            >
              <option value="csv">CSV</option>
              <option value="pdf">PDF</option>
              <option value="excel">Excel</option>
            </select>
          </div>
          <button
            type="button"
            onClick={() => void startExport()}
            disabled={exporting}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs uppercase tracking-widest font-black disabled:opacity-60"
          >
            {exporting ? 'Exporting...' : 'Run Export'}
          </button>
          {exportError && <p className="text-xs text-red-500">{exportError}</p>}
          {lastExport && !exportError && (
            <p className="text-xs text-gray-500">
              Status: <span className="uppercase font-bold">{String(lastExport.status)}</span>
              {lastExport.download_path ? (
                <>
                  {' '}|{' '}
                  <a href={lastExport.download_path} target="_blank" rel="noreferrer" className="underline">
                    Download
                  </a>
                </>
              ) : null}
            </p>
          )}
        </GlassCard>
      )}

      {!loading && !error && !selectedCode && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {reports.map((report) => (
            <button key={report.code} className="text-left" onClick={() => void openReport(report.code)}>
              <GlassCard className="h-full hover:border-blue-500/40 transition-colors">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">{report.code}</p>
                <h2 className="mt-2 text-xl font-black dark:text-white tracking-tight">{report.title}</h2>
                <p className="mt-2 text-sm text-gray-500">{report.description}</p>
                <div className="mt-4 space-y-1">
                  {report.metrics.slice(0, 3).map((metric) => (
                    <p key={`${report.code}-${metric.label}`} className="text-xs text-gray-500">
                      <span className="font-black uppercase mr-1">{metric.label}:</span>
                      <span>{String(metric.value)}</span>
                    </p>
                  ))}
                </div>
              </GlassCard>
            </button>
          ))}
        </div>
      )}

      {!loading && !error && selectedCode && !detail && <p className="text-sm text-gray-500">Loading report detail...</p>}

      {!loading && !error && detail && (
        <div className="space-y-6">
          <GlassCard>
            <h2 className="text-2xl font-black dark:text-white tracking-tight">{detail.title}</h2>
            <p className="text-sm text-gray-500 mt-2">{detail.description}</p>

            {detail.summary.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3 mt-6">
                {detail.summary.map((metric) => (
                  <div key={metric.label} className="p-3 rounded-xl bg-black/5 dark:bg-white/5">
                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-500">{metric.label}</p>
                    <p className="mt-1 text-lg font-black dark:text-white">{String(metric.value)}</p>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>

          <GlassCard noPadding className="overflow-hidden border-white/10">
            {detail.rows.length === 0 ? (
              <p className="p-6 text-sm text-gray-500">No rows returned for this report.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-black/10 dark:bg-white/5 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">
                      {detail.columns.map((column) => (
                        <th key={column.key} className="px-6 py-4">{column.label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {detail.rows.map((row, index) => (
                      <tr key={`${detail.code}-${index}`}>
                        {detail.columns.map((column) => (
                          <td key={`${detail.code}-${index}-${column.key}`} className="px-6 py-4 text-sm">
                            {row[column.key] === null ? '-' : String(row[column.key])}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </GlassCard>
        </div>
      )}
    </div>
  );
};

export default HotelReports;
