import { Star, Plus, Check } from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { Movie, MovieDetails } from "../lib/database";
import { useMovieDetails, tmdbUtils } from "../hooks/use-movies";
import { useWatchlistStatus, useToggleWatchlist } from "../hooks/use-watchlist-store";

interface MovieCardProps {
  movie: Movie;
  onClick?: () => void;
  className?: string;
  showDetails?: boolean; // Control whether to fetch full details
  movieDetails?: MovieDetails; // Allow passing pre-fetched details
}

export function MovieCard({
  movie,
  onClick,
  className = "",
  showDetails = false,
  movieDetails: preloadedDetails,
}: MovieCardProps) {
  const { data: isInWatchlist = false } = useWatchlistStatus(movie.imdbID);
  // Only fetch details if showDetails is true and no preloaded details
  const { data: fetchedMovieDetails } = useMovieDetails(movie.imdbID, {
    enabled: showDetails && !preloadedDetails,
  });
  const { toggle, isLoading } = useToggleWatchlist();

  const movieDetails = preloadedDetails || fetchedMovieDetails;
  const posterUrl = tmdbUtils.getPosterUrl(movie.Poster);

  const handleWatchlistClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (movieDetails) {
      toggle(movieDetails, isInWatchlist);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onClick?.();
    }
  };

  return (
    <div
      className={`cursor-pointer transition-all duration-300 bg-black/20 border border-white/10 hover:scale-105 hover:shadow-[0_20px_40px_rgba(0,0,0,0.3)] hover:bg-black/30 rounded-lg overflow-hidden ${className}`}
      style={{ backdropFilter: "blur(4px)" }}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="button"
      aria-label={`View details for ${movie.Title}`}
    >
      <div className="p-0">
        <div className="relative overflow-hidden rounded group w-full">
          <ImageWithFallback
            src={posterUrl || ""}
            alt={`${movie.Title} poster`}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
          />

          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          {/* Watchlist button - only show if we have movie details */}
          {movieDetails && (
            <button
              onClick={handleWatchlistClick}
              disabled={isLoading}
              aria-label={
                isInWatchlist
                  ? `Remove ${movie.Title} from watchlist`
                  : `Add ${movie.Title} to watchlist`
              }
              className="absolute top-3 right-3 w-8 h-8 bg-black/60 border border-white/20 text-white rounded hover:bg-black/80 transition-all duration-300 opacity-0 group-hover:opacity-100 flex items-center justify-center"
              style={{ backdropFilter: "blur(4px)" }}
            >
              {isInWatchlist ? <Check size={16} /> : <Plus size={16} />}
            </button>
          )}

          {/* Year badge */}
          <span
            className="absolute top-3 left-3 bg-black/60 text-white text-xs px-2 py-1 rounded border-none"
            style={{ backdropFilter: "blur(4px)" }}
          >
            {movie.Year}
          </span>

          {/* Rating overlay - only show if we have rating */}
          {movieDetails?.imdbRating && movieDetails.imdbRating !== "N/A" && (
            <div
              className="absolute bottom-3 left-3 flex items-center gap-1 bg-black/60 rounded px-2 py-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              style={{ backdropFilter: "blur(4px)" }}
            >
              <Star size={12} className="fill-yellow-400 text-yellow-400" />
              <span className="text-white text-xs font-medium">
                {movieDetails.imdbRating}
              </span>
            </div>
          )}
        </div>

        <div className="p-2">
          <h3 className="text-white text-xs font-semibold leading-tight mb-1 min-h-[1.75rem] line-clamp-2 transition-colors duration-300 hover:text-white">
            {movie.Title}
          </h3>

          <p className="text-white/60 text-xs">{movie.Year}</p>

          {/* Only show genres if we have movie details - hide for smaller cards */}
          {movieDetails?.Genre && movieDetails.Genre !== "N/A" && false && (
            <p className="text-white/50 text-xs line-clamp-1">
              {tmdbUtils
                .getGenresArray(movieDetails.Genre)
                .slice(0, 2)
                .join(", ")}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
