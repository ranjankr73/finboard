'use client';

import React, { useMemo, useState } from 'react';
import { WidthProvider, Responsive, Layouts, Layout } from 'react-grid-layout';
import { useDashboardStore, WidgetConfig } from '@/store/useDashboardStore';
import WidgetRenderer from './WidgetRenderer';
import WidgetConfigPanel from '@/components/widget-builder/WidgetConfigPanel';
import { X, Settings } from 'lucide-react';

import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';

const ResponsiveGridLayout = WidthProvider(Responsive);

const DEFAULT_COLS = { lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 };

export default function DashboardGrid() {
  const widgets = useDashboardStore((s) => s.widgets);
  const updateWidget = useDashboardStore((s) => s.updateWidget);
  const removeWidget = useDashboardStore((s) => s.removeWidget);

  const [editingWidget, setEditingWidget] = useState<WidgetConfig | null>(null);

  // Build layouts from widget.layout
  const layouts: Layouts = useMemo(() => {
    const base: Layout[] = widgets.map((w) => ({
      i: w.id,
      x: w.layout?.x ?? 0,
      y: w.layout?.y ?? 0,
      w: w.layout?.w ?? 4,
      h: w.layout?.h ?? 6,
      minW: 3,
      minH: 3,
    }));

    return {
      lg: base,
      md: base,
      sm: base,
      xs: base,
      xxs: base,
    };
  }, [widgets]);

  const handleLayoutChange = (currentLayout: Layout[]) => {
    currentLayout.forEach((item) => {
      const widget = widgets.find((w) => w.id === item.i);
      if (!widget) return;

      const nextLayout = {
        x: item.x,
        y: item.y,
        w: item.w,
        h: item.h,
      };

      // Only update if layout actually changed
      if (
        !widget.layout ||
        widget.layout.x !== nextLayout.x ||
        widget.layout.y !== nextLayout.y ||
        widget.layout.w !== nextLayout.w ||
        widget.layout.h !== nextLayout.h
      ) {
        updateWidget(widget.id, { layout: nextLayout });
      }
    });
  };

  const openEdit = (widget: WidgetConfig) => setEditingWidget(widget);
  const closeEdit = () => setEditingWidget(null);

  if (!widgets || widgets.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-slate-400">
        <p className="mb-2 text-sm">No widgets yet.</p>
        <p className="text-xs text-slate-500">
          Click “Add Widget” to start building your dashboard.
        </p>
      </div>
    );
  }

  return (
    <>
      <ResponsiveGridLayout
        className="layout"
        layouts={layouts}
        cols={DEFAULT_COLS}
        rowHeight={30}
        margin={[16, 16]}
        containerPadding={[0, 0]}
        onLayoutChange={handleLayoutChange}
        draggableHandle=".widget-drag-handle"
      >
        {widgets.map((widget) => (
          <div key={widget.id}>
            <div className="h-full bg-slate-900 border border-slate-700 rounded-xl shadow-sm flex flex-col overflow-hidden">
              {/* Header */}
              <div className="flex items-center justify-between px-3 py-2 border-b border-slate-700 bg-slate-900/80">
                <div className="flex items-center gap-2">
                  <span className="widget-drag-handle cursor-move text-slate-500 hover:text-slate-300 text-xs uppercase tracking-wide">
                    ⋮⋮
                  </span>
                  <h3 className="text-sm font-medium text-slate-100 truncate">
                    {widget.title}
                  </h3>
                </div>

                <div className="flex items-center gap-2 text-slate-400">
                  <span className="text-[10px] uppercase tracking-wide px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700">
                    {widget.displayMode}
                  </span>

                  <button
                    onClick={() => openEdit(widget)}
                    className="p-1 rounded hover:bg-slate-800 transition"
                    aria-label="Edit widget"
                  >
                    <Settings className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => removeWidget(widget.id)}
                    className="p-1 rounded hover:bg-red-900/30 text-red-400 transition"
                    aria-label="Remove widget"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Body */}
              <div className="flex-1 p-3 min-h-[180px]">
                <WidgetRenderer widget={widget} />
              </div>
            </div>
          </div>
        ))}
      </ResponsiveGridLayout>

      {/* Edit panel */}
      {editingWidget && (
        <WidgetConfigPanel widget={editingWidget} onClose={closeEdit} />
      )}
    </>
  );
}
