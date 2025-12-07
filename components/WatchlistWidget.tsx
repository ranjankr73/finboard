'use client';

import { useState, useEffect } from 'react';
import { useWatchlistStore } from '@/store/useWatchlistStore';
import { parseStockData } from '@/utils/stockUtils';
import { Plus, X, TrendingUp, TrendingDown, Search } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer, YAxis } from 'recharts';

// --- Sub-Component: Single Watchlist Row ---
const WatchlistRow = ({ symbol, onRemove }: { symbol: string; onRemove: () => void }) => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let mounted = true;
    const fetchData = async () => {
      try {
        // Fetch daily data for sparkline trend
        const res = await fetch(`/api/proxy/stock?symbol=${symbol}&range=daily`);
        const json = await res.json();

        if (!res.ok || json.error) throw new Error();
        if (!mounted) return;

        const cleanData = parseStockData(json);
        // Keep only last 20 points for the mini chart
        setData(cleanData.slice(-20));
        setError(false);
      } catch (err) {
        if (mounted) setError(true);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchData();
    return () => {
      mounted = false;
    };
  }, [symbol]);

  // Financial Calculations
  const latest = data[data.length - 1];
  const previous = data[data.length - 2];
  const price = latest?.close || 0;
  const change = latest && previous ? latest.close - previous.close : 0;
  const percent = latest && previous ? (change / previous.close) * 100 : 0;
  const isPositive = change >= 0;

  return (
    <div className="group flex items-center justify-between p-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors border-b border-slate-100 dark:border-slate-800 last:border-0 h-16">
      {/* 1. Symbol Info */}
      <div className="w-20">
        <div className="font-bold text-slate-800 dark:text-slate-200 text-sm">{symbol}</div>
        <div className="text-[10px] text-slate-400 font-medium">USD</div>
      </div>

      {/* 2. Sparkline (Mini Chart) */}
      <div className="flex-1 h-full max-w-[100px] mx-2 hidden sm:block pt-2">
        {loading ? (
          <div className="h-1 bg-slate-200 dark:bg-slate-700 rounded w-full mt-4 animate-pulse" />
        ) : error ? (
          <div className="text-[10px] text-red-400 text-center mt-3">--</div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id={`grad-${symbol}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={isPositive ? '#22c55e' : '#ef4444'} stopOpacity={0.3} />
                  <stop offset="100%" stopColor={isPositive ? '#22c55e' : '#ef4444'} stopOpacity={0} />
                </linearGradient>
              </defs>
              <YAxis domain={['dataMin', 'dataMax']} hide />
              <Area
                type="monotone"
                dataKey="close"
                stroke={isPositive ? '#22c55e' : '#ef4444'}
                strokeWidth={1.5}
                fill={`url(#grad-${symbol})`}
                isAnimationActive={false} // Disable animation for list performance
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* 3. Price & Percent */}
      <div className="text-right w-24">
        {loading ? (
          <div className="space-y-1 flex flex-col items-end">
            <div className="h-3 w-12 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
            <div className="h-2 w-8 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
          </div>
        ) : error ? (
          <span className="text-xs text-slate-400">Unavailable</span>
        ) : (
          <>
            <div className="font-mono text-sm font-medium text-slate-900 dark:text-slate-100">
              {price.toFixed(2)}
            </div>
            <div
              className={`text-[10px] flex items-center justify-end gap-1 ${
                isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
              }`}
            >
              {isPositive ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
              {Math.abs(percent).toFixed(2)}%
            </div>
          </>
        )}
      </div>

      {/* 4. Delete Button (Shows on Hover) */}
      <button
        onClick={onRemove}
        className="ml-2 p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded opacity-0 group-hover:opacity-100 transition-all"
        title="Remove stock"
      >
        <X size={14} />
      </button>
    </div>
  );
};

// --- Main Container ---
export default function WatchlistWidget() {
  const { symbols, addSymbol, removeSymbol } = useWatchlistStore();
  const [input, setInput] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      addSymbol(input);
      setInput('');
      // Keep expanded if they want to add multiple
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col h-[400px] overflow-hidden w-full">
      
      {/* Header */}
      <div className="p-3 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-950/50">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2">
          Watchlist
          <span className="bg-slate-200 dark:bg-slate-800 text-[10px] px-1.5 py-0.5 rounded-full text-slate-500">
            {symbols.length}
          </span>
        </h3>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className={`p-1.5 rounded-md transition-all ${
            isExpanded
              ? 'bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-white'
              : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500'
          }`}
        >
          {isExpanded ? <X size={16} /> : <Plus size={16} />}
        </button>
      </div>

      {/* Add Stock Form */}
      <div
        className={`transition-all duration-300 ease-in-out overflow-hidden bg-slate-50 dark:bg-slate-950/30 ${
          isExpanded ? 'max-h-14 border-b border-slate-100 dark:border-slate-800' : 'max-h-0'
        }`}
      >
        <form onSubmit={handleSubmit} className="p-2 flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" size={12} />
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Symbol (e.g. NVDA)"
              className="w-full pl-8 pr-2 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md outline-none focus:ring-1 focus:ring-blue-500 uppercase"
              autoFocus={isExpanded}
            />
          </div>
          <button
            type="submit"
            disabled={!input}
            className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-md disabled:opacity-50 transition-colors"
          >
            Add
          </button>
        </form>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden custom-scrollbar">
        {symbols.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 p-6 text-center">
            <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-full mb-3">
              <TrendingUp size={20} />
            </div>
            <p className="text-sm font-medium">No stocks watched</p>
            <p className="text-xs opacity-70 mt-1">Add symbols to track performance</p>
          </div>
        ) : (
          symbols.map((symbol) => (
            <WatchlistRow 
              key={symbol} 
              symbol={symbol} 
              onRemove={() => removeSymbol(symbol)} 
            />
          ))
        )}
      </div>
    </div>
  );
}