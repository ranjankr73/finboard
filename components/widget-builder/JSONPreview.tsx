'use client';

import React, { useMemo, useState } from 'react';

type JSONValue = string | number | boolean | null | JSONObject | JSONArray;
interface JSONObject {
  [key: string]: JSONValue;
}
interface JSONArray extends Array<JSONValue> {}

interface JSONPreviewProps {
  /** Parsed JSON data from API response */
  data: unknown;
  /** Optional loading flag */
  isLoading?: boolean;
  /** Optional error message */
  error?: string | null;
  /** Max height in pixels for the preview container */
  maxHeight?: number;
}

const MAX_DEPTH = 4;
const MAX_ITEMS_PER_LEVEL = 40;

const isPlainObject = (value: unknown): value is JSONObject =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isArray = (value: unknown): value is JSONArray => Array.isArray(value);

const PrimitiveBadge: React.FC<{ value: Exclude<JSONValue, JSONObject | JSONArray> }> = ({
  value,
}) => {
  const type = typeof value;
  const label =
    value === null ? 'null' : type === 'string' ? `"${value.toString()}"` : String(value);

  return (
    <span className="px-1.5 py-0.5 rounded bg-slate-800 text-[11px] text-slate-100 font-mono">
      {label}
    </span>
  );
};

interface NodeProps {
  k?: string | number;
  value: JSONValue;
  depth: number;
}

const JSONNode: React.FC<NodeProps> = ({ k, value, depth }) => {
  const [collapsed, setCollapsed] = useState(depth >= 1); // collapse deeper nodes by default

  const keyLabel =
    typeof k === 'number' ? `[${k}]` : k !== undefined ? k : undefined;

  if (depth > MAX_DEPTH) {
    return (
      <div className="pl-4 text-[11px] text-slate-500 font-mono">
        {keyLabel && <span className="mr-1 text-slate-400">{keyLabel}:</span>}
        <span>… (depth limit reached)</span>
      </div>
    );
  }

  if (!isPlainObject(value) && !isArray(value)) {
    return (
      <div className="pl-4 text-[11px] text-slate-300 font-mono flex items-center gap-1">
        {keyLabel && <span className="text-slate-400">{keyLabel}:</span>}
        <PrimitiveBadge value={value} />
      </div>
    );
  }

  const entries = isArray(value)
    ? value.slice(0, MAX_ITEMS_PER_LEVEL).map((v, idx) => [idx, v] as const)
    : Object.entries(value).slice(0, MAX_ITEMS_PER_LEVEL);

  const truncated =
    (isArray(value) ? value.length : Object.keys(value).length) >
    MAX_ITEMS_PER_LEVEL;

  const summary = isArray(value)
    ? `Array(${value.length})`
    : `Object(${Object.keys(value).length})`;

  return (
    <div className="pl-3 text-[11px] font-mono">
      <button
        type="button"
        onClick={() => setCollapsed((c) => !c)}
        className="inline-flex items-center gap-1 text-slate-300 hover:text-slate-100"
      >
        <span className="text-xs">{collapsed ? '▸' : '▾'}</span>
        {keyLabel && <span className="text-slate-400">{keyLabel}:</span>}
        <span className="text-emerald-300">{summary}</span>
      </button>

      {!collapsed && (
        <div className="mt-1 border-l border-slate-700">
          {entries.map(([childKey, childValue]) => (
            <JSONNode
              key={String(childKey)}
              k={childKey}
              value={childValue ?? null}
              depth={depth + 1}
            />
          ))}
          {truncated && (
            <div className="pl-4 text-slate-500 mt-1">
              … ({(isArray(value) ? value.length : Object.keys(value).length) -
                MAX_ITEMS_PER_LEVEL}{' '}
              more items)
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const safeStringify = (value: unknown) => {
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return '// Unable to stringify payload';
  }
};

const JSONPreview: React.FC<JSONPreviewProps> = ({
  data,
  isLoading = false,
  error = null,
  maxHeight = 260,
}) => {
  const [mode, setMode] = useState<'tree' | 'raw'>('tree');

  const normalized: JSONValue | null = useMemo(() => {
    if (data === null || data === undefined) return null;
    if (isPlainObject(data) || isArray(data) || typeof data !== 'object') {
      return data as JSONValue;
    }
    // If it's something weird like a class instance, best effort
    try {
      return JSON.parse(JSON.stringify(data)) as JSONValue;
    } catch {
      return null;
    }
  }, [data]);

  return (
    <div className="mt-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-slate-300">
          API Response Preview
        </span>

        <div className="flex items-center gap-1 rounded bg-slate-900 p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setMode('tree')}
            className={`px-2 py-1 rounded ${
              mode === 'tree'
                ? 'bg-slate-700 text-slate-50'
                : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            Tree
          </button>
          <button
            type="button"
            onClick={() => setMode('raw')}
            className={`px-2 py-1 rounded ${
              mode === 'raw'
                ? 'bg-slate-700 text-slate-50'
                : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            Raw JSON
          </button>
        </div>
      </div>

      <div
        className="rounded border border-slate-700 bg-slate-900/80 text-xs font-mono text-slate-200 overflow-auto"
        style={{ maxHeight }}
      >
        {isLoading && (
          <div className="p-3 text-slate-400">Loading response…</div>
        )}

        {!isLoading && error && (
          <div className="p-3 text-red-400">
            Failed to load response: {error}
          </div>
        )}

        {!isLoading && !error && normalized == null && (
          <div className="p-3 text-slate-500">
            No preview data available. Test an API to see the response here.
          </div>
        )}

        {!isLoading && !error && normalized != null && mode === 'tree' && (
          <div className="p-3">
            <JSONNode value={normalized} depth={0} />
          </div>
        )}

        {!isLoading && !error && normalized != null && mode === 'raw' && (
          <pre className="p-3 whitespace-pre text-[11px]">
            {safeStringify(normalized)}
          </pre>
        )}
      </div>
    </div>
  );
};

export default JSONPreview;
