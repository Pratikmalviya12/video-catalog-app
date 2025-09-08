import { useMovieStore } from '../store/movieStore';
import { toast } from 'react-toastify';

// Hook to get the entire watchlist
export function useWatchlist() {
  const watchlist = useMovieStore((state) => state.watchlist);
  
  return {
    data: watchlist,
    isLoading: false,
    isError: false,
    error: null,
  };
}

// Hook to check if a movie is in the watchlist
export function useWatchlistStatus(imdbID: string) {
  const isInWatchlist = useMovieStore((state) => state.isInWatchlist);
  
  return {
    data: isInWatchlist(imdbID),
    isLoading: false,
    isError: false,
    error: null,
  };
}

// Hook to add a movie to the watchlist
export function useAddToWatchlist() {
  const addToWatchlist = useMovieStore((state) => state.addToWatchlist);

  return {
    mutate: (movie: any) => {
      try {
        addToWatchlist(movie);
        toast.success(`"${movie.Title}" added to watchlist`);
      } catch (error) {
        console.error('Error adding to watchlist:', error);
        toast.error('Failed to add movie to watchlist');
      }
    },
    isPending: false,
    isError: false,
    error: null,
  };
}

// Hook to remove a movie from the watchlist
export function useRemoveFromWatchlist() {
  const removeFromWatchlist = useMovieStore((state) => state.removeFromWatchlist);

  return {
    mutate: (imdbID: string) => {
      try {
        removeFromWatchlist(imdbID);
        toast.success('Movie removed from watchlist');
      } catch (error) {
        console.error('Error removing from watchlist:', error);
        toast.error('Failed to remove movie from watchlist');
      }
    },
    isPending: false,
    isError: false,
    error: null,
  };
}

// Hook to toggle a movie in/out of the watchlist
export function useToggleWatchlist() {
  const addToWatchlist = useMovieStore((state) => state.addToWatchlist);
  const removeFromWatchlist = useMovieStore((state) => state.removeFromWatchlist);

  return {
    toggle: (movie: any, isInWatchlist: boolean) => {
      try {
        if (isInWatchlist) {
          removeFromWatchlist(movie.imdbID);
          toast.success('Movie removed from watchlist');
        } else {
          addToWatchlist(movie);
          toast.success(`"${movie.Title}" added to watchlist`);
        }
      } catch (error) {
        console.error('Error toggling watchlist:', error);
        toast.error('Failed to update watchlist');
      }
    },
    isLoading: false,
  };
}