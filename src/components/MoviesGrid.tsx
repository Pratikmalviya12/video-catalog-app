import { useEffect, useRef } from 'react';
import { Movie } from '../lib/database';
import { MovieCard } from './MovieCard';
import { AlertCircle } from 'lucide-react';

interface MoviesGridProps {
  movies: Movie[];
  isLoading: boolean;
  isError: boolean;
  error?: Error | null;
  hasNextPage?: boolean;
  isFetchingNextPage?: boolean;
  fetchNextPage?: () => void;
  onMovieClick: (movie: Movie) => void;
}

export function MoviesGrid({
  movies,
  isLoading,
  isError,
  error,
  hasNextPage,
  isFetchingNextPage,
  fetchNextPage,
  onMovieClick,
}: MoviesGridProps) {
  const loadMoreRef = useRef<HTMLDivElement>(null);

  // Intersection Observer for infinite scroll
  useEffect(() => {
    if (!hasNextPage || isFetchingNextPage || !fetchNextPage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          fetchNextPage();
        }
      },
      { threshold: 0.1 }
    );

    const currentRef = loadMoreRef.current;
    if (currentRef) {
      observer.observe(currentRef);
    }

    return () => {
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  if (isLoading && movies.length === 0) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
        {Array.from({ length: 24 }).map((_, i) => (
          <div key={i} className="flex flex-col gap-3">
            <div className="w-full bg-white/10 rounded-xl animate-pulse" style={{ aspectRatio: '2/3' }} />
            <div className="h-6 w-3/4 bg-white/10 rounded animate-pulse" />
            <div className="h-5 w-1/2 bg-white/10 rounded animate-pulse" />
          </div>
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-6">
        <AlertCircle size={64} className="text-red-400" />
        <div className="text-center">
          <h3 className="text-white font-semibold text-2xl mb-2">
            Something went wrong
          </h3>
          <p className="text-white/70 text-lg mb-6 max-w-md">
            {error?.message || 'Failed to load movies. Please try again.'}
          </p>
          <button 
            onClick={() => window.location.reload()}
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-3 rounded-lg transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (movies.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-6">
        <div className="text-center">
          <h3 className="text-white font-semibold text-2xl mb-2">
            No movies found
          </h3>
          <p className="text-white/70 text-lg max-w-md">
            Try searching for something else (at least 3 characters) or check your spelling.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-12">
      <div 
        className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6"
        role="grid"
        aria-label="Movies grid"
      >
        {movies.map((movie) => (
          <div key={movie.imdbID} role="gridcell">
            <MovieCard
              movie={movie}
              onClick={() => onMovieClick(movie)}
              showDetails={false} // Don't fetch details for grid view - saves API calls!
            />
          </div>
        ))}
      </div>

      {/* Load more trigger */}
      {hasNextPage && (
        <div ref={loadMoreRef} className="flex justify-center py-8">
          {isFetchingNextPage ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6 w-full">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="flex flex-col gap-3">
                  <div className="w-full bg-white/10 rounded-xl animate-pulse" style={{ aspectRatio: '2/3' }} />
                  <div className="h-6 w-3/4 bg-white/10 rounded animate-pulse" />
                  <div className="h-5 w-1/2 bg-white/10 rounded animate-pulse" />
                </div>
              ))}
            </div>
          ) : (
            <button
              onClick={fetchNextPage}
              aria-label="Load more movies"
              className="border border-white/30 text-white px-8 py-3 rounded-lg hover:bg-white/10 hover:border-white/50 transition-all duration-300"
            >
              Load More Movies
            </button>
          )}
        </div>
      )}
    </div>
  );
}