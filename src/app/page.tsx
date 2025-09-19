'use client';

import { useState, useCallback, useMemo, useEffect } from 'react';
import { useAssets } from '../hooks/useAssets';
import { useMapAssets } from '../hooks/useMapAssets';
import { AssetWithLocation } from '../types';
import MapView from '../components/MapView';
import AssetList from '../components/AssetList';
import AssetDetails from '../components/AssetDetails';
import dynamic from 'next/dynamic';

// Lazy load components for better performance
const AnalyticsDashboard = dynamic(() => import('../components/AnalyticsDashboard'), {
  loading: () => <div className="p-6"><div className="animate-pulse space-y-4"><div className="h-8 bg-gray-200 rounded w-1/4"></div><div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">{[...Array(4)].map((_, i) => (<div key={i} className="h-24 bg-gray-200 rounded-lg"></div>))}</div></div></div>
});

const RealTimeTracker = dynamic(() => import('../components/RealTimeTracker'), {
  loading: () => <div className="p-6"><div className="animate-pulse space-y-4"><div className="h-8 bg-gray-200 rounded w-1/3"></div><div className="space-y-3">{[...Array(5)].map((_, i) => (<div key={i} className="h-16 bg-gray-200 rounded-lg"></div>))}</div></div></div>
});

const MaintenanceScheduler = dynamic(() => import('../components/MaintenanceScheduler'), {
  loading: () => <div className="p-6"><div className="animate-pulse space-y-4"><div className="h-8 bg-gray-200 rounded w-1/3"></div><div className="grid grid-cols-4 gap-4">{[...Array(4)].map((_, i) => (<div key={i} className="h-20 bg-gray-200 rounded-lg"></div>))}</div></div></div>
});

import { Dialog } from '@headlessui/react';
import { X, Map, BarChart3, Radio, Calendar, Settings } from 'lucide-react';
import MagicEdge from '../components/MagicEdge';

