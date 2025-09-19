import { useQuery } from '@tanstack/react-query';
import { AssetWithLocation } from '../types';

interface AssetsResponse {
  assets: AssetWithLocation[];
  total: number;
  hasMore: boolean;
}

interface UseAssetsOptions {
  limit?: number;
  offset?: number;
  type?: string;
  condition?: string;
  assigned?: string;
}

export function useAssets(options: UseAssetsOptions = {}) {
  return useQuery<AssetsResponse>({
    queryKey: ['assets', options],
    queryFn: async () => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 second timeout
      
      try {
        const params = new URLSearchParams();
        
        // Set default limit to 2000 for comprehensive data loading
        const limit = options.limit || 2000;
        params.append('limit', limit.toString());
        
        if (options.offset) params.append('offset', options.offset.toString());
        if (options.type) params.append('type', options.type);
        if (options.condition) params.append('condition', options.condition);
        if (options.assigned) params.append('assigned', options.assigned);

        const response = await fetch(`/api/assets?${params.toString()}`, {
          signal: controller.signal
        });
        clearTimeout(timeoutId);
        
        if (!response.ok) {
          throw new Error('Failed to fetch assets');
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
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes (renamed from cacheTime in newer versions)
    retry: 2,
    retryDelay: 1000,
  });
}

export function useAsset(id: string) {
  return useQuery<AssetWithLocation>({
    queryKey: ['asset', id],
    queryFn: async () => {
      const response = await fetch(`/api/assets/${id}`);
      if (!response.ok) {
        throw new Error('Failed to fetch asset');
      }
      return response.json();
    },
    enabled: !!id,
  });
}
