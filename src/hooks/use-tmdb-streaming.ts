import { useQuery } from '@tanstack/react-query';
import { tmdbApi } from './use-movies';

export interface TMDbStreamingProvider {
  display_priority: number;
  logo_path: string;
  provider_id: number;
  provider_name: string;
}

export interface TMDbStreamingData {
  subscription?: TMDbStreamingProvider[];
  rent?: TMDbStreamingProvider[];
  buy?: TMDbStreamingProvider[];
  free?: TMDbStreamingProvider[];
}

export function useTMDbStreaming(tmdbId: string, region = 'US') {
  return useQuery({
    queryKey: ['tmdb-streaming', tmdbId, region],
    queryFn: async () => {
      try {
        const providers = await tmdbApi.getWatchProviders(tmdbId, region);
        return providers;
      } catch (error) {
        console.warn('Streaming providers API temporarily unavailable');
        return null; // Return null instead of throwing
      }
    },
    enabled: Boolean(tmdbId),
    staleTime: 1000 * 60 * 60, // 1 hour - streaming data doesn't change frequently
    gcTime: 1000 * 60 * 60 * 2, // 2 hours
    retry: false, // Don't retry failed requests for now
  });
}