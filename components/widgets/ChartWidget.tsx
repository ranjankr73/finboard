'use client';

import { useEffect, useState, useCallback } from 'react';
import { WidgetConfig } from '@/store/useDashboardStore';
import {
  fetchWithCache,
  FetchError,
  getNestedValue,
  normalizeData,
} from '@/lib/fetcher';

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { RefreshCw } from 'lucide-react';

interface ChartWidgetProps {
  config?: WidgetConfig;
  // some callers pass `widget` prop instead of `config`
  widget?: WidgetConfig;
}

export default function ChartWidget({ config, widget }: ChartWidgetProps) {
  const [data, setData] = useState<any[]>([]);
  const [preview, setPreview] = useState<unknown>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Support both `config` and `widget` prop names used across the codebase
  const cfg: WidgetConfig = config ?? widget ?? ({} as WidgetConfig);

  const {
    apiUrl = '',
    fields = [],
    refreshIntervalSeconds = 60,
  } = cfg as Partial<WidgetConfig>;

  // -----------------------------------------------------
  // Load & normalize API response
  // -----------------------------------------------------
  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const cacheKey = `${apiUrl}::${fields.join(',')}`;
      const json = await fetchWithCache(cacheKey, apiUrl, Math.max(refreshIntervalSeconds, 5));

      setPreview(json);

      const normalized = normalizeData(json);
      if (normalized.length === 0) {
        setError('No data available');
        setData([]);
        return;
      }
      // Some APIs (e.g. AlphaVantage) return time-series objects keyed by timestamp
      // e.g. { '2023-01-01': { '1. open': '123.45', ... }, ... }
      let chartData: any[] = normalized;

      // If normalized is a single object whose values are objects keyed by timestamps, convert
      if (
        normalized.length === 1 &&
        normalized[0] &&
        typeof normalized[0] === 'object' &&
        !Array.isArray(normalized[0])
      ) {
        const obj = normalized[0] as Record<string, any>;
        const keys = Object.keys(obj);
        const looksLikeTimeSeries = keys.length > 0 && keys.every((k) => {
          // ISO date or numeric timestamp
          return /\d{4}-\d{2}-\d{2}/.test(k) || /^\d+$/.test(k);
        }) && keys.every((k) => typeof obj[k] === 'object');

        if (looksLikeTimeSeries) {
          chartData = keys.map((k) => {
            const item = obj[k] || {};

            // Normalize keys like '1. open' -> 'open', '4. close' -> 'close'
            const out: Record<string, any> = {};
            for (const prop of Object.keys(item)) {
              const cleaned = prop.replace(/^\d+\.\s*/, '').replace(/\s+/g, '_').replace(/[^\w_]/g, '').toLowerCase();
              out[cleaned] = item[prop];
            }

            return { date: k, ...out };
          });
        }
      }

      // Map selected fields, else leave as-is for auto detection
      if (fields.length > 0) {
        chartData = chartData.map((item) => {
          const mapped: any = {};
          fields.forEach((path) => {
            const key = path.split('.').pop() || path;
            let val = getNestedValue(item, path);
            // Coerce numeric strings to numbers for plotting
            if (typeof val === 'string') {
              const numeric = val.replace(/,/g, '');
              if (!Number.isNaN(Number(numeric))) val = Number(numeric);
            }
            mapped[key] = val;
          });
          return mapped;
        });
      } else {
        // Also coerce any numeric-like string fields to numbers for plotting
        chartData = chartData.map((item) => {
          const out: any = {};
          for (const k of Object.keys(item)) {
            const v = item[k];
            if (typeof v === 'string') {
              const numeric = v.replace(/,/g, '');
              out[k] = !Number.isNaN(Number(numeric)) ? Number(numeric) : v;
            } else {
              out[k] = v;
            }
          }
          return out;
        });
      }

      setData(chartData.slice(0, 150)); // performance limit
    } catch (err: any) {
      const message =
        err instanceof FetchError
          ? err.message
          : err?.message || 'Failed to load chart data';
      setError(message);
      setData([]);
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
  // Loading state
  // -----------------------------------------------------
  if (loading && data.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-slate-400">
        <RefreshCw className="animate-spin w-6 h-6 mr-2" />
        Loading chart…
      </div>
    );
  }

  // -----------------------------------------------------
  // Error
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

  if (data.length === 0) {
    return (
      <div className="text-slate-400 flex items-center justify-center h-full">
        No chart data available.
      </div>
    );
  }

  // -----------------------------------------------------
  // Determine numeric fields to plot
  // -----------------------------------------------------
  const fieldsToPlot =
    fields.length > 0
      ? fields.map((f) => f.split('.').pop()!)
      : Object.keys(data[0] || {}).filter(
          (k) => typeof data[0][k] === 'number' && !isNaN(data[0][k])
        );

  const limitedFields = fieldsToPlot.slice(0, 3);

  if (limitedFields.length === 0) {
    return (
      <div className="text-slate-400 flex items-center justify-center h-full text-sm">
        No numeric fields to plot.  
        Configure fields in the widget settings.
      </div>
    );
  }

  // -----------------------------------------------------
  // Choose X-axis key
  // -----------------------------------------------------
  function inferXField(obj: any): string {
    if (!obj) return 'index';

    const keys = Object.keys(obj);

    const dateLike = keys.find((key) =>
      ['date', 'time', 'timestamp', 'updated', 'created'].some((t) =>
        key.toLowerCase().includes(t)
      )
    );

    return dateLike || 'index';
  }

  const xField = inferXField(data[0]);

  const chartData =
    xField === 'index'
      ? data.map((d, idx) => ({ ...d, index: idx }))
      : data;

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b'];

  // -----------------------------------------------------
  // Render chart
  // -----------------------------------------------------
  return (
    <div className="w-full h-full flex flex-col">
      <ResponsiveContainer width="100%" height={220}>
        <AreaChart data={chartData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
          <defs>
            {limitedFields.map((f, i) => (
              <linearGradient key={f} id={`color-${f}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={COLORS[i]} stopOpacity={0.3} />
                <stop offset="95%" stopColor={COLORS[i]} stopOpacity={0} />
              </linearGradient>
            ))}
          </defs>

          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />

          <XAxis
            dataKey={xField}
            tick={{ fill: '#94a3b8', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />

          <YAxis
            tick={{ fill: '#94a3b8', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />

          <Tooltip
            contentStyle={{
              backgroundColor: '#1e293b',
              border: '1px solid #334155',
              borderRadius: '6px',
              color: '#e2e8f0',
            }}
          />

          <Legend />

          {limitedFields.map((f, i) => (
            <Area
              key={f}
              type="monotone"
              dataKey={f}
              stroke={COLORS[i]}
              strokeWidth={2}
              fillOpacity={1}
              fill={`url(#color-${f})`}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
