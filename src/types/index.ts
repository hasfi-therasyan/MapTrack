export interface Asset {
  id: string;
  qr_code_id: string;
  name: string;
  type: 'vehicle' | 'laptop' | 'tool' | 'sensor' | string;
  condition: 'New' | 'Good' | 'Fair' | 'Poor' | 'Damaged' | 'Written Off';
  location_id: string;
  geolocation: {
    lat: number;
    lng: number;
  };
  last_seen_at: string;
  assigned_to: string | null;
  tags: string[];
  image_url: string | null;
}

export interface Location {
  id: string;
  name: string;
  address: string;
  geofence: {
    type: 'Polygon';
    coordinates: number[][][];
  };
}

export interface AssetWithLocation extends Asset {
  location?: Location;
}

export interface ClusterProperties {
  cluster: boolean;
  cluster_id?: number;
  point_count?: number;
  point_count_abbreviated?: string;
}

export interface MapViewport {
  latitude: number;
  longitude: number;
  zoom: number;
}








