import { useQuery } from '@tanstack/react-query';
import { AssetWithLocation } from '../types';

interface MapAssetsResponse {
  assets: AssetWithLocation[];
  total: number;
}

export function useMapAssets() {
  return useQuery<MapAssetsResponse>({
    queryKey: ['map-assets'],
    queryFn: async () => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 second timeout
      
      try {
        const response = await fetch('/api/assets/map', {
          signal: controller.signal,
          headers: {
            'Cache-Control': 'no-cache',
          },
        });
        clearTimeout(timeoutId);
        
        if (!response.ok) {
          throw new Error(`Failed to fetch map assets: ${response.status} ${response.statusText}`);
        }
        return response.json();
      } catch (error) {
        clearTimeout(timeoutId);
        if (error instanceof Error && error.name === 'AbortError') {
          throw new Error('Request timed out. Please try again.');
        }
        throw error;
      }
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes (renamed from cacheTime in newer versions)
    retry: 2, // Retry failed requests twice
    retryDelay: 1000, // Simple 1 second delay
    refetchOnWindowFocus: false, // Don't refetch when window gains focus
    refetchOnMount: false, // Don't always refetch on mount (use cache)
    refetchOnReconnect: true, // Refetch when reconnecting
  });
}
