'use client';

import { useEffect, useState } from 'react';
import { RefreshCw, X } from 'lucide-react';

export default function FinancialWidget({ symbol, remove }: any) {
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
      <div className="flex justify-between mb-2">
        <h2 className="text-lg font-bold">{symbol} Financials</h2>
        <div className="flex gap-2">
          <button onClick={fetchOverview}><RefreshCw size={16} className="text-slate-300" /></button>
          <button onClick={remove}><X size={16} className="text-red-400" /></button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 text-sm">
        <div className="bg-slate-700 p-3 rounded">
          <div className="text-slate-400">Revenue TTM</div>
          <div className="font-bold">${data.RevenueTTM}</div>
        </div>

        <div className="bg-slate-700 p-3 rounded">
          <div className="text-slate-400">Gross Profit</div>
          <div className="font-bold">${data.GrossProfitTTM}</div>
        </div>

        <div className="bg-slate-700 p-3 rounded">
          <div className="text-slate-400">Operating Margin</div>
          <div className="font-bold">{data.OperatingMarginTTM}</div>
        </div>

        <div className="bg-slate-700 p-3 rounded">
          <div className="text-slate-400">Forward PE</div>
          <div className="font-bold">{data.ForwardPE}</div>
        </div>

        <div className="bg-slate-700 p-3 rounded">
          <div className="text-slate-400">EBITDA</div>
          <div className="font-bold">${data.EBITDA}</div>
        </div>

        <div className="bg-slate-700 p-3 rounded">
          <div className="text-slate-400">Analyst Rating</div>
          <div className="font-bold">{data.AnalystRatingBuy} Buy</div>
        </div>
      </div>
    </div>
  );
}
