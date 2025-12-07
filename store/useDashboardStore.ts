import { create } from "zustand";
import { persist } from "zustand/middleware";

// -------------------------------------------------------------
// Types
// -------------------------------------------------------------

export type FieldFormat =
  | "auto"
  | "currency"
  | "percentage"
  | "number"
  | "date"
  | "text";

export interface FieldConfig {
  path: string;
  label?: string;
  format?: FieldFormat;
  visible?: boolean;
}

export type DisplayMode = "chart" | "table" | "card";

export interface WidgetLayout {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface WidgetConfig {
  id: string;
  title: string;
  apiUrl: string;
  displayMode: DisplayMode;
  refreshIntervalSeconds: number;

  /** Legacy field selection (string paths) */
  fields: string[];

  /** Enhanced field-based configuration */
  fieldConfigs?: FieldConfig[];

  layout: WidgetLayout;

  // Optional widget-specific config
  chartInterval?: "daily" | "weekly" | "monthly" | "intraday";
  chartType?: "line" | "area" | "candlestick";

  tablePageSize?: number;
  tableSearchable?: boolean;
  tableFilters?: Record<string, any>;

  apiMethod?: "GET" | "POST";
  apiHeaders?: Record<string, string>;
  apiBody?: string;

  // WebSocket support
  useWebSocket?: boolean;
  websocketUrl?: string;
}

// -------------------------------------------------------------
// Dashboard Store
// -------------------------------------------------------------

interface DashboardState {
  widgets: WidgetConfig[];

  addWidget: (widget: WidgetConfig) => void;
  removeWidget: (id: string) => void;

  /**
   * Deep-safe widget update.
   * Merges nested objects without nuking child properties.
   */
  updateWidget: (id: string, updates: Partial<WidgetConfig>) => void;

  reorder: (widgets: WidgetConfig[]) => void;
  setWidgets: (widgets: WidgetConfig[]) => void;
  clear: () => void;

  /**
   * Selector-like helpers
   */
  getWidgetById: (id: string) => WidgetConfig | undefined;
}

// -------------------------------------------------------------
// Deep merge helper (safe for nested widget config)
// -------------------------------------------------------------

const deepMerge = <T extends Record<string, any>>(target: T, updates: Partial<T>): T => {
  const output = { ...target };

  for (const key in updates) {
    const value = updates[key];

    if (
      value &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      typeof output[key] === "object"
    ) {
      output[key] = deepMerge(output[key], value as any);
    } else {
      output[key] = value as any;
    }
  }

  return output;
};

// -------------------------------------------------------------
// Store Implementation
// -------------------------------------------------------------

export const useDashboardStore = create<DashboardState>()(
  persist(
    (set, get) => ({
      widgets: [],

      addWidget: (widget) =>
        set((state) => ({
          widgets: [...state.widgets, widget],
        })),

      removeWidget: (id) =>
        set((state) => ({
          widgets: state.widgets.filter((w) => w.id !== id),
        })),

      updateWidget: (id, updates) =>
        set((state) => ({
          widgets: state.widgets.map((w) =>
            w.id === id ? deepMerge(w, updates) : w
          ),
        })),

      reorder: (widgets) => set({ widgets }),

      setWidgets: (widgets) => set({ widgets }),

      clear: () => set({ widgets: [] }),

      getWidgetById: (id) => {
        return get().widgets.find((w) => w.id === id);
      },
    }),
    {
      name: "dashboard-storage",
      version: 2,
      // OPTIONAL: Add migrations when widget structure changes
      migrate: (persistedState: any, version) => {
        // Add future migrations here as needed
        return persistedState;
      },
    }
  )
);
