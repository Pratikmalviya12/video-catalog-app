import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { Movie } from '../lib/database';

// TMDb API configuration
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';
const TMDB_API_KEY = (import.meta as any).env?.VITE_TMDB_API_KEY || 'YOUR_TMDB_API_KEY_HERE';

// Complete TMDb API implementation
const tmdbApi = {
  // Test API connection
  async testConnection() {
    try {
      console.log('Testing TMDb API connection...');
      console.log('API Key:', TMDB_API_KEY ? `${TMDB_API_KEY.substring(0, 8)}...` : 'NOT SET');
      const response = await this.fetchTMDB('/configuration');
      console.log('TMDb API test successful:', response);
      return true;
    } catch (error) {
      console.error('TMDb API test failed:', error);
      return false;
    }
  },

  async fetchTMDB<T>(endpoint: string): Promise<T> {
    if (!TMDB_API_KEY || TMDB_API_KEY === 'YOUR_TMDB_API_KEY_HERE') {
      console.error('TMDb API key not configured');
      throw new Error('TMDb API key not configured. Please add VITE_TMDB_API_KEY to your .env file');
    }
    
    const url = `${TMDB_BASE_URL}${endpoint}${endpoint.includes('?') ? '&' : '?'}api_key=${TMDB_API_KEY}`;
    console.log('TMDb API Request URL:', url);
    
    try {
      const response = await fetch(url);
      console.log('TMDb API Response Status:', response.status, response.statusText);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('TMDb API Error Response:', errorText);
        throw new Error(`TMDb API error: ${response.status} - ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('TMDb API Response Data:', data);
      return data;
    } catch (error) {
      console.error('TMDb API Fetch Error:', error);
      throw error;
    }
  },

  async searchMovies(query: string, page = 1): Promise<any> {
    try {
      const encodedQuery = encodeURIComponent(query);
      const response = await this.fetchTMDB<any>(`/search/movie?query=${encodedQuery}&page=${page}&include_adult=false`);
      
      return {
        Search: response.results?.map((movie: any) => this.convertToAppMovie(movie)) || [],
        totalResults: response.total_results?.toString() || '0',
        Response: 'True',
        page: response.page,
        total_pages: response.total_pages,
      };
    } catch (error) {
      console.error('TMDb search error:', error);
      return {
        Search: [],
        totalResults: '0',
        Response: 'False',
        Error: 'Movie not found!',
      };
    }
  },

  async getMovieDetails(movieId: string): Promise<any> {
    try {
      let tmdbId: number;
      
      // If it's an IMDb ID, find the TMDb movie first
      if (movieId.startsWith('tt')) {
        const movie = await this.findMovieByImdbId(movieId);
        if (!movie) throw new Error('Movie not found');
        tmdbId = movie.id;
      } else {
        tmdbId = parseInt(movieId);
      }

      const movie = await this.fetchTMDB<any>(`/movie/${tmdbId}?append_to_response=credits`);
      return this.convertToDetailedMovie(movie);
    } catch (error) {
      console.error('TMDb movie details error:', error);
      throw error;
    }
  },

  async findMovieByImdbId(imdbId: string): Promise<any> {
    try {
      const response = await this.fetchTMDB<any>(`/find/${imdbId}?external_source=imdb_id`);
      return response.movie_results?.[0] || null;
    } catch (error) {
      console.error('Error finding movie by IMDb ID:', error);
      return null;
    }
  },

  async getTrendingMovies(timeWindow = 'day', page = 1): Promise<any> {
    try {
      const response = await this.fetchTMDB<any>(`/trending/movie/${timeWindow}?page=${page}`);
      
      return {
        Search: response.results?.map((movie: any) => this.convertToAppMovie(movie)) || [],
        totalResults: response.total_results?.toString() || '0',
        Response: 'True',
        page: response.page,
        total_pages: response.total_pages,
      };
    } catch (error) {
      console.error('TMDb trending error:', error);
      return {
        Search: [],
        totalResults: '0',
        Response: 'False',
      };
    }
  },

  getPosterUrl(posterPath: string | null): string | null {
    return posterPath ? `${TMDB_IMAGE_BASE_URL}/w500${posterPath}` : null;
  },

  convertToAppMovie(tmdbMovie: any) {
    return {
      imdbID: tmdbMovie.id.toString(),
      Title: tmdbMovie.title,
      Year: tmdbMovie.release_date ? tmdbMovie.release_date.split('-')[0] : 'N/A',
      Type: 'movie',
      Poster: this.getPosterUrl(tmdbMovie.poster_path),
      tmdb_id: tmdbMovie.id,
      overview: tmdbMovie.overview,
      vote_average: tmdbMovie.vote_average,
      popularity: tmdbMovie.popularity,
    };
  },

  convertToDetailedMovie(tmdbMovie: any) {
    return {
      imdbID: tmdbMovie.imdb_id || tmdbMovie.id.toString(),
      Title: tmdbMovie.title,
      Year: tmdbMovie.release_date ? tmdbMovie.release_date.split('-')[0] : 'N/A',
      Rated: 'N/A',
      Released: tmdbMovie.release_date || 'N/A',
      Runtime: tmdbMovie.runtime ? `${tmdbMovie.runtime} min` : 'N/A',
      Genre: tmdbMovie.genres?.map((g: any) => g.name).join(', ') || 'N/A',
      Director: this.getDirector(tmdbMovie.credits?.crew),
      Writer: this.getWriter(tmdbMovie.credits?.crew),
      Actors: this.getMainActors(tmdbMovie.credits?.cast),
      Plot: tmdbMovie.overview || 'N/A',
      Language: tmdbMovie.spoken_languages?.map((l: any) => l.english_name || l.name).join(', ') || 'N/A',
      Country: tmdbMovie.production_countries?.map((c: any) => c.name).join(', ') || 'N/A',
      Awards: 'N/A',
      Poster: this.getPosterUrl(tmdbMovie.poster_path),
      Ratings: [
        {
          Source: 'TMDb',
          Value: `${tmdbMovie.vote_average}/10`
        }
      ],
      Metascore: 'N/A',
      imdbRating: tmdbMovie.vote_average?.toString() || 'N/A',
      imdbVotes: tmdbMovie.vote_count?.toString() || 'N/A',
      Type: 'movie',
      DVD: 'N/A',
      BoxOffice: tmdbMovie.revenue ? `$${tmdbMovie.revenue.toLocaleString()}` : 'N/A',
      Production: tmdbMovie.production_companies?.map((c: any) => c.name).join(', ') || 'N/A',
      Website: tmdbMovie.homepage || 'N/A',
      Response: 'True',
      tmdb_id: tmdbMovie.id,
      overview: tmdbMovie.overview,
      vote_average: tmdbMovie.vote_average,
    };
  },

  getDirector(crew?: any[]): string {
    if (!crew) return 'N/A';
    const director = crew.find(member => member.job === 'Director');
    return director ? director.name : 'N/A';
  },

  getWriter(crew?: any[]): string {
    if (!crew) return 'N/A';
    const writers = crew.filter(member => 
      member.job === 'Writer' || 
      member.job === 'Screenplay' || 
      member.job === 'Story'
    );
    return writers.length > 0 ? writers.map((w: any) => w.name).join(', ') : 'N/A';
  },

  getMainActors(cast?: any[]): string {
    if (!cast) return 'N/A';
    return cast.slice(0, 4).map(actor => actor.name).join(', ');
  },

  // OMDB compatibility functions
  getGenresArray(genreString: string): string[] {
    if (!genreString || genreString === 'N/A') return [];
    return genreString.split(', ').map(genre => genre.trim());
  },

  getActorsArray(actorsString: string): string[] {
    if (!actorsString || actorsString === 'N/A') return [];
    return actorsString.split(', ').map(actor => actor.trim());
  },

  getNumericRating(ratingString: string): number | null {
    if (!ratingString || ratingString === 'N/A') return null;
    const rating = parseFloat(ratingString);
    return isNaN(rating) ? null : rating;
  },

  // Get watch providers from TMDb (powered by JustWatch)
  async getWatchProviders(tmdbId: string, region: string = 'US') {
    try {
      const response = await this.fetchTMDB(`/movie/${tmdbId}/watch/providers`) as any;
      console.log('TMDb Watch Providers Response:', response);
      
      const regionData = response.results?.[region];
      if (!regionData) {
        return null;
      }

      return {
        subscription: regionData.flatrate || [],
        rent: regionData.rent || [],
        buy: regionData.buy || [],
        free: regionData.ads || []
      };
    } catch (error) {
      console.error('Error fetching watch providers from TMDb:', error);
      return null;
    }
  },

  // Get cast photos from TMDb
  async getCastWithImages(tmdbId: string) {
    try {
      const response = await this.fetchTMDB(`/movie/${tmdbId}/credits`) as any;
      console.log('TMDb Cast Response:', response);
      
      if (!response.cast || !Array.isArray(response.cast)) {
        return [];
      }

      // Convert TMDb cast to our format and filter out those without photos
      const cast = response.cast
        .filter((member: any) => member.profile_path) // Only include cast with photos
        .slice(0, 20) // Limit to first 20 cast members
        .map((member: any) => ({
          name: member.name,
          image: member.profile_path ? `https://image.tmdb.org/t/p/w185${member.profile_path}` : null,
          character: member.character || undefined
        }));

      console.log('Processed TMDb cast:', cast);
      return cast;
    } catch (error) {
      console.error('Error fetching cast from TMDb:', error);
      return [];
    }
  }
};

