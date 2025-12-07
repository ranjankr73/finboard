'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { WidgetConfig } from '@/store/useDashboardStore';
import {
  fetchWithCache,
  FetchError,
  getNestedValue,
  normalizeData,
} from '@/lib/fetcher';

interface TableWidgetProps {
  config?: WidgetConfig;
  widget?: WidgetConfig;
  compact?: boolean;
}

export default function TableWidget({ config, widget, compact = false }: TableWidgetProps) {
  const cfg = (config ?? widget) as Partial<WidgetConfig> | undefined;

  const apiUrl = String(cfg?.apiUrl ?? '');
  const fieldsArr = Array.isArray(cfg?.fields) ? (cfg!.fields as string[]) : (cfg?.fieldConfigs ? (cfg.fieldConfigs.map((f) => f.path)) : []);
  const refreshIntervalSeconds = Number(cfg?.refreshIntervalSeconds ?? 60);

  const [rows, setRows] = useState<any[]>([]);
  const [preview, setPreview] = useState<unknown>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // -----------------------------------------------------
  // Load API Response
  // -----------------------------------------------------
  const fieldsKey = fieldsArr.join(',');

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const cacheKey = `${apiUrl}::table::${fieldsKey}`;
      const json = await fetchWithCache(cacheKey, apiUrl, Math.max(refreshIntervalSeconds, 5));

      setPreview(json);

      // normalize array-like data using shared util
      const normalized = normalizeData(json);
      if (!Array.isArray(normalized) || normalized.length === 0) {
        setRows([]);
        setError('No table data available');
        return;
      }

      setRows(normalized.slice(0, 100)); // limit for performance
    } catch (err: any) {
      const message =
        err instanceof FetchError
          ? err.message
          : err?.message || 'Failed to fetch table data';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [apiUrl, fieldsKey, refreshIntervalSeconds]);

  // -----------------------------------------------------
  // Auto-refresh
  // -----------------------------------------------------
  useEffect(() => {
    load();
    const id = setInterval(load, refreshIntervalSeconds * 1000);
    return () => clearInterval(id);
  }, [load, refreshIntervalSeconds]);

  // -----------------------------------------------------
  // Loading state
  // -----------------------------------------------------
  if (loading && rows.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-slate-400">
        Loading table…
      </div>
    );
  }

  // -----------------------------------------------------
  // Error UI
  // -----------------------------------------------------
  if (error) {
    return (
      <div className="text-red-400 text-sm p-3 bg-red-900/20 rounded h-full flex flex-col items-center justify-center">
        <span className="font-semibold mb-1">Error</span>
        <span className="text-xs">{error}</span>
        <button
          onClick={load}
          className="mt-2 px-3 py-1 bg-red-600 hover:bg-red-700 rounded text-xs transition"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!rows || rows.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-slate-400">
        No data available
      </div>
    );
  }

  // -----------------------------------------------------
  // Determine table columns
  // -----------------------------------------------------
  const selectedFields =
    fieldsArr.length > 0
      ? fieldsArr
      : Object.keys(rows[0]).slice(0, 6); // default fallback

  // -----------------------------------------------------
  // Helpers
  // -----------------------------------------------------
  const getValue = (row: any, path: string) => {
    try {
      return getNestedValue(row, path);
    } catch {
      return undefined;
    }
  };

  const formatValue = (val: any): string => {
    if (val === null || val === undefined) return '-';
    if (typeof val === 'object') return JSON.stringify(val).slice(0, 60);
    return String(val);
  };

  // -----------------------------------------------------
  // Table UI
  // -----------------------------------------------------
  return (
    <div className={`overflow-x-auto ${compact ? 'text-xs' : 'text-sm'}`}>
      <table className="w-full border-collapse">
        <thead className="sticky top-0 bg-slate-800 shadow">
          <tr className="border-b border-slate-700">
            {selectedFields.map((field) => (
              <th
                key={field}
                className="text-left px-3 py-2 text-slate-300 font-semibold bg-slate-700/50"
              >
                <span className="truncate block max-w-[160px]">
                  {field}
                </span>
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {rows.map((row, idx) => (
            <tr
              key={idx}
              className="border-b border-slate-700 hover:bg-slate-700/20 transition"
            >
              {selectedFields.map((field) => {
                const value = getValue(row, field);
                const display = formatValue(value);

                return (
                  <td
                    key={`${idx}-${field}`}
                    className="px-3 py-2 text-slate-200 truncate max-w-[160px]"
                    title={display}
                  >
                    {display}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      <div className="text-xs text-slate-500 mt-2 p-1">
        Showing {rows.length} row{rows.length !== 1 ? 's' : ''}
      </div>
    </div>
  );
}
