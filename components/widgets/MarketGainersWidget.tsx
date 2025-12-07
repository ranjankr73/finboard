'use client';

import { useEffect, useState } from 'react';
import { RefreshCw, X } from 'lucide-react';

export default function MarketGainersWidget({ remove }: any) {
  const [gainers, setGainers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchGainers = async () => {
    setLoading(true);
    const res = await fetch('/api/proxy/gainers');
    const json = await res.json();
    setGainers(json.top_gainers.slice(0, 10));
    setLoading(false);
  };

  useEffect(() => {
    fetchGainers();
  }, []);

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <div className="flex justify-between mb-2">
        <h2 className="text-lg font-bold">Market Gainers</h2>
        <div className="flex gap-2">
          <button onClick={fetchGainers}><RefreshCw size={16} /></button>
          <button onClick={remove}><X size={16} className="text-red-400" /></button>
        </div>
      </div>

      <div className="space-y-2">
        {gainers.map((g, idx) => (
          <div key={idx} className="bg-slate-700 p-3 rounded flex justify-between">
            <span className="font-bold">{g.ticker}</span>
            <span className="text-green-400">{g.change_percentage}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
