'use client';

import { useCallback, useEffect, useState } from 'react';
import { WidgetConfig } from '@/store/useDashboardStore';
import {
  fetchWithCache,
  FetchError,
  getNestedValue,
  normalizeData,
} from '@/lib/fetcher';
import { RefreshCw, TrendingUp, TrendingDown } from 'lucide-react';

interface FinanceCardProps {
  config?: WidgetConfig;
  widget?: WidgetConfig;
}

export default function FinanceCard({ config, widget }: FinanceCardProps) {
  const cfg: WidgetConfig = config ?? widget ?? ({} as WidgetConfig);

  const {
    apiUrl = '',
    fields = [],
    refreshIntervalSeconds = 60,
  } = cfg as Partial<WidgetConfig>;

  const [data, setData] = useState<any>(null);
  const [preview, setPreview] = useState<unknown>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // -----------------------------------------------------
  // Load and normalize API response
  // -----------------------------------------------------
  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const cacheKey = `${apiUrl}::card::${fields.join(',')}`;
      const json = await fetchWithCache(cacheKey, apiUrl, Math.max(refreshIntervalSeconds, 5));
      setPreview(json);

      const normalized = normalizeData(json);

      // A card shows only ONE record — the first one
      const first =
        Array.isArray(normalized) && normalized.length > 0
          ? normalized[0]
          : typeof normalized === 'object'
            ? normalized
            : null;

      if (!first) {
        setError('No data available');
        setData(null);
        return;
      }

      setData(first);
    } catch (err: any) {
      const message =
        err instanceof FetchError
          ? err.message
          : err?.message || 'Failed to load data';
      setError(message);
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [apiUrl, fields, refreshIntervalSeconds]);

  // -----------------------------------------------------
  // Auto-refresh
  // -----------------------------------------------------
  useEffect(() => {
    load();
    const id = setInterval(load, refreshIntervalSeconds * 1000);
    return () => clearInterval(id);
  }, [load, refreshIntervalSeconds]);

  // -----------------------------------------------------
  // Loading UI
  // -----------------------------------------------------
  if (loading && !data) {
    return (
      <div className="flex items-center justify-center h-full text-slate-400">
        <RefreshCw className="animate-spin w-5 h-5 mr-2" />
        Loading…
      </div>
    );
  }

  // -----------------------------------------------------
  // Error UI
  // -----------------------------------------------------
  if (error) {
    return (
      <div className="text-red-400 text-xs p-3 bg-red-900/20 rounded h-full flex flex-col items-center justify-center text-center">
        <span className="font-semibold mb-1">Error</span>
        <span className="text-xs">{error}</span>
        <button
          onClick={load}
          className="mt-2 px-2 py-1 bg-red-600 hover:bg-red-700 rounded text-xs transition"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center h-full text-slate-400 text-sm">
        No data available
      </div>
    );
  }

  // -----------------------------------------------------
  // Determine which fields to show
  // -----------------------------------------------------
  const displayFields =
    fields.length > 0 ? fields.slice(0, 6) : Object.keys(data).slice(0, 6);

  if (displayFields.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-slate-400 text-sm">
        No fields selected.
      </div>
    );
  }

  // -----------------------------------------------------
  // Format displayed values
  // -----------------------------------------------------
  const formatValue = (value: any): string => {
    if (value === null || value === undefined) return '-';

    if (typeof value === 'number') {
      // percentage (small values)
      if (Math.abs(value) < 1 && value !== 0) {
        return `${(value * 100).toFixed(2)}%`;
      }

      // currency-like
      if (Math.abs(value) >= 1000) {
        return `$${value.toLocaleString('en-US', {
          maximumFractionDigits: 2,
        })}`;
      }

      return value.toLocaleString('en-US', { maximumFractionDigits: 2 });
    }

    if (typeof value === 'string') {
      return value.length > 25 ? value.slice(0, 25) + '…' : value;
    }

    if (typeof value === 'object') {
      return JSON.stringify(value).slice(0, 40) + '…';
    }

    return String(value);
  };

  const valueTrend = (value: any): boolean | null => {
    if (typeof value !== 'number') return null;
    return value >= 0;
  };

  // -----------------------------------------------------
  // Card UI
  // -----------------------------------------------------
  return (
    <div className="grid grid-cols-2 gap-4 p-3">
      {displayFields.map((field) => {
        const raw = getNestedValue(data, field);
        const display = formatValue(raw);
        const trend = valueTrend(raw);
        const label = field.split('.').pop() || field;

        return (
          <div
            key={field}
            className="bg-slate-800/60 rounded-lg p-3 border border-slate-700 hover:border-slate-500 transition"
          >
            <div
              className="text-xs text-slate-400 mb-1 truncate"
              title={field}
            >
              {label.replace(/([A-Z])/g, ' $1').trim()}
            </div>

            <div
              className={`text-lg font-semibold truncate flex items-center gap-1 ${
                trend === true
                  ? 'text-green-400'
                  : trend === false
                    ? 'text-red-400'
                    : 'text-slate-200'
              }`}
            >
              {trend !== null && (
                <>
                  {trend ? (
                    <TrendingUp className="w-4 h-4 inline" />
                  ) : (
                    <TrendingDown className="w-4 h-4 inline" />
                  )}
                </>
              )}
              <span>{display}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
