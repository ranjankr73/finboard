'use client';

import { useEffect, useState } from 'react';
import { RefreshCw, X } from 'lucide-react';

export default function PerformanceWidget({ symbol, remove }: any) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchOverview = async () => {
    setLoading(true);
    const res = await fetch(`/api/proxy/overview?symbol=${symbol}`);
    const json = await res.json();
    setData(json);
    setLoading(false);
  };

  useEffect(() => {
    fetchOverview();
  }, [symbol]);

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      {/* Header */}
      <div className="flex justify-between mb-2">
        <h2 className="text-lg font-bold">{symbol} Performance</h2>
        <div className="flex gap-2">
          <button onClick={fetchOverview}>
            <RefreshCw size={16} className="text-slate-300 hover:text-white" />
          </button>
          <button onClick={remove}>
            <X size={16} className="text-red-400 hover:text-red-500" />
          </button>
        </div>
      </div>

      {/* Data Cards */}
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div className="bg-slate-700 p-3 rounded">
          <div className="text-slate-400">Market Cap</div>
          <div className="font-bold">${data.MarketCapitalization}</div>
        </div>

        <div className="bg-slate-700 p-3 rounded">
          <div className="text-slate-400">P/E Ratio</div>
          <div className="font-bold">{data.PERatio}</div>
        </div>

        <div className="bg-slate-700 p-3 rounded">
          <div className="text-slate-400">Profit Margin</div>
          <div className="font-bold">{data.ProfitMargin}</div>
        </div>

        <div className="bg-slate-700 p-3 rounded">
          <div className="text-slate-400">EPS</div>
          <div className="font-bold">{data.EPS}</div>
        </div>

        <div className="bg-slate-700 p-3 rounded">
          <div className="text-slate-400">ROE</div>
          <div className="font-bold">{data.ReturnOnEquityTTM}</div>
        </div>

        <div className="bg-slate-700 p-3 rounded">
          <div className="text-slate-400">Beta</div>
          <div className="font-bold">{data.Beta}</div>
        </div>
      </div>
    </div>
  );
}
