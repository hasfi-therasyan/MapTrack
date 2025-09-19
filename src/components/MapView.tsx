'use client';

import { useState, useCallback, useMemo } from 'react';
import Map, { Marker, Popup, Source, Layer } from 'react-map-gl/maplibre';
import { AssetWithLocation, Location } from '../types';
import { Car, Laptop, Wrench, Activity, Settings, MapPin, Layers, Eye, EyeOff } from 'lucide-react';
import AssetPopup from './AssetPopup';

interface MapViewProps {
  assets: AssetWithLocation[];
  locations?: Location[];
  selectedAssetId?: string;
  onAssetSelect: (asset: AssetWithLocation) => void;
  viewport: {
    latitude: number;
    longitude: number;
    zoom: number;
  };
  onViewportChange: (viewport: {
    latitude: number;
    longitude: number;
    zoom: number;
  }) => void;
  viewMode?: 'pins' | 'clusters' | 'heatmap';
  onViewModeChange?: (mode: 'pins' | 'clusters' | 'heatmap') => void;
  sidebarVisible?: boolean;
}

// Use environment variable for API key, fallback to hardcoded key
const MAPTILER_API_KEY = process.env.NEXT_PUBLIC_MAPTILER_API_KEY || 'RK04im0aH35gN5VWTc95';
const MAPTILER_STYLE = `https://api.maptiler.com/maps/streets-v2/style.json?key=${MAPTILER_API_KEY}`;


