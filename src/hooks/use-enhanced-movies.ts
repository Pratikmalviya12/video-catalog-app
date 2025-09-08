import { useQuery } from '@tanstack/react-query';
import { tmdbUtils, tmdbApi } from '../hooks/use-movies';

export interface EnhancedActorMovie {
  title: string;
  year: string;
  imdbID?: string;
  poster?: string | null;
  rating?: number;
  character?: string;
  source: 'omdb';
  overview?: string;
  genres?: string[];
}

// Optimized hook that uses OMDB API more efficiently
export function useEnhancedMoviesByActor(actorName: string) {
  return useQuery({
    queryKey: ['enhanced-movies-by-actor', actorName],
    queryFn: async (): Promise<EnhancedActorMovie[]> => {
      if (!actorName || actorName.trim().length === 0) {
        return [];
      }

      try {
        console.log('Searching TMDb for actor:', actorName);
        
        // First search for movies with the actor name
        const searchResults = await tmdbApi.searchMovies(actorName, 1);
        
        if (!searchResults.Search) {
          return [];
        }

        // Limit to first 3 movies to avoid too many API calls
        const limitedResults = searchResults.Search.slice(0, 3);
        
        // Use Promise.all for concurrent requests instead of sequential
        const movieDetailsPromises = limitedResults.map(async (movie: any) => {
          try {
            const details = await tmdbApi.getMovieDetails(movie.imdbID);
            const actors = tmdbApi.getActorsArray(details.Actors);
            
            // Check if our actor is in the cast (fuzzy match)
            const isActorInCast = actors.some(actor => 
              actor.toLowerCase().includes(actorName.toLowerCase()) ||
              actorName.toLowerCase().includes(actor.toLowerCase())
            );
            
            if (isActorInCast) {
              return {
                title: details.Title,
                year: details.Year,
                imdbID: details.imdbID,
                poster: tmdbApi.getPosterUrl(details.Poster),
                rating: tmdbApi.getNumericRating(details.imdbRating),
                source: 'omdb' as const,
                overview: details.Plot,
                genres: tmdbApi.getGenresArray(details.Genre)
              } as EnhancedActorMovie;
            }
            return null;
          } catch (error) {
            console.error('Error fetching movie details for:', movie.imdbID, error);
            return null;
          }
        });
        
        // Wait for all requests to complete
        const movieResults = await Promise.all(movieDetailsPromises);
        const validResults = movieResults.filter((movie): movie is EnhancedActorMovie => movie !== null);
        
        console.log(`Found ${validResults.length} movies for ${actorName}`);
        return validResults;
      } catch (error) {
        console.error('Error in enhanced movies by actor search:', error);
        return [];
      }
    },
    enabled: !!actorName && actorName.trim().length > 0,
    staleTime: 1000 * 60 * 30, // 30 minutes
    gcTime: 1000 * 60 * 60, // 1 hour
  });
}

// Optimized related movies hook using single search
export function useRelatedMovies(imdbID: string, movieTitle?: string, movieYear?: string) {
  return useQuery({
    queryKey: ['related-movies', imdbID, movieTitle, movieYear],
    queryFn: async (): Promise<EnhancedActorMovie[]> => {
      if (!movieTitle) return [];

      try {
        // Use only the first significant keyword to avoid over-fetching
        const keywords = movieTitle.split(' ').filter(word => word.length > 3);
        const searchTerm = keywords[0] || movieTitle.split(' ')[0] || movieTitle;
        
        const searchResults = await tmdbApi.searchMovies(searchTerm, 1);
        
        if (searchResults.Search) {
          const related = searchResults.Search
            .filter((movie: any) => movie.imdbID !== imdbID) // Exclude current movie
            .slice(0, 6) // Limit to 6 results
            .map((movie: any) => ({
              title: movie.Title,
              year: movie.Year,
              imdbID: movie.imdbID,
              poster: tmdbApi.getPosterUrl(movie.Poster),
              source: 'omdb' as const
            } as EnhancedActorMovie));
          
          return related;
        }
        
        return [];
      } catch (error) {
        console.error('Error fetching related movies:', error);
        return [];
      }
    },
    enabled: !!movieTitle,
    staleTime: 1000 * 60 * 30, // 30 minutes
    gcTime: 1000 * 60 * 60, // 1 hour
  });
}