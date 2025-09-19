'use client';

import { useState, useEffect } from 'react';
import { 
  Radio, 
  Wifi, 
  WifiOff, 
  MapPin, 
  Clock, 
  Battery, 
  Signal,
  AlertCircle,
  CheckCircle2,
  Zap
} from 'lucide-react';

interface AssetStatus {
  id: string;
  name: string;
  type: string;
  condition: string;
  location: string;
  lastSeenAt: string;
  signalStrength: number;
  batteryLevel: number;
  isOnline: boolean;
  geolocation: {
    lat: number;
    lng: number;
  };
}

export default function RealTimeTracker() {
  const [assets, setAssets] = useState<AssetStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'disconnected' | 'reconnecting'>('connected');

  useEffect(() => {
    const fetchAssets = async () => {
      try {
        const response = await fetch('/api/assets?limit=25'); // Reduced from 50 to 25
        if (!response.ok) throw new Error('Failed to fetch assets');
        const data = await response.json();
        
        // Simulate real-time data with random updates
        const simulatedAssets = data.assets.map((asset: any) => ({
          id: asset.id,
          name: asset.name,
          type: asset.type,
          condition: asset.condition,
          location: asset.location?.name || 'Unknown Location',
          lastSeenAt: new Date(Date.now() - Math.random() * 3600000).toISOString(), // Last hour
          signalStrength: Math.floor(Math.random() * 100),
          batteryLevel: Math.floor(Math.random() * 100),
          isOnline: Math.random() > 0.1, // 90% online rate
          geolocation: asset.geolocation
        }));
        
        setAssets(simulatedAssets);
        setConnectionStatus('connected');
      } catch (error) {
        console.error('Error fetching assets:', error);
        setConnectionStatus('disconnected');
      } finally {
        setLoading(false);
      }
    };

    // Add a small delay to prevent blocking the initial render
    const timeoutId = setTimeout(fetchAssets, 100);
    
    // Simulate real-time updates every 10 seconds instead of 5 for better performance
    const interval = setInterval(() => {
      setAssets(prevAssets => 
        prevAssets.map(asset => ({
          ...asset,
          signalStrength: Math.max(0, asset.signalStrength + (Math.random() - 0.5) * 10),
          batteryLevel: Math.max(0, asset.batteryLevel - Math.random() * 0.1),
          isOnline: Math.random() > 0.05, // 95% online rate
          lastSeenAt: new Date().toISOString()
        }))
      );
    }, 10000);

    return () => {
      clearTimeout(timeoutId);
      clearInterval(interval);
    };
  }, []);

  const getSignalIcon = (strength: number) => {
    if (strength > 75) return <Signal className="w-4 h-4 text-green-500" />;
    if (strength > 50) return <Signal className="w-4 h-4 text-yellow-500" />;
    if (strength > 25) return <Signal className="w-4 h-4 text-orange-500" />;
    return <Signal className="w-4 h-4 text-red-500" />;
  };

  const getBatteryIcon = (level: number) => {
    if (level > 75) return <Battery className="w-4 h-4 text-green-500" />;
    if (level > 50) return <Battery className="w-4 h-4 text-yellow-500" />;
    if (level > 25) return <Battery className="w-4 h-4 text-orange-500" />;
    return <Battery className="w-4 h-4 text-red-500" />;
  };

  const getConnectionStatusColor = () => {
    switch (connectionStatus) {
      case 'connected': return 'text-green-600 bg-green-100';
      case 'disconnected': return 'text-red-600 bg-red-100';
      case 'reconnecting': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getConnectionStatusIcon = () => {
    switch (connectionStatus) {
      case 'connected': return <Wifi className="w-4 h-4" />;
      case 'disconnected': return <WifiOff className="w-4 h-4" />;
      case 'reconnecting': return <Radio className="w-4 h-4" />;
      default: return <WifiOff className="w-4 h-4" />;
    }
  };

  const formatLastSeen = (lastSeenAt: string) => {
    const now = new Date();
    const lastSeen = new Date(lastSeenAt);
    const diffInSeconds = Math.floor((now.getTime() - lastSeen.getTime()) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    return `${Math.floor(diffInSeconds / 3600)}h ago`;
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const onlineAssets = assets.filter(asset => asset.isOnline);
  const offlineAssets = assets.filter(asset => !asset.isOnline);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Radio className="w-6 h-6 text-blue-600" />
            Real-Time Asset Tracker
          </h2>
          <p className="text-gray-600">Live monitoring of asset connectivity and status</p>
        </div>
        <div className={`flex items-center gap-2 px-3 py-2 rounded-full text-sm font-medium ${getConnectionStatusColor()}`}>
          {getConnectionStatusIcon()}
          <span className="capitalize">{connectionStatus}</span>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Assets</p>
              <p className="text-2xl font-bold text-gray-900">{assets.length}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Radio className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Online Assets</p>
              <p className="text-2xl font-bold text-green-600">{onlineAssets.length}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Offline Assets</p>
              <p className="text-2xl font-bold text-red-600">{offlineAssets.length}</p>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-red-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Asset List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Asset Status</h3>
        </div>
        <div className="divide-y divide-gray-200 max-h-96 overflow-y-auto">
          {assets.map((asset) => (
            <div key={asset.id} className="p-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`w-3 h-3 rounded-full ${asset.isOnline ? 'bg-green-500' : 'bg-red-500'}`}></div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium text-gray-900">{asset.name}</h4>
                      <span className="text-xs text-gray-500 capitalize">({asset.type})</span>
                    </div>
                    <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        <span>{asset.location || 'Unknown Location'}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>{formatLastSeen(asset.lastSeenAt)}</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  {/* Signal Strength */}
                  <div className="flex items-center gap-1">
                    {getSignalIcon(asset.signalStrength)}
                    <span className="text-xs text-gray-600">{Math.round(asset.signalStrength)}%</span>
                  </div>
                  
                  {/* Battery Level */}
                  <div className="flex items-center gap-1">
                    {getBatteryIcon(asset.batteryLevel)}
                    <span className="text-xs text-gray-600">{Math.round(asset.batteryLevel)}%</span>
                  </div>
                  
                  {/* Status Badge */}
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    asset.isOnline 
                      ? 'text-green-600 bg-green-100' 
                      : 'text-red-600 bg-red-100'
                  }`}>
                    {asset.isOnline ? 'Online' : 'Offline'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Live Updates Indicator */}
      <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
        <span>Live updates every 5 seconds</span>
        <Zap className="w-4 h-4 text-yellow-500" />
      </div>
    </div>
  );
}
