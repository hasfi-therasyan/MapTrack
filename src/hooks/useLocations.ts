import { useQuery } from '@tanstack/react-query';
import { Location } from '../types';

interface LocationsResponse {
  locations: Location[];
}

export function useLocations() {
  return useQuery<LocationsResponse>({
    queryKey: ['locations'],
    queryFn: async () => {
      const response = await fetch('/api/locations');
      if (!response.ok) {
        throw new Error('Failed to fetch locations');
      }
      return response.json();
    },
  });
}
