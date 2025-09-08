import {
  ArrowLeft,
  Star,
  Clock,
  Calendar,
  Plus,
  Check,
  Award,
} from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { TMDbStreamingProviders } from "./TMDbStreamingProviders";
import { TMDbCast } from "./TMDbCast";
import { TrendingMovies } from "./TrendingMovies";
import { useMovieDetails, tmdbApi } from "../hooks/use-movies";
import { useWatchlistStatus, useToggleWatchlist } from "../hooks/use-watchlist-store";
import { Movie } from "../lib/database";

interface MovieDetailsProps {
  imdbID: string;
  onBack: () => void;
}

export function MovieDetails({ imdbID, onBack }: MovieDetailsProps) {
  const { data: movie, isLoading: isLoadingMovie } = useMovieDetails(imdbID);
  const { data: isInWatchlist = false } = useWatchlistStatus(imdbID);
  const { toggle, isLoading: isTogglingWatchlist } = useToggleWatchlist();

  const handleWatchlistToggle = () => {
    if (movie) {
      toggle(movie, isInWatchlist);
    }
  };

  if (isLoadingMovie) {
    return (
      <div className="min-h-screen relative">
        {/* Loading background */}
        <div className="absolute inset-0 bg-gradient-to-br from-gray-900 to-gray-800" />

        {/* Loading content */}
        <div className="relative z-10">
          <div className="max-w-screen-xl mx-auto px-4 py-8">
            <div className="flex items-center gap-4 mb-8">
              <button
                onClick={onBack}
                className="flex items-center gap-2 text-white/70 hover:text-white transition-colors bg-white/10 px-3 py-2 rounded-lg border border-white/10"
                style={{ backdropFilter: "blur(4px)" }}
              >
                <ArrowLeft size={16} />
                Back
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
              <div className="lg:col-span-2">
                <div
                  className="w-full bg-white/10 rounded-xl animate-pulse"
                  style={{ aspectRatio: "2/3" }}
                />
              </div>
              <div className="lg:col-span-3 flex flex-col gap-6">
                <div className="h-12 w-3/4 bg-white/10 rounded animate-pulse" />
                <div className="h-6 w-1/2 bg-white/10 rounded animate-pulse" />
                <div className="flex flex-col gap-3">
                  <div className="h-4 w-full bg-white/10 rounded animate-pulse" />
                  <div className="h-4 w-full bg-white/10 rounded animate-pulse" />
                  <div className="h-4 w-3/4 bg-white/10 rounded animate-pulse" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="min-h-screen relative">
        <div className="absolute inset-0 bg-gradient-to-br from-gray-900 to-gray-800" />
        <div className="relative z-10 flex items-center justify-center min-h-screen">
          <div className="text-center">
            <p className="text-white/70 text-lg mb-4">Movie not found</p>
            <button
              onClick={onBack}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-3 rounded-lg transition-colors"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Replace OMDB utilities with TMDb
  const posterUrl = tmdbApi.getPosterUrl(movie.Poster);
  const genres = tmdbApi.getGenresArray(movie.Genre);
  const actors = tmdbApi.getActorsArray(movie.Actors);
  const imdbRating = tmdbApi.getNumericRating(movie.imdbRating);

  // Get rating from different sources
  const imdbRatingData = movie.Ratings?.find(
    (r: { Source: string; Value: string }) =>
      r.Source === "Internet Movie Database"
  );
  const rtRating = movie.Ratings?.find(
    (r: { Source: string; Value: string }) => r.Source === "Rotten Tomatoes"
  );
  const metacriticRating = movie.Ratings?.find(
    (r: { Source: string; Value: string }) => r.Source === "Metacritic"
  );

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background Image */}
      {posterUrl ? (
        <div className="absolute inset-0">
          {/* Very lightly blurred background layer */}
          <div
            className="absolute inset-0 w-full h-auto bg-cover bg-center bg-no-repeat scale-110"
            style={{
              backgroundImage: `url(${posterUrl})`,
              filter: "blur(5px) brightness(0.5)",
            }}
          />
          {/* Minimal gradient overlays for readability */}
          <div className="absolute inset-0 bg-gradient-to-br from-black/50 via-black/20 to-black/50" />
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.4) 90%)",
            }}
          />
        </div>
      ) : (
        /* Fallback gradient if no poster */
        <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900" />
      )}

      {/* Content */}
      <div className="relative z-10 min-h-screen">
        <div className="max-w-screen-xl mx-auto px-4 py-8">
          {/* Back button */}
          <div className="mb-8">
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-white/70 hover:text-white bg-white/10 border border-white/10 px-4 py-2 rounded-lg transition-all duration-300"
              style={{ backdropFilter: "blur(4px)" }}
            >
              <ArrowLeft size={16} />
              Back
            </button>
          </div>

          {/* Main hero section */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-12">
            {/* Movie poster */}
            <div
              className="lg:col-span-2 flex justify-center lg:justify-start"
              style={{ height: "fit-content" }}
            >
              <div
                className="relative overflow-hidden rounded-3xl shadow-[0_30px_60px_rgba(0,0,0,0.8),0_0_0_1px_rgba(255,255,255,0.1)] border-2 border-white/20 transition-transform duration-300 hover:scale-105 w-[280px] h-[420px]"
                style={{
                  transform: "perspective(1000px) rotateY(-5deg)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform =
                    "perspective(1000px) rotateY(0deg) scale(1.02)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform =
                    "perspective(1000px) rotateY(-5deg)";
                }}
              >
                <ImageWithFallback
                  src={posterUrl || ""}
                  alt={`${movie.Title} poster`}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    transition: "transform 0.3s ease",
                  }}
                />
                {/* Subtle inner glow */}
                <div className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-white/10 pointer-events-none" />
              </div>
            </div>

            {/* Movie details */}
            <div className="lg:col-span-3 flex flex-col gap-6">
              {/* Title and basic info */}
              <div
                className="bg-black/20 rounded-xl p-6 border border-white/10"
                style={{ backdropFilter: "blur(4px)" }}
              >
                <h1 className="text-white font-bold mb-4 drop-shadow-lg text-4xl lg:text-5xl">
                  {movie.Title}
                </h1>

                <div className="flex flex-wrap items-center gap-4 mb-4">
                  <span className="text-white/70 text-lg">{movie.Year}</span>
                  {movie.Runtime && movie.Runtime !== "N/A" && (
                    <>
                      <span className="text-white/70 text-lg">•</span>
                      <span className="text-white/70 text-lg">
                        {movie.Runtime}
                      </span>
                    </>
                  )}
                  {movie.Rated && movie.Rated !== "N/A" && (
                    <>
                      <span className="text-white/70 text-lg">•</span>
                      <span
                        className="border border-white/40 text-white bg-white/10 px-3 py-1 rounded-full text-sm"
                        style={{ backdropFilter: "blur(4px)" }}
                      >
                        {movie.Rated}
                      </span>
                    </>
                  )}
                </div>

                {/* Genres */}
                {genres.length > 0 && (
                  <div className="mb-6">
                    <p className="text-white/70 text-lg">
                      {genres.join(", ")}
                      {movie.Genre !== genres.join(", ") && ", and more"}
                    </p>
                  </div>
                )}

                {/* Ratings */}
                <div className="flex flex-wrap gap-4 mb-6">
                  {imdbRating !== null && imdbRating > 0 && (
                    <div
                      className="flex items-center gap-2 bg-black/60 rounded-xl px-3 py-2 border border-white/10"
                      style={{ backdropFilter: "blur(4px)" }}
                    >
                      <span className="text-yellow-400 font-bold text-sm">
                        {movie.imdbRating}
                      </span>
                      <span className="text-white/70 text-xs">IMDb</span>
                    </div>
                  )}
                  {rtRating && (
                    <div
                      className="flex items-center gap-2 bg-black/60 rounded-xl px-3 py-2 border border-white/10"
                      style={{ backdropFilter: "blur(4px)" }}
                    >
                      <span className="text-red-400 font-bold text-sm">
                        {rtRating.Value}
                      </span>
                      <span className="text-white/70 text-xs">RT</span>
                    </div>
                  )}
                  {metacriticRating && (
                    <div
                      className="flex items-center gap-2 bg-black/60 rounded-xl px-3 py-2 border border-white/10"
                      style={{ backdropFilter: "blur(4px)" }}
                    >
                      <span className="text-green-400 font-bold text-sm">
                        {metacriticRating.Value}
                      </span>
                      <span className="text-white/70 text-xs">MC</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex flex-wrap gap-4">
                <button
                  onClick={handleWatchlistToggle}
                  disabled={isTogglingWatchlist}
                  className="flex items-center gap-3 border border-white/40 text-white px-8 py-3 bg-black/20 hover:bg-white/20 hover:border-white/60 rounded-lg transition-all duration-300 disabled:opacity-50"
                  style={{ backdropFilter: "blur(4px)" }}
                >
                  {isInWatchlist ? <Check size={20} /> : <Plus size={20} />}
                  {isInWatchlist ? "In Watchlist" : "Add to Watchlist"}
                </button>
              </div>

              {/* Cast */}
              <TMDbCast tmdbId={movie.tmdb_id} />

              {/* Plot */}
              {movie.Plot && movie.Plot !== "N/A" && (
                <div
                  className="bg-black/20 rounded-xl p-6 border border-white/10"
                  style={{ backdropFilter: "blur(4px)" }}
                >
                  <p className="text-white leading-relaxed max-w-2xl drop-shadow-sm text-lg">
                    {movie.Plot}
                  </p>
                </div>
              )}

              {/* Cast and crew info */}
              <div
                className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-black/20 rounded-xl p-6 border border-white/10"
                style={{ backdropFilter: "blur(4px)" }}
              >
                {movie.Director && movie.Director !== "N/A" && (
                  <div>
                    <span className="text-white/70 text-sm">Directed by </span>
                    <span className="text-white font-medium text-sm">
                      {movie.Director}
                    </span>
                  </div>
                )}
                {actors.length > 0 && (
                  <div>
                    <span className="text-white/70 text-sm">Starring </span>
                    <span className="text-white font-medium text-sm">
                      {actors.slice(0, 3).join(", ")}
                    </span>
                  </div>
                )}
                {movie.Writer && movie.Writer !== "N/A" && (
                  <div>
                    <span className="text-white/70 text-sm">Written by </span>
                    <span className="text-white font-medium text-sm">
                      {movie.Writer}
                    </span>
                  </div>
                )}
                {movie.Language && movie.Language !== "N/A" && (
                  <div>
                    <span className="text-white/70 text-sm">Language </span>
                    <span className="text-white font-medium text-sm">
                      {movie.Language}
                    </span>
                  </div>
                )}
              </div>

              {/* Awards */}
              {movie.Awards && movie.Awards !== "N/A" && (
                <div
                  className="bg-black/20 rounded-xl p-6 border border-white/10"
                  style={{ backdropFilter: "blur(4px)" }}
                >
                  <div className="flex items-start gap-3">
                    <Award
                      size={20}
                      style={{
                        color: "#facc15",
                        marginTop: "2px",
                        flexShrink: 0,
                      }}
                    />
                    <div>
                      <h3 className="text-white font-semibold mb-2 text-lg">
                        Awards
                      </h3>
                      <p className="text-white/70 text-sm">{movie.Awards}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Streaming Providers - Moved to bottom */}
              {movie.tmdb_id && (
                <TMDbStreamingProviders
                  tmdbId={movie.tmdb_id}
                  movieTitle={movie.Title}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