export default function MapView({ 
  assets, 
  locations = [], 
  selectedAssetId, 
  onAssetSelect, 
  viewport, 
  onViewportChange,
  viewMode = 'pins',
  onViewModeChange,
  sidebarVisible = false
}: MapViewProps) {
  const [popupInfo, setPopupInfo] = useState<{
    asset: AssetWithLocation;
    coordinates: [number, number];
    cluster?: any;
  } | null>(null);
  const [showGeofences, setShowGeofences] = useState(true);

  const getAssetIcon = useCallback((type: string, condition: string) => {
    const baseClasses = "w-10 h-10 p-2 rounded-full text-white shadow-lg border-2 border-white flex items-center justify-center relative z-50";
    
    // Enhanced condition-based styling with better visual distinction
    const conditionClasses = {
      'New': 'bg-gradient-to-br from-emerald-500 to-emerald-600 ring-2 ring-emerald-200',
      'Good': 'bg-gradient-to-br from-blue-500 to-blue-600 ring-2 ring-blue-200',
      'Fair': 'bg-gradient-to-br from-yellow-500 to-yellow-600 ring-2 ring-yellow-200',
      'Poor': 'bg-gradient-to-br from-orange-500 to-orange-600 ring-2 ring-orange-200',
      'Damaged': 'bg-gradient-to-br from-red-500 to-red-600 ring-2 ring-red-200',
      'Written Off': 'bg-gradient-to-br from-gray-500 to-gray-600 ring-2 ring-gray-200',
    };

    // Enhanced icon mapping with better type representation
    const iconMap = {
      vehicle: <Car className="w-6 h-6" />,
      laptop: <Laptop className="w-6 h-6" />,
      tool: <Wrench className="w-6 h-6" />,
      sensor: <Activity className="w-6 h-6" />,
      equipment: <Settings className="w-6 h-6" />,
      furniture: <MapPin className="w-6 h-6" />,
      default: <MapPin className="w-6 h-6" />,
    };

    return (
      <div className={`${baseClasses} ${conditionClasses[condition as keyof typeof conditionClasses] || 'bg-gradient-to-br from-gray-500 to-gray-600 ring-2 ring-gray-200'}`}>
        {iconMap[type as keyof typeof iconMap] || iconMap.default}
      </div>
    );
  }, []);

  // MapTiler-optimized marker rendering
  const renderAssetPin = useCallback((asset: AssetWithLocation, isSelected: boolean = false) => {
    const conditionColors = {
      'New': '#10b981', // emerald-500
      'Good': '#3b82f6', // blue-500
      'Fair': '#eab308', // yellow-500
      'Poor': '#f97316', // orange-500
      'Damaged': '#ef4444', // red-500
      'Written Off': '#6b7280', // gray-500
    };

    const color = conditionColors[asset.condition as keyof typeof conditionColors] || '#6b7280';
    
    // Dynamic sizing based on zoom for better visibility
    const getPinSize = () => {
      if (isSelected) {
        return viewport.zoom >= 18 ? 24 : viewport.zoom >= 15 ? 20 : 16;
      }
      return viewport.zoom >= 18 ? 18 : viewport.zoom >= 15 ? 14 : 12;
    };

    const size = getPinSize();
    const borderWidth = isSelected ? 3 : 2;

    return (
      <div 
        style={{ 
          width: size, 
          height: size,
          backgroundColor: color,
          borderRadius: '50%',
          border: `${borderWidth}px solid white`,
          boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
          cursor: 'pointer',
          position: 'relative',
          zIndex: isSelected ? 1000 : 1,
          // Ensure the marker is properly centered
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      />
    );
  }, [viewport.zoom]);

  const handleMarkerClick = useCallback((asset: AssetWithLocation, coordinates: [number, number]) => {
    setPopupInfo({ asset, coordinates });
    onAssetSelect(asset);
  }, [onAssetSelect]);


  const handleMapClick = useCallback(() => {
    setPopupInfo(null);
  }, []);

  // Debounced viewport update to prevent excessive re-renders
  const handleViewportChange = useCallback((newViewport: any) => {
    // Only update if there's a significant change to prevent micro-movements
    const zoomDiff = Math.abs(newViewport.zoom - viewport.zoom);
    const latDiff = Math.abs(newViewport.latitude - viewport.latitude);
    const lngDiff = Math.abs(newViewport.longitude - viewport.longitude);
    
    if (zoomDiff > 0.1 || latDiff > 0.0001 || lngDiff > 0.0001) {
      onViewportChange(newViewport);
    }
  }, [onViewportChange, viewport]);

  // Generate geofence GeoJSON data - optimized
  const geofenceData = useMemo(() => {
    if (!showGeofences || !locations || locations.length === 0) return null;
    
    try {
      return {
        type: 'FeatureCollection' as const,
        features: locations.map(location => ({
          type: 'Feature' as const,
          properties: {
            id: location.id,
            name: location.name,
            address: location.address
          },
          geometry: {
            type: 'Polygon' as const,
            coordinates: location.geofence.coordinates
          }
        }))
      };
    } catch (error) {
      console.warn('Error generating geofence data:', error);
      return null;
    }
  }, [locations, showGeofences]);

  // Generate heatmap data - optimized
  const heatmapData = useMemo(() => {
    if (viewMode !== 'heatmap' || !assets || assets.length === 0) return null;
    
    try {
      return {
        type: 'FeatureCollection' as const,
        features: assets
          .filter(asset => {
            const lng = Number(asset.geolocation.lng);
            const lat = Number(asset.geolocation.lat);
            return !isNaN(lng) && !isNaN(lat) && lng !== 0 && lat !== 0;
          })
          .slice(0, 1000) // Limit to 1000 points for performance
          .map(asset => ({
            type: 'Feature' as const,
            properties: {
              weight: 1
            },
            geometry: {
              type: 'Point' as const,
              coordinates: [Number(asset.geolocation.lng), Number(asset.geolocation.lat)]
            }
          }))
      };
    } catch (error) {
      console.warn('Error generating heatmap data:', error);
      return null;
    }
  }, [assets, viewMode]);

  // Helper function to check if asset is within any geofence
  const isAssetInGeofence = useCallback((asset: any) => {
    if (!locations || locations.length === 0) return true; // Show all if no geofences
    
    const assetLng = parseFloat(asset.geolocation.lng.toString());
    const assetLat = parseFloat(asset.geolocation.lat.toString());
    
    return locations.some(location => {
      const geofence = location.geofence.coordinates[0];
      if (!geofence || geofence.length < 3) return false;
      
      // Simple point-in-polygon check
      let inside = false;
      for (let i = 0, j = geofence.length - 1; i < geofence.length; j = i++) {
        const xi = geofence[i][0], yi = geofence[i][1];
        const xj = geofence[j][0], yj = geofence[j][1];
        
        if (((yi > assetLat) !== (yj > assetLat)) && 
            (assetLng < (xj - xi) * (assetLat - yi) / (yj - yi) + xi)) {
          inside = !inside;
        }
      }
      return inside;
    });
  }, [locations]);

  // Intelligent zoom-based marker visibility system
  const assetPins = useMemo(() => {
    const validAssets = assets.filter((asset) => {
      const lng = Number(asset.geolocation.lng);
      const lat = Number(asset.geolocation.lat);
      return !isNaN(lng) && !isNaN(lat) && lng !== 0 && lat !== 0 && isAssetInGeofence(asset);
    });

    // Debug: Log marker count
    console.log('Rendering asset pins:', validAssets.length, 'out of', assets.length, 'total assets');

    // Smart visibility logic based on zoom levels
    const getVisibilityConfig = () => {
      const zoom = viewport.zoom;
      
      if (zoom < 8) {
        return { showPins: false, maxPins: 0, showClusters: true };
      } else if (zoom < 10) {
        return { showPins: false, maxPins: 0, showClusters: true };
      } else if (zoom < 12) {
        return { showPins: true, maxPins: 20, showClusters: false };
      } else if (zoom < 15) {
        return { showPins: true, maxPins: 50, showClusters: false };
      } else if (zoom < 18) {
        return { showPins: true, maxPins: 100, showClusters: false };
      } else {
        return { showPins: true, maxPins: 200, showClusters: false };
      }
    };

    // Get visibility config for pin display
    const config = getVisibilityConfig();
    const selectedAsset = selectedAssetId ? validAssets.find(asset => asset.id === selectedAssetId) : null;
    
    // Always prioritize selected asset
    let assetsToShow: any[] = [];
    
    if (selectedAsset) {
      assetsToShow.push(selectedAsset);
    }
    
    // Add other assets based on visibility config
    if (config.showPins) {
      const otherAssets = validAssets.filter(asset => asset.id !== selectedAssetId);
      const maxOtherPins = selectedAsset ? config.maxPins - 1 : config.maxPins;
      const limitedOtherAssets = otherAssets.slice(0, maxOtherPins);
      assetsToShow = [...assetsToShow, ...limitedOtherAssets];
    }

    // Sort assets to prioritize selected asset
    const sortedAssets = assetsToShow.sort((a, b) => {
      if (a.id === selectedAssetId) return -1;
      if (b.id === selectedAssetId) return 1;
      return 0;
    });

    return sortedAssets.map((asset) => {
      // Use exact coordinates for maximum accuracy
      const lng = parseFloat(asset.geolocation.lng.toString());
      const lat = parseFloat(asset.geolocation.lat.toString());
      const isSelected = selectedAssetId === asset.id;
      
      return (
        <Marker
          key={`asset-${asset.id}`}
          longitude={lng}
          latitude={lat}
          anchor="bottom"
          pitchAlignment="map"
          rotationAlignment="map"
          onClick={(e) => {
            e.originalEvent.stopPropagation();
            handleMarkerClick(asset, [lng, lat]);
          }}
        >
          <div style={{ transform: 'translateY(50%)' }}>
            {renderAssetPin(asset, isSelected)}
          </div>
        </Marker>
      );
    });
  }, [assets, selectedAssetId, viewport.zoom, handleMarkerClick, renderAssetPin]);

  // Advanced clustering system for performance optimization
  const clusterMarkers = useMemo(() => {
    const validAssets = assets.filter((asset) => {
      const lng = Number(asset.geolocation.lng);
      const lat = Number(asset.geolocation.lat);
      const isValid = !isNaN(lng) && !isNaN(lat) && lng !== 0 && lat !== 0;
      const inGeofence = isAssetInGeofence(asset);
      
      return isValid && inGeofence;
    });

    if (validAssets.length === 0) return null;

    // Show clusters when in cluster mode
    if (viewMode !== 'clusters') return null;

    // Clustering based on zoom level
    const clusterDistance = viewport.zoom < 8 ? 0.02 : 
                           viewport.zoom < 9 ? 0.015 : 
                           viewport.zoom < 12 ? 0.01 : 
                           viewport.zoom < 15 ? 0.005 : 0.002;
    
    const clusters: Array<{
      center: { lng: number; lat: number };
      assets: AssetWithLocation[];
    }> = [];

    // Simple clustering algorithm
    validAssets.forEach(asset => {
      const lng = Number(asset.geolocation.lng);
      const lat = Number(asset.geolocation.lat);
      
      // Find existing cluster within distance
      let addedToCluster = false;
      for (const cluster of clusters) {
        const distance = Math.sqrt(
          Math.pow(lng - cluster.center.lng, 2) + Math.pow(lat - cluster.center.lat, 2)
        );
        
        if (distance < clusterDistance) {
          cluster.assets.push(asset);
          // Update cluster center (weighted average)
          cluster.center.lng = cluster.assets.reduce((sum, a) => sum + Number(a.geolocation.lng), 0) / cluster.assets.length;
          cluster.center.lat = cluster.assets.reduce((sum, a) => sum + Number(a.geolocation.lat), 0) / cluster.assets.length;
          addedToCluster = true;
          break;
        }
      }
      
      // Create new cluster if not added to existing one
      if (!addedToCluster) {
        clusters.push({
          center: { lng, lat },
          assets: [asset]
        });
      }
    });


    return clusters.map((cluster, index) => (
      <Marker
        key={`cluster-${index}`}
        longitude={cluster.center.lng}
        latitude={cluster.center.lat}
        anchor="center"
        pitchAlignment="map"
        rotationAlignment="map"
        onClick={(e) => {
          e.originalEvent.stopPropagation();
          // Show popup with cluster info
          setPopupInfo({
            asset: cluster.assets[0], // Use first asset as representative
            coordinates: [cluster.center.lng, cluster.center.lat],
            cluster: cluster // Add cluster info
          });
        }}
        style={{ zIndex: 1000 }}
      >
        <div className="cursor-pointer" style={{ zIndex: 1000 }}>
          {/* Simplified cluster marker for debugging */}
          <div 
            style={{
              width: 40,
              height: 40,
              backgroundColor: cluster.assets.length > 10 ? '#ef4444' :
                              cluster.assets.length > 5 ? '#f97316' :
                              cluster.assets.length > 2 ? '#eab308' : '#10b981',
              borderRadius: '50%',
              border: '3px solid white',
              boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '12px',
              fontWeight: 'bold',
              color: 'white',
              cursor: 'pointer'
            }}
          >
            {cluster.assets.length > 99 ? '99+' : cluster.assets.length}
          </div>
        </div>
      </Marker>
    ));
  }, [assets, viewport.zoom, viewMode, isAssetInGeofence]);

  // Calculate bounds to fit all assets
  const bounds = useMemo(() => {
    if (assets.length === 0) return null;
    
    const lats = assets.map(asset => Number(asset.geolocation.lat));
    const lngs = assets.map(asset => Number(asset.geolocation.lng));
    
    return {
      north: Math.max(...lats),
      south: Math.min(...lats),
      east: Math.max(...lngs),
      west: Math.min(...lngs),
    };
  }, [assets]);

  return (
    <div className="w-full h-full relative">
      {/* Control Panel */}
      <div className={`absolute top-4 bg-white/90 backdrop-blur-sm rounded-lg p-3 shadow-lg z-50 transition-all duration-500 ease-in-out ${
        sidebarVisible ? 'right-4' : 'right-4'
      }`}>
        <div className="flex flex-col gap-2">
          {/* View Mode Toggle */}
          <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => onViewModeChange?.('pins')}
              className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                viewMode === 'pins' ? 'bg-blue-500 text-white' : 'text-gray-600 hover:bg-gray-200'
              }`}
            >
              Pins
            </button>
            <button
              onClick={() => onViewModeChange?.('clusters')}
              className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                viewMode === 'clusters' ? 'bg-blue-500 text-white' : 'text-gray-600 hover:bg-gray-200'
              }`}
            >
              Clusters
            </button>
            <button
              onClick={() => onViewModeChange?.('heatmap')}
              className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                viewMode === 'heatmap' ? 'bg-blue-500 text-white' : 'text-gray-600 hover:bg-gray-200'
              }`}
            >
              Heatmap
            </button>
          </div>
          
          {/* Geofence Toggle */}
          <button
            onClick={() => setShowGeofences(!showGeofences)}
            className={`flex items-center gap-2 px-3 py-2 rounded text-xs font-medium transition-colors ${
              showGeofences ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
            }`}
          >
            {showGeofences ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            Geofences
          </button>
        </div>
      </div>

      
      <Map
        {...viewport}
        onMove={evt => handleViewportChange(evt.viewState)}
        onClick={handleMapClick}
        mapStyle={MAPTILER_STYLE}
        style={{ width: '100%', height: '100%' }}
        dragPan={true}
        dragRotate={false}
        scrollZoom={true}
        doubleClickZoom={true}
        maxBounds={[
          [144.5, -38.2], // Southwest corner (west, south)
          [145.5, -37.5]  // Northeast corner (east, north)
        ]}
        minZoom={8}
        maxZoom={20}
        // Simplified for better performance and stability
        renderWorldCopies={false}
        maxPitch={0}
        minPitch={0}
        onError={(error) => {
          console.warn('MapTiler error, this is normal for demo keys:', error);
        }}
      >
        {/* Geofences */}
        {geofenceData && (
          <Source id="geofences" type="geojson" data={geofenceData}>
            <Layer
              id="geofence-fill"
              type="fill"
              paint={{
                'fill-color': '#3B82F6',
                'fill-opacity': 0.1
              }}
            />
            <Layer
              id="geofence-stroke"
              type="line"
              paint={{
                'line-color': '#3B82F6',
                'line-width': 2,
                'line-opacity': 0.8
              }}
            />
          </Source>
        )}

        {/* Heatmap */}
        {heatmapData && (
          <Source id="heatmap" type="geojson" data={heatmapData}>
            <Layer
              id="heatmap-layer"
              type="heatmap"
              paint={{
                'heatmap-weight': {
                  property: 'weight',
                  type: 'identity'
                },
                'heatmap-intensity': [
                  'interpolate',
                  ['linear'],
                  ['zoom'],
                  0, 1,
                  15, 3
                ],
                'heatmap-color': [
                  'interpolate',
                  ['linear'],
                  ['heatmap-density'],
                  0, 'rgba(33,102,172,0)',
                  0.2, 'rgb(103,169,207)',
                  0.4, 'rgb(209,229,240)',
                  0.6, 'rgb(253,219,199)',
                  0.8, 'rgb(239,138,98)',
                  1, 'rgb(178,24,43)'
                ],
                'heatmap-radius': [
                  'interpolate',
                  ['linear'],
                  ['zoom'],
                  0, 2,
                  15, 20
                ],
                'heatmap-opacity': [
                  'interpolate',
                  ['linear'],
                  ['zoom'],
                  7, 1,
                  15, 0
                ]
              }}
            />
          </Source>
        )}


        {/* ASSET PINS - Always visible */}
        {assetPins}

        {/* CLUSTERS - Show when in clusters mode */}
        {viewMode === 'clusters' && clusterMarkers}

        {popupInfo && (
          <Popup
            longitude={popupInfo.coordinates[0]}
            latitude={popupInfo.coordinates[1]}
            onClose={() => setPopupInfo(null)}
            closeButton={true}
            closeOnClick={false}
            anchor="bottom"
          >
            {viewMode === 'clusters' ? (
              <div className="p-3 min-w-[200px]">
                <div className="text-sm font-semibold text-gray-800 mb-2">Cluster Information</div>
                <div className="text-xs text-gray-600 mb-2">
                  <strong>{popupInfo.cluster?.assets.length || 0}</strong> assets in this cluster
                </div>
                {popupInfo.asset && (
                  <div className="text-xs text-gray-600 mb-2">
                    Representative: <strong>{popupInfo.asset.name}</strong>
                  </div>
                )}
                <div className="text-xs text-blue-600">
                  Zoom in to see individual assets
                </div>
              </div>
            ) : (
              <AssetPopup asset={popupInfo.asset} />
            )}
          </Popup>
        )}
      </Map>
    </div>
  );
}