import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface WatchlistState {
  symbols: string[];
  addSymbol: (symbol: string) => void;
  removeSymbol: (symbol: string) => void;
}

export const useWatchlistStore = create<WatchlistState>()(
  persist(
    (set) => ({
      // Default initial stocks
      symbols: ['IBM', 'AAPL', 'GOOGL', 'AMZN', 'MSFT'],
      
      addSymbol: (symbol) => 
        set((state) => {
          const upper = symbol.toUpperCase();
          if (state.symbols.includes(upper)) return state;
          return { symbols: [upper, ...state.symbols] };
        }),

      removeSymbol: (symbol) =>
        set((state) => ({
          symbols: state.symbols.filter((s) => s !== symbol),
        })),
    }),
    {
      name: 'finboard-watchlist', // Unique name for localStorage key
    }
  )
);