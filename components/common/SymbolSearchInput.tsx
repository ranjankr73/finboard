'use client';

import { useState, useEffect } from 'react';
import { searchSymbols } from '@/lib/alphaSearch';

export default function SymbolSearchInput({
  onSelect,
}: {
  onSelect: (symbol: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);

  useEffect(() => {
    const timeout = setTimeout(async () => {
      if (query.length < 2) return setResults([]);
      const res = await searchSymbols(query);
      setResults(res);
    }, 300);

    return () => clearTimeout(timeout);
  }, [query]);

  return (
    <div className="relative">
      <input
        className="w-full p-2 rounded bg-slate-700 text-slate-100"
        placeholder="Search symbol (e.g., AAPL, TCS, RELIANCE)"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      {results.length > 0 && (
        <div className="absolute left-0 right-0 bg-slate-800 border border-slate-700 rounded mt-1 max-h-60 overflow-y-auto z-50">
          {results.map((r) => (
            <div
              key={r.symbol}
              onClick={() => {
                onSelect(r.symbol);
                setQuery('');
                setResults([]);
              }}
              className="p-2 hover:bg-slate-700 cursor-pointer text-sm"
            >
              <span className="font-semibold">{r.symbol}</span> — {r.name}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
