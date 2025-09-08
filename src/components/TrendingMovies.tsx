import { Star } from "lucide-react";
import { MovieCard } from "./MovieCard";
import { useTopRatedMovies } from "../hooks/use-movies";
import { Movie } from "../lib/database";

interface TrendingMoviesProps {
  onMovieClick: (movie: Movie) => void;
}

export function TrendingMovies({ onMovieClick }: TrendingMoviesProps) {
  const { data: topRatedData, isLoading } = useTopRatedMovies();

  if (isLoading) {
    return (
      <div className="mt-12">
        <div
          className="flex items-center gap-4 mb-6 rounded-xl p-6 border border-white/10"
          style={{
            backdropFilter: "blur(16px)",
            backgroundColor: "rgba(0, 0, 0, 0.3)",
          }}
        >
          <Star size={28} style={{ color: "#facc15" }} />
          <h2 className="text-white font-bold text-4xl drop-shadow-lg">
            Top Rated Movies
          </h2>
        </div>

        <div
          className="flex gap-6 overflow-x-auto pb-6 px-2 custom-scrollbar"
          style={{
            scrollbarWidth: "thin",
            scrollbarColor: "rgba(255, 255, 255, 0.3) rgba(255, 255, 255, 0.1)",
          }}
        >
          {[...Array(12)].map((_, index) => (
            <div key={index} className="min-w-[120px] flex-shrink-0">
              <div className="w-[120px] h-[180px] bg-white/10 rounded-xl animate-pulse" />
              <div className="mt-2 h-3 w-3/4 bg-white/10 rounded animate-pulse" />
              <div className="mt-1 h-3 w-1/2 bg-white/10 rounded animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const topRatedMovies = topRatedData?.pages.flatMap(page => page.Search) || [];

  if (topRatedMovies.length === 0) {
    return null;
  }

  return (
    <div className="px-4 py-8">
      <div
        className="flex items-center gap-4 mb-6 rounded-xl p-6 border border-white/10"
        style={{
          backdropFilter: "blur(16px)",
          backgroundColor: "rgba(0, 0, 0, 0.3)",
        }}
      >
        <Star size={28} style={{ color: "#facc15" }} />
        <div>
          <h2 className="text-white font-bold text-4xl drop-shadow-lg mb-1">
            Top Rated Movies
          </h2>
          <p className="text-white/70 drop-shadow-sm text-sm">
            Highest rated movies of all time
          </p>
        </div>
      </div>

      <div
        className="flex gap-6 overflow-x-auto pb-6 px-2 custom-scrollbar"
        style={{
          scrollbarWidth: "thin",
          scrollbarColor: "rgba(255, 255, 255, 0.3) rgba(255, 255, 255, 0.1)",
        }}
      >
        {topRatedMovies.slice(0, 20).map((movie: Movie, index: number) => (
          <div
            key={`${movie.imdbID}-${index}`}
            className="w-[120px] flex-shrink-0 relative"
          >
            {/* Rating Badge */}
            <span
              className="absolute top-1 left-1 bg-yellow-500/90 text-black font-bold text-xs h-4 px-1.5 py-0.5 rounded-full z-30 flex items-center"
              style={{ backdropFilter: "blur(4px)", fontSize: "10px" }}
            >
              #{index + 1}
            </span>

            {/* Gold glow effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/10 via-transparent to-transparent rounded-lg pointer-events-none z-10" />

            <div className="relative z-20" style={{ width: "200px" }}>
              <MovieCard
                movie={movie}
                onClick={() => onMovieClick(movie)}
                className="transition-all duration-300 hover:scale-105 border border-white/20 rounded-lg overflow-hidden"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
