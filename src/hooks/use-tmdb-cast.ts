import { useQuery } from '@tanstack/react-query';
import { tmdbApi } from './use-movies';

interface CastMember {
  name: string;
  image: string | null;
  character?: string;
}

export function useTMDbCast(tmdbId: string | null) {
  return useQuery({
    queryKey: ['tmdb-cast', tmdbId],
    queryFn: async () => {
      try {
        const cast = await tmdbApi.getCastWithImages(tmdbId!);
        return cast;
      } catch (error) {
        console.warn('Cast API temporarily unavailable, returning empty array');
        return []; // Return empty array instead of throwing
      }
    },
    enabled: Boolean(tmdbId),
    staleTime: 1000 * 60 * 60, // 1 hour - cast data doesn't change frequently
    gcTime: 1000 * 60 * 60 * 2, // 2 hours
    retry: false, // Don't retry failed requests for now
  });
}

// Enhanced cast hook that maintains backwards compatibility
export function useEnhancedTMDbCast(tmdbId: string | null) {
  const { data: cast = [], isLoading: loading, error } = useTMDbCast(tmdbId);

  return {
    cast,
    loading,
    error: error ? 'Failed to fetch cast information' : null,
    hasImages: cast.length > 0
  };
}