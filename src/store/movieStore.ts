import { create } from "zustand";
import { persist } from "zustand/middleware";

export type MovieSection = "popular" | "top-rated" | "upcoming" | "now-playing";

interface WatchlistItem {
  imdbID: string;
  movie: any; // MovieDetails type
  addedAt: string; // Store as ISO string instead of Date
}

interface MovieStore {
  activeSection: MovieSection;
  setActiveSection: (section: MovieSection) => void;

  // Cache for API data to prevent repeated calls
  cachedData: {
    [key in MovieSection]?: {
      data: any;
      timestamp: number;
    };
  };

  setCachedData: (section: MovieSection, data: any) => void;
  getCachedData: (section: MovieSection) => any | null;
  clearCache: () => void;

  // Watchlist functionality
  watchlist: WatchlistItem[];
  addToWatchlist: (movie: any) => void;
  removeFromWatchlist: (imdbID: string) => void;
  isInWatchlist: (imdbID: string) => boolean;
  clearWatchlist: () => void;
}

const CACHE_DURATION = 10 * 60 * 1000; // 10 minutes

export const useMovieStore = create<MovieStore>()(
  persist(
    (set, get) => ({
      activeSection: "popular",
      cachedData: {},
      watchlist: [],

      setActiveSection: (section) => set({ activeSection: section }),

      setCachedData: (section, data) => {
        set((state) => ({
          cachedData: {
            ...state.cachedData,
            [section]: {
              data,
              timestamp: Date.now(),
            },
          },
        }));
      },

      getCachedData: (section) => {
        const cached = get().cachedData[section];
        if (!cached) return null;

        const isExpired = Date.now() - cached.timestamp > CACHE_DURATION;
        if (isExpired) {
          // Remove expired cache
          set((state) => {
            const newCache = { ...state.cachedData };
            delete newCache[section];
            return { cachedData: newCache };
          });
          return null;
        }

        return cached.data;
      },

      clearCache: () => set({ cachedData: {} }),

      // Watchlist functions
      addToWatchlist: (movie) => {
        set((state) => {
          // Check if already in watchlist
          if (state.watchlist.some(item => item.imdbID === movie.imdbID)) {
            return state; // No changes needed
          }
          
          const newItem: WatchlistItem = {
            imdbID: movie.imdbID,
            movie,
            addedAt: new Date().toISOString(), // Store as ISO string
          };
          
          return {
            ...state,
            watchlist: [newItem, ...state.watchlist],
          };
        });
      },

      removeFromWatchlist: (imdbID) => {
        set((state) => ({
          ...state,
          watchlist: state.watchlist.filter(item => item.imdbID !== imdbID),
        }));
      },

      isInWatchlist: (imdbID) => {
        return get().watchlist.some(item => item.imdbID === imdbID);
      },

      clearWatchlist: () => set((state) => ({ ...state, watchlist: [] })),
    }),
    {
      name: "movie-store",
      partialize: (state) => ({
        activeSection: state.activeSection,
        cachedData: state.cachedData,
        watchlist: state.watchlist,
      }),
    }
  )
);
