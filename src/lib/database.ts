import Dexie, { Table } from 'dexie';

export interface Movie {
  imdbID: string;
  Title: string;
  Year: string;
  Type: string;
  Poster: string;
}

export interface WatchlistItem {
  imdbID: string;
  movie: MovieDetails;
  addedAt: Date;
}

export interface MovieDetails {
  Title: string;
  Year: string;
  Rated: string;
  Released: string;
  Runtime: string;
  Genre: string;
  Director: string;
  Writer: string;
  Actors: string;
  Plot: string;
  Language: string;
  Country: string;
  Awards: string;
  Poster: string;
  Ratings: {
    Source: string;
    Value: string;
  }[];
  Metascore: string;
  imdbRating: string;
  imdbVotes: string;
  imdbID: string;
  Type: string;
  DVD?: string;
  BoxOffice?: string;
  Production?: string;
  Website?: string;
  Response: string;
  tmdb_id?: number; // TMDb ID for streaming providers
}

export interface CachedMovieDetails extends MovieDetails {
  cachedAt: Date;
  lastAccessed: Date;
}

export interface OMDBSearchResponse {
  Search: Movie[];
  totalResults: string;
  Response: string;
  Error?: string;
}

export interface CachedSearchResult {
  id?: number;
  query: string;
  page: number;
  result: OMDBSearchResponse;
  cachedAt: Date;
}

class MovieDatabase extends Dexie {
  watchlist!: Table<WatchlistItem>;
  movieDetailsCache!: Table<CachedMovieDetails>;
  searchCache!: Table<CachedSearchResult>;

  constructor() {
    super('MovieCatalogDB_v3'); // Updated database version
    this.version(1).stores({
      watchlist: 'imdbID, addedAt',
      movieDetailsCache: 'imdbID, cachedAt, lastAccessed',
      searchCache: '++id, query, page, cachedAt'
    });
  }
}

export const db = new MovieDatabase();

// Cache management functions
export async function getCachedMovieDetails(imdbID: string): Promise<MovieDetails | null> {
  try {
    const cached = await db.movieDetailsCache.get(imdbID);
    if (!cached) return null;

    // Check if cache is still valid (30 minutes for movie details)
    const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);
    if (cached.cachedAt < thirtyMinutesAgo) {
      // Cache expired, remove it
      await db.movieDetailsCache.delete(imdbID);
      return null;
    }

    // Update last accessed time
    await db.movieDetailsCache.update(imdbID, { lastAccessed: new Date() });
    
    // Return MovieDetails without cache metadata
    const { cachedAt, lastAccessed, ...movieDetails } = cached;
    return movieDetails;
  } catch (error) {
    console.error('Error getting cached movie details:', error);
    return null;
  }
}

export async function setCachedMovieDetails(movieDetails: MovieDetails): Promise<void> {
  try {
    const cachedDetails: CachedMovieDetails = {
      ...movieDetails,
      cachedAt: new Date(),
      lastAccessed: new Date()
    };
    await db.movieDetailsCache.put(cachedDetails);
  } catch (error) {
    console.error('Error caching movie details:', error);
  }
}

export async function getCachedSearchResult(query: string, page: number): Promise<OMDBSearchResponse | null> {
  try {
    const cached = await db.searchCache
      .where(['query', 'page'])
      .equals([query.toLowerCase(), page])
      .first();
    
    if (!cached) return null;

    // Check if cache is still valid (15 minutes for search results)
    const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000);
    if (cached.cachedAt < fifteenMinutesAgo) {
      // Cache expired, remove it
      await db.searchCache.delete(cached.id!);
      return null;
    }

    return cached.result;
  } catch (error) {
    console.error('Error getting cached search result:', error);
    return null;
  }
}

export async function setCachedSearchResult(query: string, page: number, result: OMDBSearchResponse): Promise<void> {
  try {
    await db.searchCache.add({
      query: query.toLowerCase(),
      page,
      result,
      cachedAt: new Date()
    });
  } catch (error) {
    console.error('Error caching search result:', error);
  }
}

// Clean up old cache entries (called periodically)
export async function cleanupCache(): Promise<void> {
  try {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    
    // Remove old search cache entries (older than 1 hour)
    await db.searchCache.where('cachedAt').below(oneHourAgo).delete();
    
    // Remove old movie details cache entries that haven't been accessed in 24 hours
    await db.movieDetailsCache.where('lastAccessed').below(oneDayAgo).delete();
    
    console.log('Cache cleanup completed');
  } catch (error) {
    console.error('Error during cache cleanup:', error);
  }
}

// Helper function to clear old database if needed
export async function clearOldDatabase() {
  try {
    await Dexie.delete('MovieCatalogDB');
    await Dexie.delete('MovieCatalogDB_v2');
    console.log('Old databases cleared successfully');
  } catch (error) {
    console.log('No old database to clear or error clearing:', error);
  }
}