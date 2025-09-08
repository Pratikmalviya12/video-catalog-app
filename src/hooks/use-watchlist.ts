import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { db, MovieDetails, WatchlistItem } from '../lib/database';
import { toast } from 'react-toastify';

export function useWatchlist() {
  return useQuery({
    queryKey: ['watchlist'],
    queryFn: async (): Promise<WatchlistItem[]> => {
      return await db.watchlist.orderBy('addedAt').reverse().toArray();
    },
    staleTime: 0, // Always fresh since it's local data
  });
}

export function useWatchlistStatus(imdbID: string) {
  return useQuery({
    queryKey: ['watchlist', 'status', imdbID],
    queryFn: async (): Promise<boolean> => {
      const item = await db.watchlist.get(imdbID);
      return !!item;
    },
    enabled: !!imdbID,
    staleTime: 0,
  });
}

export function useAddToWatchlist() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (movie: MovieDetails): Promise<void> => {
      const watchlistItem: WatchlistItem = {
        imdbID: movie.imdbID,
        movie,
        addedAt: new Date(),
      };
      await db.watchlist.put(watchlistItem);
    },
    onSuccess: (_, movie) => {
      queryClient.invalidateQueries({ queryKey: ['watchlist'] });
      queryClient.invalidateQueries({ queryKey: ['watchlist', 'status', movie.imdbID] });
      toast.success(`"${movie.Title}" added to watchlist`);
    },
    onError: (error) => {
      console.error('Error adding to watchlist:', error);
      toast.error('Failed to add movie to watchlist');
    },
  });
}

export function useRemoveFromWatchlist() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (imdbID: string): Promise<void> => {
      await db.watchlist.delete(imdbID);
    },
    onSuccess: (_, imdbID) => {
      queryClient.invalidateQueries({ queryKey: ['watchlist'] });
      queryClient.invalidateQueries({ queryKey: ['watchlist', 'status', imdbID] });
      toast.success('Movie removed from watchlist');
    },
    onError: (error) => {
      console.error('Error removing from watchlist:', error);
      toast.error('Failed to remove movie from watchlist');
    },
  });
}

export function useToggleWatchlist() {
  const addToWatchlist = useAddToWatchlist();
  const removeFromWatchlist = useRemoveFromWatchlist();

  return {
    toggle: (movie: MovieDetails, isInWatchlist: boolean) => {
      if (isInWatchlist) {
        removeFromWatchlist.mutate(movie.imdbID);
      } else {
        addToWatchlist.mutate(movie);
      }
    },
    isLoading: addToWatchlist.isPending || removeFromWatchlist.isPending,
  };
}