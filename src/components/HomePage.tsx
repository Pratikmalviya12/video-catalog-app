import React, { useEffect, useRef, useState } from "react";
import {
  useFeaturedMoviesWithPagination,
  useTopRatedMovies,
  useUpcomingMovies,
  useNowPlayingMovies,
} from "../hooks/use-movies";
import { MovieCard } from "./MovieCard";
import { useMovieStore, MovieSection } from "../store/movieStore";
import { Movie } from "../lib/database";

interface HomePageProps {
  onMovieClick?: (movie: Movie) => void;
}

const SECTION_TITLES = {
  popular: "Popular Movies",
  "top-rated": "Top Rated Movies",
  upcoming: "Upcoming Movies",
  "now-playing": "Now Playing",
} as const;

const SECTION_BUTTONS = [
  { key: "popular" as const, label: "Popular" },
  { key: "upcoming" as const, label: "Upcoming" },
  { key: "now-playing" as const, label: "Now Playing" },
];

export default function HomePage({ onMovieClick }: HomePageProps) {
  const { activeSection, setActiveSection, setCachedData, getCachedData } =
    useMovieStore();

  // State and refs for sliding background
  const [sliderStyle, setSliderStyle] = useState<{
    width?: string;
    transform?: string;
    transition?: string;
  }>({});
  const buttonRefs = useRef<{ [key: string]: HTMLButtonElement | null }>({});
  const containerRef = useRef<HTMLDivElement>(null);

  // Initialize hooks for all sections
  const popularQuery = useFeaturedMoviesWithPagination();
  const topRatedQuery = useTopRatedMovies();
  const upcomingQuery = useUpcomingMovies();
  const nowPlayingQuery = useNowPlayingMovies();

  // Map sections to their respective queries
  const getSectionQuery = (section: MovieSection) => {
    switch (section) {
      case "popular":
        return popularQuery;
      case "top-rated":
        return topRatedQuery;
      case "upcoming":
        return upcomingQuery;
      case "now-playing":
        return nowPlayingQuery;
      default:
        return popularQuery;
    }
  };

  const currentQuery = getSectionQuery(activeSection);
  const movies = currentQuery.data?.pages.flatMap((page) => page.Search) || [];

  // Cache data when it loads
  useEffect(() => {
    if (currentQuery.data && !currentQuery.isLoading) {
      setCachedData(activeSection, currentQuery.data);
    }
  }, [currentQuery.data, currentQuery.isLoading, activeSection, setCachedData]);

  // Update slider position when active section changes
  useEffect(() => {
    if (containerRef.current && buttonRefs.current[activeSection]) {
      const button = buttonRefs.current[activeSection];
      const container = containerRef.current;

      if (button) {
        const containerRect = container.getBoundingClientRect();
        const buttonRect = button.getBoundingClientRect();

        const newStyle = {
          width: `${buttonRect.width}px`,
          transform: `translateX(${buttonRect.left - containerRect.left}px)`,
          transition: "all 0.3s ease-in-out",
        };

        console.log("Updating slider:", newStyle);
        setSliderStyle(newStyle);
      }
    }
  }, [activeSection]);

  // Initialize slider position on mount
  useEffect(() => {
    const updateSliderPosition = () => {
      if (containerRef.current && buttonRefs.current[activeSection]) {
        const button = buttonRefs.current[activeSection];
        const container = containerRef.current;

        if (button) {
          const containerRect = container.getBoundingClientRect();
          const buttonRect = button.getBoundingClientRect();

          const newStyle = {
            width: `${buttonRect.width}px`,
            transform: `translateX(${buttonRect.left - containerRect.left}px)`,
            transition: "none", // No transition for initial position
          };

          console.log("Initial slider position:", newStyle);
          setSliderStyle(newStyle);
        }
      }
    };

    // Small delay to ensure DOM is ready
    const timer = setTimeout(updateSliderPosition, 100);

    // Add resize observer to handle window resizing
    const resizeObserver = new ResizeObserver(updateSliderPosition);
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    return () => {
      clearTimeout(timer);
      resizeObserver.disconnect();
    };
  }, [activeSection]); // Add activeSection as dependency

  const handleSectionChange = (section: MovieSection) => {
    setActiveSection(section);

    // Check if we have cached data
    const cachedData = getCachedData(section);
    if (cachedData) {
      console.log(`Using cached data for ${section}`);
    }
  };

  return (
    <div className="space-y-8">
      {/* Section Navigation Buttons */}
      <div
        ref={containerRef}
        className="relative flex gap-3 justify-center items-center"
      >
        {/* Sliding Background */}
        <div
          className="absolute top-0 left-0 rounded-full z-0 opacity-100"
          style={{
            backgroundColor: "#facc15",
            width: sliderStyle.width || "120px",
            transform: sliderStyle.transform || "translateX(0px)",
            transition: sliderStyle.transition || "all 0.3s ease-in-out",
            height: "40px", // Fixed height to match button height
          }}
        />

        {SECTION_BUTTONS.map(({ key, label }) => (
          <button
            key={key}
            ref={(el) => {
              buttonRefs.current[key] = el;
            }}
            onClick={() => handleSectionChange(key)}
            className={`relative z-10 px-6 py-2 rounded-full font-medium transition-all duration-200 ${
              activeSection === key
                ? "text-black font-bold"
                : "bg-white/10 text-white/70 hover:bg-white/20 hover:text-white border border-white/20"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Current Section Content */}
      <section>
        <h2 className="text-2xl font-bold text-white mb-6">
          {SECTION_TITLES[activeSection]}
        </h2>

        {currentQuery.isLoading && movies.length === 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {[...Array(12)].map((_, i) => (
              <div
                key={i}
                className="animate-pulse bg-gray-700 rounded-lg aspect-[2/3]"
              />
            ))}
          </div>
        ) : currentQuery.isError ? (
          <div className="text-red-400 text-center py-8">
            Error loading {SECTION_TITLES[activeSection].toLowerCase()}:{" "}
            {currentQuery.error?.message}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {movies.map((movie, index) => (
                <MovieCard
                  key={`${movie.imdbID}-${index}`}
                  movie={movie}
                  onClick={() => onMovieClick?.(movie)}
                />
              ))}
            </div>

            {currentQuery.hasNextPage && (
              <div className="flex justify-center mt-8">
                <button
                  onClick={() => currentQuery.fetchNextPage()}
                  disabled={currentQuery.isFetchingNextPage}
                  className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-6 py-3 rounded-lg font-medium transition-colors"
                >
                  {currentQuery.isFetchingNextPage ? "Loading..." : "Load More"}
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
