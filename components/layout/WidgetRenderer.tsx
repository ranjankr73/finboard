// /dashboard/WidgetRenderer.tsx

'use client';

import React from 'react';
import { WidgetConfig } from '@/store/useDashboardStore';

import ChartWidget from '@/components/widgets/ChartWidget';
import TableWidget from '@/components/widgets/TableWidget';
import FinanceCard from '@/components/widgets/FinanceCard';

/**
 * Central widget renderer.
 * Decides which widget component to render based on widget.displayMode.
 *
 * This is SOLID & scalable — easily extendable without modifying the switch logic.
 */
export default function WidgetRenderer({ widget }: { widget: WidgetConfig }) {
  switch (widget.displayMode) {
    case 'card':
      return <FinanceCard config={widget} />;

    case 'table':
      return <TableWidget config={widget} />;

    case 'chart':
      return <ChartWidget config={widget} />;

    default:
      return (
        <div className="bg-slate-800 p-4 rounded text-red-400">
          Unknown widget mode: {String(widget.displayMode)}
        </div>
      );
  }
}