export default function HomePage() {
  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(null);
  const [showAssetDetails, setShowAssetDetails] = useState(false);
  const [activeTab, setActiveTab] = useState<'map' | 'analytics' | 'tracker' | 'maintenance'>('map');
  const [viewMode, setViewMode] = useState<'pins' | 'clusters' | 'heatmap'>('pins');
  const [loadingTimeout, setLoadingTimeout] = useState(false);
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [viewport, setViewport] = useState({
    latitude: -37.8136,
    longitude: 144.9631,
    zoom: 10,
    bearing: 0,
    pitch: 0
  });

  // Check if this is a refresh (after auto-recovery)
  useEffect(() => {
    const isRefresh = sessionStorage.getItem('maptrack-refresh');
    if (isRefresh) {
      sessionStorage.removeItem('maptrack-refresh');
      // Skip loading state if this is a refresh
      return;
    }
  }, []);

  // Load assets data for map view (all assets for clustering)
  const { data: mapAssetsData, isLoading: mapLoading, error: mapError } = useMapAssets();
  
  // Load comprehensive assets for list view with pagination
  const { data: listAssetsData, isLoading: listLoading, error: listError } = useAssets(
    activeTab === 'map' ? { limit: 2000 } : { limit: 0 }
  );

  // Use appropriate data based on active tab
  const assetsData = activeTab === 'map' ? mapAssetsData : listAssetsData;
  const isLoading = activeTab === 'map' ? mapLoading : listLoading;
  const error = activeTab === 'map' ? mapError : listError;
  
  // Get assets array safely
  const mapAssets = (mapAssetsData as any)?.assets || [];
  const listAssets = (listAssetsData as any)?.assets || [];
  const assets = activeTab === 'map' ? mapAssets : listAssets;

  // Set loading timeout to prevent infinite loading
  useEffect(() => {
    if (isLoading) {
      const timeout = setTimeout(() => {
        setLoadingTimeout(true);
      }, 10000); // 10 second timeout
      
      return () => clearTimeout(timeout);
    } else {
      setLoadingTimeout(false);
    }
  }, [isLoading]);
  
  // Extract locations from map data for geofences
  const locations = useMemo(() => {
    if (!mapAssetsData) return [];
    const locationMap: { [key: string]: any } = {};
    mapAssets.forEach((asset: any) => {
      if (asset.location && !locationMap[asset.location.id]) {
        locationMap[asset.location.id] = asset.location;
      }
    });
    return Object.values(locationMap);
  }, [mapAssetsData]);

  const handleViewportChange = useCallback((newViewport: { latitude: number; longitude: number; zoom: number }) => {
    setViewport(prev => ({
      ...prev,
      latitude: newViewport.latitude,
      longitude: newViewport.longitude,
      zoom: newViewport.zoom
    }));
  }, []);

  const handleViewModeChange = useCallback((mode: 'pins' | 'clusters' | 'heatmap') => {
    setViewMode(mode);
  }, []);

  const handleAssetSelect = useCallback((asset: AssetWithLocation) => {
    setSelectedAssetId(asset.id);
    setShowAssetDetails(true);
    
    // Convert coordinates to numbers for precise positioning
    const lat = Number(asset.geolocation.lat);
    const lng = Number(asset.geolocation.lng);
    
    // Center map on the selected asset with optimal zoom for SaaS precision
    setViewport({
      latitude: lat,
      longitude: lng,
      zoom: 18, // Optimal zoom for asset detail view in SaaS applications
      bearing: 0,
      pitch: 0
    });
  }, []);

  const handleCloseDetails = useCallback(() => {
    setShowAssetDetails(false);
    setSelectedAssetId(null);
  }, []);

  const toggleSidebar = useCallback(() => {
    setSidebarVisible(prev => !prev);
  }, []);


  if (error) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Assets</h2>
          <p className="text-gray-600">Failed to load asset data. Please try again later.</p>
        </div>
      </div>
    );
  }

  // Show loading state for initial load
  if ((isLoading && !loadingTimeout) || (!mapAssetsData || mapAssets.length === 0)) {
    return (
      <div className="h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="text-center max-w-md mx-auto">
          <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Settings className="w-8 h-8 text-white animate-pulse" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Loading MapTrack</h2>
          <p className="text-gray-600 mb-6">
            {isLoading ? 'Loading asset data...' : 'Initializing map and assets...'}
          </p>
          <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 h-2 rounded-full animate-pulse" style={{ width: isLoading ? '80%' : '60%' }}></div>
          </div>
          <p className="text-sm text-gray-500">
            {isLoading ? 'Fetching data from server...' : 'This may take a moment on first load'}
          </p>
          {mapError && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600">
                Error loading data. Please refresh the page.
              </p>
            </div>
          )}
          {loadingTimeout && (
            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-yellow-600">
                Loading is taking longer than expected. Please refresh the page.
              </p>
              <button 
                onClick={() => window.location.reload()} 
                className="mt-2 px-4 py-2 bg-yellow-600 text-white rounded-md text-sm hover:bg-yellow-700"
              >
                Refresh Page
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'map':
        return (
          <div className="h-screen bg-gray-50 overflow-hidden relative">
            {/* Magic Edge - Creative Sidebar Toggle */}
            <MagicEdge onToggle={toggleSidebar} isVisible={sidebarVisible} />

            {/* Full Screen Map Area - Always takes full width */}
            <div className="relative w-full h-full bg-gray-100">
              {mapLoading ? (
                <div className="w-full h-full flex items-center justify-center">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                    <p className="text-gray-600 text-sm">Loading map...</p>
                  </div>
                </div>
              ) : (
                <MapView
                  assets={mapAssets}
                  locations={locations as any}
                  selectedAssetId={selectedAssetId || undefined}
                  onAssetSelect={handleAssetSelect}
                  viewport={viewport}
                  onViewportChange={handleViewportChange}
                  viewMode={viewMode}
                  onViewModeChange={handleViewModeChange}
                  sidebarVisible={sidebarVisible}
                />
              )}
            </div>

            {/* Overlay Sidebar - Slides in from the left edge of the map area */}
            <div className={`
              absolute left-0 w-80 bg-white/95 backdrop-blur-sm border-r border-gray-200/50 shadow-xl shadow-blue-500/5 z-40
              transition-all duration-500 ease-in-out transform
              ${sidebarVisible 
                ? 'translate-x-0 opacity-100' 
                : '-translate-x-full opacity-0 pointer-events-none'
              }
            `} style={{
              top: 0,
              height: '100%'
            }}>
              {/* Animated Header with Close Button */}
              <div className="p-6 border-b border-gray-200/50 bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800 text-white relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-transparent"></div>
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                        <Map className="w-6 h-6" />
                      </div>
                      <div>
                        <h2 className="text-xl font-bold">Asset Map</h2>
                        <p className="text-blue-100 text-sm">Interactive asset tracking</p>
                      </div>
                    </div>
                    <button
                      onClick={toggleSidebar}
                      className="p-2 hover:bg-white/20 rounded-lg transition-colors group"
                    >
                      <X className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
                    </button>
                  </div>
                  <div className="flex items-center gap-2 text-blue-100">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    <span className="text-sm">Live tracking active</span>
                  </div>
                </div>
              </div>
              
              {/* Animated Content Area */}
              <div className="flex-1 overflow-hidden bg-gradient-to-b from-white/90 to-white/80">
                <AssetList
                  assets={listAssets}
                  selectedAssetId={selectedAssetId || undefined}
                  onAssetSelect={handleAssetSelect}
                  isLoading={listLoading}
                />
              </div>
            </div>
          </div>
        );
      case 'analytics':
        return <AnalyticsDashboard />;
      case 'tracker':
        return <RealTimeTracker />;
      case 'maintenance':
        return <MaintenanceScheduler />;
      default:
        return null;
    }
  };

  const tabs = [
    { id: 'map', label: 'Asset Map', icon: Map, description: 'Interactive map view' },
    { id: 'analytics', label: 'Analytics', icon: BarChart3, description: 'Data insights' },
    { id: 'tracker', label: 'Real-Time', icon: Radio, description: 'Live tracking' },
    { id: 'maintenance', label: 'Maintenance', icon: Calendar, description: 'Scheduling' }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header with Tabs */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-slate-200/60 shadow-sm">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl flex items-center justify-center">
                <Settings className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">MapTrack Asset Management</h1>
                <p className="text-gray-600">Enterprise asset tracking and management platform</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm text-green-600">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span>System Online</span>
            </div>
          </div>
          
          {/* Tab Navigation */}
          <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-md text-sm font-medium transition-all duration-200 ${
                    activeTab === tab.id
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span className="sm:hidden">{tab.label.split(' ')[0]}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1">
        {renderActiveTab()}
      </div>

      {/* Asset Details Modal with Glassmorphism */}
      <Dialog open={showAssetDetails} onClose={handleCloseDetails} className="relative z-50">
        <div className="fixed inset-0 bg-black/50 backdrop-blur-md" aria-hidden="true" />
        <div className="fixed inset-0 flex items-center justify-center p-4">
          <Dialog.Panel className="mx-auto max-w-3xl w-full bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl shadow-blue-500/10 border border-white/20 overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="flex items-center justify-between p-6 border-b border-white/20 bg-gradient-to-r from-blue-600/90 to-blue-700/90 backdrop-blur-sm text-white">
              <Dialog.Title className="text-xl font-bold flex items-center gap-3">
                <div className="w-8 h-8 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                  </svg>
                </div>
                Asset Details
              </Dialog.Title>
              <button
                onClick={handleCloseDetails}
                className="text-white/80 hover:text-white hover:bg-white/20 p-2 rounded-xl transition-all duration-200 backdrop-blur-sm"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="p-6 max-h-[70vh] overflow-y-auto bg-gradient-to-b from-white/90 to-white/80">
              {selectedAssetId && (() => {
                const selectedAsset = [...mapAssets, ...listAssets].find(asset => asset.id === selectedAssetId);
                return selectedAsset ? <AssetDetails asset={selectedAsset} /> : <AssetDetails assetId={selectedAssetId} />;
              })()}
            </div>
          </Dialog.Panel>
        </div>
      </Dialog>
    </div>
  );
}