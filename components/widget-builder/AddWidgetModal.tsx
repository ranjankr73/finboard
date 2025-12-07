"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { WidgetConfig, useDashboardStore } from "@/store/useDashboardStore";
import { useModalStore } from "@/store/useModalStore";
import { v4 as uuidv4 } from "uuid";
import { extractPaths } from "@/lib/jsonExplorer";
import { fetchWithCache, FetchError } from "@/lib/fetcher";
import FieldSelector from "@/components/widget-builder/FieldSelector";
import JSONPreview from "@/components/widget-builder/JSONPreview";
import SymbolSearchInput from "@/components/common/SymbolSearchInput";

type DisplayMode = "card" | "table" | "chart";

export default function AddWidgetModal() {
    const { isOpen, closeModal } = useModalStore();
    const addWidget = useDashboardStore((s) => s.addWidget);

    const [title, setTitle] = useState("");
    const [apiUrl, setApiUrl] = useState("");
    const [refreshInterval, setRefreshInterval] = useState(30);
    const [displayMode, setDisplayMode] = useState<DisplayMode>("card");

    const [paths, setPaths] = useState<string[]>([]);
    const [selectedPaths, setSelectedPaths] = useState<string[]>([]);

    const [isTesting, setIsTesting] = useState(false);
    const [testError, setTestError] = useState<string | null>(null);
    const hasFields = paths.length > 0;
    const [previewData, setPreviewData] = useState<unknown>(null);

    // -----------------------------------------------------
    // ESC → close modal
    // -----------------------------------------------------
    useEffect(() => {
        function onEsc(e: KeyboardEvent) {
            if (e.key === "Escape") closeModal();
        }
        if (isOpen) document.addEventListener("keydown", onEsc);
        return () => document.removeEventListener("keydown", onEsc);
    }, [isOpen, closeModal]);

    // -----------------------------------------------------
    // API test handler
    // -----------------------------------------------------
    const handleTestApi = useCallback(async () => {
        if (!apiUrl.trim()) {
            setTestError("Please provide a valid API URL.");
            return;
        }

        setIsTesting(true);
        setTestError(null);
        setPaths([]);

        try {
            const data = await fetchWithCache(apiUrl, apiUrl, 5);
            setPreviewData(data);
            const extracted = extractPaths(data);

            if (extracted.length === 0) {
                setPaths(["(no fields discovered)"]);
            } else {
                setPaths(extracted.slice(0, 200)); // limit for performance
            }
        } catch (err: any) {
            const message =
                err instanceof FetchError
                    ? err.message
                    : err?.message ||
                      "Unexpected error while fetching the API.";
            setTestError(message);
        } finally {
            setIsTesting(false);
        }
    }, [apiUrl]);

    // -----------------------------------------------------
    // Add widget
    // -----------------------------------------------------
    const handleAddWidget = useCallback(() => {
        if (!title.trim() || !apiUrl.trim()) {
            setTestError("Both title and API URL are required.");
            return;
        }

        const config: WidgetConfig = {
            id: uuidv4(),
            title: title.trim(),
            apiUrl: apiUrl.trim(),
            displayMode,
            refreshIntervalSeconds: Math.max(5, refreshInterval),
            fields: selectedPaths,
            layout: { x: 0, y: 9999, w: 4, h: 6 },
        };

        addWidget(config);
        closeModal();

        // reset
        setTitle("");
        setApiUrl("");
        setPaths([]);
        setSelectedPaths([]);
        setRefreshInterval(30);
        setTestError(null);
    }, [
        title,
        apiUrl,
        displayMode,
        refreshInterval,
        selectedPaths,
        addWidget,
        closeModal,
    ]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[999] flex items-center justify-center p-4">
            <div className="bg-slate-900 w-full max-w-2xl rounded-xl shadow-2xl p-6 border border-slate-700 animate-fadeIn max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <h2 className="text-xl font-semibold text-green-400 mb-4">
                    Add New Widget
                </h2>

                {/* Form */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                    {/* Title */}
                    <div>
                        <label className="text-sm font-medium text-slate-300">
                            Widget Name
                        </label>
                        <input
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="e.g., Bitcoin Price Tracker"
                            className="mt-1 w-full rounded bg-slate-800 p-2 text-slate-100 focus:ring-2 focus:ring-green-500 outline-none"
                        />
                    </div>

                    {/* Display Mode */}
                    <div>
                        <label className="text-sm font-medium text-slate-300">
                            Display Mode
                        </label>
                        <select
                            value={displayMode}
                            onChange={(e) =>
                                setDisplayMode(e.target.value as DisplayMode)
                            }
                            className="mt-1 w-full rounded bg-slate-800 p-2 text-slate-100 focus:ring-2 focus:ring-green-500"
                        >
                            <option value="card">Card</option>
                            <option value="table">Table</option>
                            <option value="chart">Chart</option>
                        </select>
                    </div>
                </div>

                {/* Symbol Search */}
                <SymbolSearchInput
                    onSelect={(symbol) => {
                        setTitle(symbol + " Widget");
                        setApiUrl(
                            `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=demo`
                        );
                    }}
                />
                
                {/* API URL */}
                <div className="mb-4">
                    <label className="text-sm font-medium text-slate-300">
                        API URL
                    </label>
                    <input
                        value={apiUrl}
                        onChange={(e) => setApiUrl(e.target.value)}
                        placeholder="https://api.example.com/data"
                        className="mt-1 w-full rounded bg-slate-800 p-2 text-slate-100 focus:ring-2 focus:ring-green-500 outline-none"
                    />
                </div>

                {/* Test button */}
                <div className="flex items-center gap-3 mb-4">
                    <button
                        onClick={handleTestApi}
                        disabled={!apiUrl || isTesting}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed rounded transition"
                    >
                        {isTesting ? "Testing..." : "Test API"}
                    </button>

                    {testError && (
                        <p className="text-red-400 text-sm">{testError}</p>
                    )}
                </div>

                {/* JSON Preview */}
                <JSONPreview
                    data={previewData}
                    isLoading={isTesting}
                    error={testError}
                />

                {/* Refresh Interval */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                    <div>
                        <label className="text-sm font-medium text-slate-300">
                            Refresh Interval
                        </label>
                        <input
                            type="number"
                            min={5}
                            value={refreshInterval}
                            onChange={(e) =>
                                setRefreshInterval(Number(e.target.value))
                            }
                            className="mt-1 w-full rounded bg-slate-800 p-2 text-slate-100"
                        />
                        <p className="text-xs text-slate-500 mt-1">
                            Minimum 5 seconds
                        </p>
                    </div>

                    <div>
                        <label className="text-sm font-medium text-slate-300">
                            Selected Fields
                        </label>
                        <p className="mt-1 text-slate-400 text-sm">
                            {selectedPaths.length} field
                            {selectedPaths.length !== 1 ? "s" : ""} selected
                        </p>
                    </div>
                </div>

                {/* Field Selector */}
                {hasFields ? (
                    <div className="mb-6">
                        <label className="text-sm font-medium text-slate-300 mb-1 block">
                            Select Fields to Display
                        </label>

                        <div className="h-48 overflow-y-auto bg-slate-800 border border-slate-700 rounded p-3">
                            {paths.length > 0 ? (
                                <div className="mb-6">
                                    <FieldSelector
                                        availableFields={paths}
                                        selectedFields={selectedPaths}
                                        onChange={setSelectedPaths}
                                    />
                                </div>
                            ) : (
                                <div className="mb-6 p-4 rounded bg-slate-800 border border-slate-700 text-slate-400 text-sm">
                                    Click “Test API” to load available fields.
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="mb-6 p-4 rounded bg-slate-800 border border-slate-700 text-slate-400 text-sm">
                        Click “Test API” to load available fields.
                    </div>
                )}

                {/* Footer */}
                <div className="flex justify-end gap-3">
                    <button
                        onClick={closeModal}
                        className="px-4 py-2 rounded bg-slate-700 hover:bg-slate-600 transition"
                    >
                        Cancel
                    </button>

                    <button
                        onClick={handleAddWidget}
                        disabled={!title.trim() || !apiUrl.trim()}
                        className="px-4 py-2 rounded bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                    >
                        Add Widget
                    </button>
                </div>
            </div>
        </div>
    );
}
