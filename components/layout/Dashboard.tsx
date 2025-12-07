"use client";

import React, { useState, useEffect } from "react";
import { useDashboardStore } from "../../store/useDashboardStore";
import { useModalStore } from "../../store/useModalStore";
import AddWidgetModal from "../widget-builder/AddWidgetModal";
import WidgetCard from "../WidgetCard";
import { Responsive, WidthProvider } from "react-grid-layout";
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";
import { dashboardTemplates, TemplateName } from "../../lib/dashboardTemplates";

const ResponsiveGrid = WidthProvider(Responsive);

export default function Dashboard() {
  const widgets = useDashboardStore((s) => s.widgets);
  const setWidgets = useDashboardStore((s) => s.setWidgets);
  const removeWidget = useDashboardStore((s) => s.removeWidget);
  const clearStore = useDashboardStore((s) => s.clear);

  const { openModal } = useModalStore();

  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => setIsMounted(true), []);

  if (!isMounted) return null; // prevents hydration mismatch

  // Convert widgets → grid layout
  const layout = (() => {
    const out: any[] = [];
    const safeNum = (v: any, fallback = 0) =>
      typeof v === "number" && Number.isFinite(v) ? v : fallback;

    for (const w of widgets) {
      const lw = w?.layout || {};
      const x = safeNum(lw.x, 0);
      const ww = safeNum(lw.w, 1);
      const hh = safeNum(lw.h, 1);

      let y: number;
      if (typeof lw.y === "number" && Number.isFinite(lw.y)) {
        y = lw.y;
      } else {
        // place at bottom of current layout
        const bottom = out.reduce((m, it) => Math.max(m, (it.y || 0) + (it.h || 0)), 0);
        y = bottom;
      }

      out.push({ i: w.id, x, y, w: ww, h: hh, static: false });
    }

    return out;
  })();

  function onLayoutChange(newLayout: any) {
    const updated = widgets.map((w) => {
      const l = newLayout.find((i: any) => i.i === w.id);
      return l
        ? {
            ...w,
            layout: {
              x: Number(l.x),
              y: Number(l.y),
              w: Number(l.w),
              h: Number(l.h),
            },
          }
        : w;
    });

    setWidgets(updated);
  }

  function handleExportConfig() {
    const text = JSON.stringify(widgets, null, 2);
    const blob = new Blob([text], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `finboard-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();

    URL.revokeObjectURL(url);
  }

  function handleImportConfig(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result as string);
        if (!Array.isArray(parsed)) {
          alert("Invalid configuration file");
          return;
        }
        setWidgets(parsed);
        alert(`Imported ${parsed.length} widget(s).`);
      } catch {
        alert("Failed to import configuration.");
      }
    };

    reader.readAsText(file);
    e.target.value = "";
  }

  function handleApplyTemplate(templateName: TemplateName) {
    if (widgets.length > 0 && !confirm("Replace current dashboard?")) return;
    setWidgets(dashboardTemplates[templateName]());
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-50">
      <div className="container mx-auto px-4 py-6">
        {/* Top Controls */}
        <div className="mb-6 flex flex-wrap gap-2">
          {/* Add Widget */}
          <button
            className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded font-medium transition flex items-center gap-2"
            onClick={openModal}
          >
            ✚ Add Widget
          </button>

          {/* Templates Dropdown */}
          <div className="relative group">
            <button className="bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded font-medium transition flex items-center gap-2">
              📋 Templates
            </button>

            <div className="absolute left-0 top-full mt-2 bg-slate-800 border border-slate-700 rounded-lg shadow-xl z-10 min-w-[200px] opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
              <button
                onClick={() => handleApplyTemplate("day-trader")}
                className="w-full text-left px-4 py-2 hover:bg-slate-700 transition text-sm"
              >
                📈 Day Trader
              </button>

              <button
                onClick={() => handleApplyTemplate("long-term-investor")}
                className="w-full text-left px-4 py-2 hover:bg-slate-700 transition text-sm"
              >
                💼 Long-term Investor
              </button>
            </div>
          </div>

          {/* Export */}
          <button
            className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded font-medium transition flex items-center gap-2"
            onClick={handleExportConfig}
            disabled={!widgets.length}
          >
            ⬇️ Export Config
          </button>

          {/* Import */}
          <label className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded font-medium transition cursor-pointer flex items-center gap-2">
            ⬆️ Import Config
            <input
              type="file"
              accept="application/json"
              className="hidden"
              onChange={handleImportConfig}
            />
          </label>

          {/* Clear All */}
          {widgets.length > 0 && (
            <button
              className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded font-medium transition text-white"
              onClick={() => {
                if (confirm("Clear all widgets? This cannot be undone.")) {
                  clearStore();
                }
              }}
            >
              🗑️ Clear All
            </button>
          )}
        </div>

        {/* Empty State */}
        {widgets.length === 0 ? (
          <div className="border-2 border-dashed border-slate-700 rounded-lg p-12 text-center">
            <div className="text-slate-400 mb-4">
              <div className="text-4xl mb-3">📊</div>
              <h3 className="text-lg font-semibold text-slate-300 mb-2">
                No widgets yet
              </h3>
              <p className="text-slate-500 mb-4">
                Start by adding your first widget
              </p>
            </div>

            <button
              className="bg-green-600 hover:bg-green-700 px-6 py-2 rounded font-medium transition inline-flex items-center gap-2"
              onClick={openModal}
            >
              ✚ Add First Widget
            </button>
          </div>
        ) : (
          <ResponsiveGrid
            className="layout"
            layouts={{ lg: layout }}
            breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 }}
            cols={{ lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 }}
            rowHeight={30}
            isDraggable
            isResizable
            containerPadding={[0, 0]}
            margin={[16, 16]}
            compactType="vertical"
              preventCollision={false}
              draggableCancel=".no-drag"
              onLayoutChange={onLayoutChange}
          >
            {widgets.map((w, idx) => {
              const lw = w?.layout || {};
              const find = layout.find((it) => it.i === w.id) || {};
              const dataGrid = {
                x: Number(lw.x ?? find.x ?? 0),
                y: Number(lw.y ?? find.y ?? 0),
                w: Number(lw.w ?? find.w ?? 1),
                h: Number(lw.h ?? find.h ?? 1),
              };

              return (
                <div key={w.id} data-grid={dataGrid}>
                  <WidgetCard widget={w} onRemove={() => removeWidget(w.id)} />
                </div>
              );
            })}
          </ResponsiveGrid>
        )}

        <AddWidgetModal />
      </div>
    </div>
  );
}