export { tmdbApi };
export { tmdbApi as tmdbUtils };

export function useSearchMovies(query: string) {
  return useInfiniteQuery({
    queryKey: ['movies', 'search', query],
    queryFn: async ({ pageParam = 1 }: { pageParam: number }) => {
      const response = await tmdbApi.searchMovies(query, pageParam);
      return {
        ...response,
        page: pageParam,
        total_pages: response.total_pages || Math.ceil(parseInt(response.totalResults) / 20),
      };
    },
    initialPageParam: 1,
    enabled: query.length > 2,
    getNextPageParam: (lastPage: any) => {
      const totalResults = parseInt(lastPage.totalResults);
      const currentPage = lastPage.page;
      const totalPages = Math.ceil(totalResults / 20);
      return currentPage < totalPages ? currentPage + 1 : undefined;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useMovieDetails(imdbID: string, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ['movie', 'details', imdbID],
    queryFn: () => tmdbApi.getMovieDetails(imdbID),
    enabled: !!imdbID && (options?.enabled !== false),
    staleTime: 30 * 60 * 1000, // 30 minutes
  });
}

// Featured movies using TMDb popular movies
export function useFeaturedMovies() {
  return useQuery({
    queryKey: ['movies', 'featured', 'tmdb'],
    queryFn: async () => {
      const response = await tmdbApi.fetchTMDB<any>('/movie/popular?page=1');
      return {
        Search: response.results?.slice(0, 12).map((movie: any) => tmdbApi.convertToAppMovie(movie)) || [],
        totalResults: '12',
        Response: 'True',
        page: 1,
        total_pages: 1,
      };
    },
    staleTime: 30 * 60 * 1000, // 30 minutes
    gcTime: 60 * 60 * 1000, // 1 hour
  });
}

// Trending movies hook - uses TMDb trending
export function useTrendingMovies() {
  return useQuery({
    queryKey: ['movies', 'trending', 'tmdb'],
    queryFn: async () => {
      const movies = [];
      
      // Use TMDb trending movies
      const response = await tmdbApi.getTrendingMovies('day', 1);
      
      return response;
    },
    staleTime: 2 * 60 * 60 * 1000, // 2 hours
    gcTime: 4 * 60 * 60 * 1000, // 4 hours
  });
}

// TMDb-based trending movies hook
export function useTrendingMoviesTMDB() {
  return useQuery({
    queryKey: ['movies', 'trending', 'tmdb'],
    queryFn: async () => {
      try {
        console.log('Fetching trending movies from TMDb...');
        // Use the popular movies endpoint instead of trending (more reliable)
        const response = await tmdbApi.fetchTMDB<any>('/movie/popular?page=1');
        console.log('TMDb popular movies response:', response);
        
        if (!response.results || !Array.isArray(response.results)) {
          console.log('No results found in TMDb popular movies response');
          return {
            Search: [],
            totalResults: '0',
            Response: 'False',
            page: 1,
            total_pages: 1,
          };
        }

        const movies = response.results.slice(0, 20).map((movie: any) => {
          console.log('Converting TMDb movie:', movie.title);
          return tmdbApi.convertToAppMovie(movie);
        });

        console.log('Successfully converted', movies.length, 'popular movies from TMDb');
        return {
          Search: movies,
          totalResults: movies.length.toString(),
          Response: 'True',
          page: 1,
          total_pages: 1,
        };
      } catch (error) {
        console.error('Error fetching popular movies from TMDb:', error);
        // Return empty results on error
        return {
          Search: [],
          totalResults: '0',
          Response: 'False',
          page: 1,
          total_pages: 1,
        };
      }
    },
    staleTime: 30 * 60 * 1000, // 30 minutes
    gcTime: 60 * 60 * 1000, // 1 hour
  });
}

// TMDb-based top rated movies hook
export function useTopRatedMovies() {
  return useInfiniteQuery({
    queryKey: ['movies', 'top-rated', 'tmdb'],
    queryFn: async ({ pageParam = 1 }: { pageParam: number }) => {
      try {
        console.log('Fetching top rated movies from TMDb...');
        const response = await tmdbApi.fetchTMDB<any>(`/movie/top_rated?page=${pageParam}`);
        console.log('TMDb top rated movies response:', response);
        
        if (!response.results || !Array.isArray(response.results)) {
          console.log('No results found in TMDb top rated movies response');
          return {
            Search: [],
            totalResults: '0',
            Response: 'False',
            page: pageParam,
            total_pages: 1,
          };
        }

        const movies = response.results.map((movie: any) => {
          console.log('Converting TMDb movie:', movie.title);
          return tmdbApi.convertToAppMovie(movie);
        });

        console.log('Successfully converted', movies.length, 'top rated movies from TMDb');
        return {
          Search: movies,
          totalResults: response.total_results?.toString() || movies.length.toString(),
          Response: 'True',
          page: pageParam,
          total_pages: response.total_pages || 1,
        };
      } catch (error) {
        console.error('Error fetching top rated movies from TMDb:', error);
        return {
          Search: [],
          totalResults: '0',
          Response: 'False',
          page: pageParam,
          total_pages: 1,
        };
      }
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage: any) => {
      const currentPage = lastPage.page;
      const totalPages = lastPage.total_pages;
      return currentPage < totalPages ? currentPage + 1 : undefined;
    },
    staleTime: 30 * 60 * 1000, // 30 minutes
    gcTime: 60 * 60 * 1000, // 1 hour
  });
}

// TMDb-based upcoming movies hook
export function useUpcomingMovies() {
  return useInfiniteQuery({
    queryKey: ['movies', 'upcoming', 'tmdb'],
    queryFn: async ({ pageParam = 1 }: { pageParam: number }) => {
      try {
        console.log('Fetching upcoming movies from TMDb...');
        const response = await tmdbApi.fetchTMDB<any>(`/movie/upcoming?page=${pageParam}`);
        console.log('TMDb upcoming movies response:', response);
        
        if (!response.results || !Array.isArray(response.results)) {
          console.log('No results found in TMDb upcoming movies response');
          return {
            Search: [],
            totalResults: '0',
            Response: 'False',
            page: pageParam,
            total_pages: 1,
          };
        }

        const movies = response.results.map((movie: any) => {
          console.log('Converting TMDb movie:', movie.title);
          return tmdbApi.convertToAppMovie(movie);
        });

        console.log('Successfully converted', movies.length, 'upcoming movies from TMDb');
        return {
          Search: movies,
          totalResults: response.total_results?.toString() || movies.length.toString(),
          Response: 'True',
          page: pageParam,
          total_pages: response.total_pages || 1,
        };
      } catch (error) {
        console.error('Error fetching upcoming movies from TMDb:', error);
        return {
          Search: [],
          totalResults: '0',
          Response: 'False',
          page: pageParam,
          total_pages: 1,
        };
      }
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage: any) => {
      const currentPage = lastPage.page;
      const totalPages = lastPage.total_pages;
      return currentPage < totalPages ? currentPage + 1 : undefined;
    },
    staleTime: 30 * 60 * 1000, // 30 minutes
    gcTime: 60 * 60 * 1000, // 1 hour
  });
}

// Enhanced featured movies hook with pagination
export function useFeaturedMoviesWithPagination() {
  return useInfiniteQuery({
    queryKey: ['movies', 'featured', 'tmdb', 'paginated'],
    queryFn: async ({ pageParam = 1 }: { pageParam: number }) => {
      try {
        console.log('Fetching featured movies from TMDb...');
        const response = await tmdbApi.fetchTMDB<any>(`/movie/popular?page=${pageParam}`);
        console.log('TMDb featured movies response:', response);
        
        if (!response.results || !Array.isArray(response.results)) {
          console.log('No results found in TMDb featured movies response');
          return {
            Search: [],
            totalResults: '0',
            Response: 'False',
            page: pageParam,
            total_pages: 1,
          };
        }

        const movies = response.results.map((movie: any) => {
          console.log('Converting TMDb movie:', movie.title);
          return tmdbApi.convertToAppMovie(movie);
        });

        console.log('Successfully converted', movies.length, 'featured movies from TMDb');
        return {
          Search: movies,
          totalResults: response.total_results?.toString() || movies.length.toString(),
          Response: 'True',
          page: pageParam,
          total_pages: response.total_pages || 1,
        };
      } catch (error) {
        console.error('Error fetching featured movies from TMDb:', error);
        return {
          Search: [],
          totalResults: '0',
          Response: 'False',
          page: pageParam,
          total_pages: 1,
        };
      }
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage: any) => {
      const currentPage = lastPage.page;
      const totalPages = lastPage.total_pages;
      return currentPage < totalPages ? currentPage + 1 : undefined;
    },
    staleTime: 30 * 60 * 1000, // 30 minutes
    gcTime: 60 * 60 * 1000, // 1 hour
  });
}

// TMDb-based search movies hook
export function useSearchMoviesTMDB(query: string) {
  return useInfiniteQuery({
    queryKey: ['movies', 'search', 'tmdb', query],
    queryFn: async ({ pageParam = 1 }: { pageParam: number }) => {
      try {
        const encodedQuery = encodeURIComponent(query);
        const response = await tmdbApi.fetchTMDB<any>(`/search/movie?query=${encodedQuery}&page=${pageParam}&include_adult=false`);
        
        return {
          Search: response.results?.map((movie: any) => tmdbApi.convertToAppMovie(movie)) || [],
          totalResults: response.total_results?.toString() || '0',
          Response: 'True',
          page: pageParam,
          total_pages: response.total_pages || 1,
        };
      } catch (error) {
        console.error('TMDb search error, falling back to direct search:', error);
        // Fallback to direct TMDb search without utils
        return tmdbApi.searchMovies(query, pageParam);
      }
    },
    initialPageParam: 1,
    enabled: query.length > 2,
    getNextPageParam: (lastPage: any) => {
      const currentPage = lastPage.page;
      const totalPages = lastPage.total_pages;
      return currentPage < totalPages ? currentPage + 1 : undefined;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Now Playing Movies hook with pagination
export function useNowPlayingMovies() {
  return useInfiniteQuery({
    queryKey: ['movies', 'now-playing', 'tmdb'],
    queryFn: async ({ pageParam = 1 }: { pageParam: number }) => {
      const response = await tmdbApi.fetchTMDB<any>(`/movie/now_playing?page=${pageParam}`);
      return {
        Search: response.results?.map((movie: any) => tmdbApi.convertToAppMovie(movie)) || [],
        totalResults: response.total_results?.toString() || '0',
        Response: 'True',
        page: pageParam,
        total_pages: response.total_pages || 1,
      };
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage: any) => {
      const currentPage = lastPage.page;
      const totalPages = lastPage.total_pages;
      return currentPage < totalPages ? currentPage + 1 : undefined;
    },
    staleTime: 30 * 60 * 1000, // 30 minutes
    gcTime: 60 * 60 * 1000, // 1 hour
  });
}