'use client';

import React, { useMemo, useState } from 'react';

export interface FieldSelectorProps {
  /** All discovered field paths from the API response */
  availableFields: string[];
  /** Currently selected field paths */
  selectedFields: string[];
  /** Called whenever the selection changes */
  onChange: (nextSelected: string[]) => void;
}

/**
 * Heuristic: treat paths that look like `data.items[0].price`
 * or `data.items.0.price` as "array" fields for table-centric views.
 */
const looksLikeArrayPath = (path: string) =>
  /\[\d+\]/.test(path) || /\.\d+\b/.test(path);

const FieldSelector: React.FC<FieldSelectorProps> = ({
  availableFields,
  selectedFields,
  onChange,
}) => {
  const [search, setSearch] = useState('');
  const [showArraysOnly, setShowArraysOnly] = useState(false);

  const filteredAvailable = useMemo(() => {
    const q = search.trim().toLowerCase();

    return availableFields
      .filter((field) => !selectedFields.includes(field))
      .filter((field) => (q ? field.toLowerCase().includes(q) : true))
      .filter((field) => (showArraysOnly ? looksLikeArrayPath(field) : true));
  }, [availableFields, selectedFields, search, showArraysOnly]);

  const handleAdd = (field: string) => {
    if (selectedFields.includes(field)) return;
    onChange([...selectedFields, field]);
  };

  const handleRemove = (field: string) => {
    onChange(selectedFields.filter((f) => f !== field));
  };

  const handleClearAll = () => {
    onChange([]);
  };

  return (
    <div className="space-y-3">
      {/* Search + filter */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex-1">
          <label className="block text-sm font-medium text-slate-300 mb-1">
            Search Fields
          </label>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search for fields..."
            className="w-full rounded bg-slate-800 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>

        <label className="flex items-center gap-2 text-xs text-slate-400 mt-1 sm:mt-5 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={showArraysOnly}
            onChange={(e) => setShowArraysOnly(e.target.checked)}
            className="h-4 w-4 cursor-pointer"
          />
          Show arrays only (for table view)
        </label>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Available fields */}
        <div className="flex flex-col">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm font-medium text-slate-300">
              Available Fields
            </span>
            <span className="text-xs text-slate-500">
              {filteredAvailable.length} item
              {filteredAvailable.length !== 1 ? 's' : ''}
            </span>
          </div>

          <div className="h-48 overflow-y-auto rounded border border-slate-700 bg-slate-900/80 text-xs">
            {filteredAvailable.length === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-500">
                No fields match your filter.
              </div>
            ) : (
              <ul className="divide-y divide-slate-800">
                {filteredAvailable.map((field) => (
                  <li
                    key={field}
                    className="flex items-center justify-between gap-2 px-3 py-1.5 hover:bg-slate-800/80"
                  >
                    <span className="font-mono text-[11px] text-slate-200 truncate">
                      {field}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleAdd(field)}
                      className="text-xs px-2 py-1 rounded bg-slate-700 hover:bg-slate-600 transition-colors"
                    >
                      +
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Selected fields */}
        <div className="flex flex-col">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm font-medium text-slate-300">
              Selected Fields
            </span>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">
                {selectedFields.length} selected
              </span>
              {selectedFields.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="text-xs text-slate-400 hover:text-red-400"
                >
                  Clear all
                </button>
              )}
            </div>
          </div>

          <div className="h-48 overflow-y-auto rounded border border-slate-700 bg-slate-900/80 text-xs">
            {selectedFields.length === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-500">
                No fields selected yet.
              </div>
            ) : (
              <ul className="divide-y divide-slate-800">
                {selectedFields.map((field) => (
                  <li
                    key={field}
                    className="flex items-center justify-between gap-2 px-3 py-1.5"
                  >
                    <span className="font-mono text-[11px] text-slate-200 truncate">
                      {field}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemove(field)}
                      className="text-xs px-2 py-1 rounded bg-slate-700 hover:bg-red-600 hover:text-white transition-colors"
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FieldSelector;
