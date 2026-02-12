'use client';

import React, { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import GlassCard from './ui/GlassCard';
import { adminReportsApi } from '@/lib/api/admin/reports';
import type { ReportCard, ReportDetail, ReportExport, ReportExportFormat } from '@/lib/types/reports';

const POLL_STATUSES = new Set(['pending', 'processing']);
const TERMINAL_FAILED_STATUSES = new Set(['failed']);

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const Reports: React.FC = () => {
  const [reports, setReports] = useState<ReportCard[]>([]);
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const [detail, setDetail] = useState<ReportDetail | null>(null);
  const [exportFormat, setExportFormat] = useState<ReportExportFormat>('csv');
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [lastExport, setLastExport] = useState<ReportExport | null>(null);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await adminReportsApi.list();
        if (mounted) setReports(response.items ?? []);
      } catch (err: unknown) {
        if (mounted) setError(err instanceof Error ? err.message : 'Failed to load reports');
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
    setDetailLoading(true);
    setError(null);
    setExportError(null);
    setLastExport(null);
    try {
      const response = await adminReportsApi.get(code);
      setDetail(response);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load report details');
    } finally {
      setDetailLoading(false);
    }
  };

  const startExport = async () => {
    if (!selectedCode) return;

    setExporting(true);
    setExportError(null);
    try {
      let exportState = await adminReportsApi.export(selectedCode, { format: exportFormat });
      setLastExport(exportState);

      if (exportState.id && POLL_STATUSES.has(String(exportState.status).toLowerCase())) {
        for (let attempt = 0; attempt < 8; attempt += 1) {
          await sleep(1500);
          exportState = await adminReportsApi.getExport(exportState.id);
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

  const renderList = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {reports.map((report) => (
        <button
          key={report.code}
          type="button"
          onClick={() => void openReport(report.code)}
          className="text-left"
        >
          <GlassCard className="h-full hover:border-blue-500/40 dark:hover:border-orange-500/40 transition-all">
            <h3 className="text-lg font-black">{report.title}</h3>
            <p className="text-sm text-gray-500 mt-2">{report.description}</p>
            <div className="mt-4 space-y-2">
              {report.metrics.map((metric) => (
                <div key={`${report.code}-${metric.label}`} className="flex justify-between text-xs">
                  <span className="text-gray-500 uppercase">{metric.label}</span>
                  <span className="font-semibold">{String(metric.value)}</span>
                </div>
              ))}
            </div>
          </GlassCard>
        </button>
      ))}
    </div>
  );

  const renderDetail = () => {
    if (detailLoading) return <p className="text-sm text-gray-500">Loading report...</p>;
    if (!detail) return <p className="text-sm text-gray-500">No report detail.</p>;

    return (
      <div className="space-y-6">
        <GlassCard>
          <h3 className="text-xl font-black">{detail.title}</h3>
          <p className="text-sm text-gray-500 mt-2">{detail.description}</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
            {detail.summary.map((metric) => (
              <div key={`${detail.code}-${metric.label}`} className="p-3 rounded-xl bg-black/5 dark:bg-white/5">
                <p className="text-[10px] uppercase text-gray-500">{metric.label}</p>
                <p className="text-lg font-black mt-1">{String(metric.value)}</p>
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard noPadding className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-black/10 dark:bg-white/5 text-[10px] uppercase tracking-widest text-gray-500">
                  {detail.columns.map((column) => (
                    <th key={column.key} className="px-6 py-3">{column.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {detail.rows.map((row, index) => (
                  <tr key={`${detail.code}-row-${index}`}>
                    {detail.columns.map((column) => (
                      <td key={`${index}-${column.key}`} className="px-6 py-3 text-sm">
                        {String(row[column.key] ?? '')}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      </div>
    );
  };

  return (
    <div className="p-8 space-y-8 min-h-screen pb-20 animate-in fade-in duration-500">
      <div>
        {selectedCode && (
          <button
            type="button"
            onClick={() => {
              setSelectedCode(null);
              setDetail(null);
              setLastExport(null);
              setExportError(null);
            }}
            className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-gray-500 hover:text-blue-600 dark:hover:text-orange-500 mb-3"
          >
            <ArrowLeft size={14} />
            Back to Reports
          </button>
        )}
        <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter">
          {selectedCode ? 'Report Detail' : 'Business Intelligence'}
        </h1>
        <p className="text-sm text-gray-500 font-bold uppercase tracking-widest mt-1">
          Data from `/admin/reports`
        </p>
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
            className="px-4 py-2 rounded-xl bg-blue-600 dark:bg-orange-500 text-white text-xs uppercase tracking-widest font-black disabled:opacity-60"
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
      {!loading && !error && (selectedCode ? renderDetail() : renderList())}
    </div>
  );
};

export default Reports;
