'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { WidgetConfig, useDashboardStore } from '@/store/useDashboardStore';
import { fetchWithCache, FetchError } from '@/lib/fetcher';
import { extractPaths } from '@/lib/jsonExplorer';
import FieldSelector from '@/components/widget-builder/FieldSelector';
import JSONPreview from '@/components/widget-builder/JSONPreview';
import { X } from 'lucide-react';

interface WidgetConfigPanelProps {
  widget: WidgetConfig;
  onClose: () => void;
}

type DisplayMode = 'card' | 'table' | 'chart';

export default function WidgetConfigPanel({ widget, onClose }: WidgetConfigPanelProps) {
  const updateWidget = useDashboardStore((s) => s.updateWidget);

  const [title, setTitle] = useState(widget.title);
  const [apiUrl, setApiUrl] = useState(widget.apiUrl);
  const [displayMode, setDisplayMode] = useState<DisplayMode>(widget.displayMode);
  const [refreshInterval, setRefreshInterval] = useState(widget.refreshIntervalSeconds);

  const [paths, setPaths] = useState<string[]>([]);
  const [selectedPaths, setSelectedPaths] = useState<string[]>(widget.fields);

  const [previewData, setPreviewData] = useState<unknown>(null);
  const [testing, setTesting] = useState(false);
  const [testError, setTestError] = useState<string | null>(null);

  // -----------------------------------------------------
  // ESC → close panel
  // -----------------------------------------------------
  useEffect(() => {
    function onEsc(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onEsc);
    return () => document.removeEventListener('keydown', onEsc);
  }, [onClose]);

  // -----------------------------------------------------
  // Load sample paths when editing existing widget
  // -----------------------------------------------------
  useEffect(() => {
    if (widget.apiUrl) loadSamplePaths();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // -----------------------------------------------------
  // Fetch API → extract fields → preview JSON
  // -----------------------------------------------------
  const loadSamplePaths = useCallback(async () => {
    if (!apiUrl.trim()) return;

    setTesting(true);
    setTestError(null);
    setPaths([]);
    setPreviewData(null);

    try {
      const json = await fetchWithCache(apiUrl, apiUrl, 5);
      setPreviewData(json);

      const extracted = extractPaths(json);
      if (extracted.length === 0) {
        setPaths(['(no fields discovered)']);
      } else {
        setPaths(extracted.slice(0, 200));
      }
    } catch (err: any) {
      const message =
        err instanceof FetchError ? err.message : err?.message || 'Failed to fetch API';
      setTestError(message);
    } finally {
      setTesting(false);
    }
  }, [apiUrl]);

  const handleTestApi = useCallback(async () => {
    await loadSamplePaths();
  }, [loadSamplePaths]);

  // -----------------------------------------------------
  // Save updated widget
  // -----------------------------------------------------
  const handleSave = useCallback(() => {
    if (!title.trim() || !apiUrl.trim()) {
      setTestError('Please fill in title and API URL.');
      return;
    }

    updateWidget(widget.id, {
      title: title.trim(),
      apiUrl: apiUrl.trim(),
      displayMode,
      refreshIntervalSeconds: Math.max(5, refreshInterval),
      fields: selectedPaths,
    });

    onClose();
  }, [
    title,
    apiUrl,
    displayMode,
    refreshInterval,
    selectedPaths,
    updateWidget,
    widget.id,
    onClose,
  ]);

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[999] flex items-center justify-center p-4">
      <div className="bg-slate-900 w-full max-w-2xl rounded-xl shadow-2xl p-6 border border-slate-700 max-h-[90vh] overflow-y-auto">

        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-semibold text-green-400">Edit Widget</h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="text-sm font-medium text-slate-300">Widget Name</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Market Overview"
              className="mt-1 w-full p-2 rounded bg-slate-800 text-slate-100 focus:ring-2 focus:ring-green-500 outline-none"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-slate-300">Widget Type</label>
            <select
              value={displayMode}
              onChange={(e) => setDisplayMode(e.target.value as DisplayMode)}
              className="mt-1 w-full p-2 rounded bg-slate-800 text-slate-100 focus:ring-2 focus:ring-green-500"
            >
              <option value="card">Card</option>
              <option value="table">Table</option>
              <option value="chart">Chart</option>
            </select>
          </div>
        </div>

        {/* API URL */}
        <div className="mb-4">
          <label className="text-sm font-medium text-slate-300">API URL</label>
          <input
            value={apiUrl}
            onChange={(e) => setApiUrl(e.target.value)}
            placeholder="https://api.example.com/data"
            className="mt-1 w-full p-2 rounded bg-slate-800 text-slate-100 focus:ring-2 focus:ring-green-500 outline-none"
          />
        </div>

        {/* Test API */}
        <div className="flex items-center gap-3 mb-4">
          <button
            onClick={handleTestApi}
            disabled={!apiUrl || testing}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {testing ? 'Testing...' : 'Test API'}
          </button>

          {testError && <p className="text-red-400 text-sm">{testError}</p>}
        </div>

        {/* JSON Preview */}
        <JSONPreview data={previewData} isLoading={testing} error={testError} />

        {/* Refresh Interval */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6 mb-4">
          <div>
            <label className="text-sm font-medium text-slate-300">Refresh Interval</label>
            <input
              type="number"
              min={5}
              value={refreshInterval}
              onChange={(e) => setRefreshInterval(Number(e.target.value))}
              className="mt-1 w-full p-2 rounded bg-slate-800 text-slate-100"
            />
            <p className="text-xs text-slate-500 mt-1">Minimum 5 seconds</p>
          </div>

          <div>
            <label className="text-sm font-medium text-slate-300">Selected Fields</label>
            <p className="mt-1 text-slate-400 text-sm">
              {selectedPaths.length} selected
            </p>
          </div>
        </div>

        {/* Field Selector */}
        {paths.length > 0 ? (
          <FieldSelector
            availableFields={paths}
            selectedFields={selectedPaths}
            onChange={setSelectedPaths}
          />
        ) : (
          <div className="mt-4 p-4 rounded bg-slate-800 border border-slate-700 text-slate-400 text-sm">
            Test the API to load fields.
          </div>
        )}

        {/* Footer */}
        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded bg-slate-700 hover:bg-slate-600 transition"
          >
            Cancel
          </button>

          <button
            onClick={handleSave}
            disabled={!title.trim() || !apiUrl.trim()}
            className="px-4 py-2 rounded bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}
