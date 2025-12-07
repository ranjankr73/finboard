'use client';
import React, { useState } from 'react';
import { WidgetConfig, useDashboardStore } from '../store/useDashboardStore';
import ChartWidget from './widgets/ChartWidget';
import TableWidget from './widgets/TableWidget';
import FinanceCard from './widgets/FinanceCard';
import WidgetConfigPanel from './widget-builder/WidgetConfigPanel';

export default function WidgetCard({ widget, onRemove }: { widget: WidgetConfig; onRemove?: () => void }) {
  const updateWidget = useDashboardStore((s) => s.updateWidget);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(widget.title);
  const [showConfig, setShowConfig] = useState(false);

  const handleSaveTitle = () => {
    if (editTitle.trim() && editTitle !== widget.title) {
      updateWidget(widget.id, { title: editTitle.trim() });
    }
    setIsEditing(false);
  };

  return (
    <div className="bg-slate-800 rounded-lg shadow-lg p-3 h-full flex flex-col border border-slate-700 hover:border-slate-600 transition">
      <div className="flex justify-between items-start mb-3 gap-2">
        <div className="flex-1 min-w-0">
          {isEditing ? (
            <input
              autoFocus
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              onBlur={handleSaveTitle}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSaveTitle();
                if (e.key === 'Escape') setIsEditing(false);
              }}
              className="w-full px-2 py-1 rounded bg-slate-700 text-slate-100 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm font-medium"
            />
          ) : (
            <>
              <div 
                className="font-semibold text-slate-100 truncate cursor-pointer hover:text-green-300 transition"
                onClick={() => setIsEditing(true)}
                title={widget.title}
              >
                {widget.title}
              </div>
              <div className="text-xs text-slate-400 truncate" title={widget.apiUrl}>
                {widget.apiUrl}
              </div>
              <div className="text-xs text-slate-500 mt-1">
                {widget.displayMode === 'chart' && '📊 Chart'}
                {widget.displayMode === 'table' && '📋 Table'}
                {widget.displayMode === 'card' && '💳 Card'}
                {' • '}
                Refresh: {widget.refreshIntervalSeconds}s
              </div>
            </>
          )}
        </div>
        
        <div className="flex gap-1">
          {!isEditing && (
            <>
              <button 
                onClick={() => setShowConfig(true)} 
                className="no-drag text-slate-400 hover:text-blue-400 transition p-1"
                title="Configure widget"
              >
                ⚙️
              </button>
              <button 
                onClick={() => setIsEditing(true)} 
                className="no-drag text-slate-400 hover:text-slate-200 transition p-1"
                title="Edit title"
              >
                ✏️
              </button>
            </>
          )}
          <button 
            onClick={() => onRemove && onRemove()} 
            className="no-drag text-slate-400 hover:text-red-400 transition p-1"
            title="Delete widget"
          >
            ✕
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-[150px] overflow-hidden">
        {widget.displayMode === 'chart' && <ChartWidget widget={widget} />}
        {widget.displayMode === 'table' && <TableWidget widget={widget} />}
        {widget.displayMode === 'card' && <FinanceCard widget={widget} />}
      </div>
      
      {showConfig && (
        <WidgetConfigPanel widget={widget} onClose={() => setShowConfig(false)} />
      )}
    </div>
  );
}
