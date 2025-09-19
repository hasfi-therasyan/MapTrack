'use client';

import { useAsset } from '../hooks/useAssets';
import { Car, Laptop, Wrench, Activity, MapPin, Clock, User, Tag, QrCode } from 'lucide-react';
import Image from 'next/image';
import { AssetWithLocation } from '../types';

interface AssetDetailsProps {
  assetId?: string;
  asset?: AssetWithLocation;
}

export default function AssetDetails({ assetId, asset: providedAsset }: AssetDetailsProps) {
  const { data: fetchedAsset, isLoading, error } = useAsset(assetId || '');
  
  // Use provided asset if available, otherwise use fetched asset
  const asset = providedAsset || fetchedAsset;

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'vehicle': return <Car className="w-6 h-6" />;
      case 'laptop': return <Laptop className="w-6 h-6" />;
      case 'tool': return <Wrench className="w-6 h-6" />;
      case 'sensor': return <Activity className="w-6 h-6" />;
      default: return <MapPin className="w-6 h-6" />;
    }
  };

  const getConditionColor = (condition: string) => {
    switch (condition) {
      case 'New': return 'text-green-600 bg-green-100';
      case 'Good': return 'text-blue-600 bg-blue-100';
      case 'Fair': return 'text-yellow-600 bg-yellow-100';
      case 'Poor': return 'text-orange-600 bg-orange-100';
      case 'Damaged': return 'text-red-600 bg-red-100';
      case 'Written Off': return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const formatLastSeen = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  // Show loading only if we're fetching and don't have provided asset
  if (isLoading && !providedAsset) {
    return (
      <div className="space-y-4">
        <div className="animate-pulse">
          <div className="bg-gray-200 rounded-lg h-48 mb-4"></div>
          <div className="space-y-2">
            <div className="bg-gray-200 rounded h-4"></div>
            <div className="bg-gray-200 rounded h-4 w-3/4"></div>
            <div className="bg-gray-200 rounded h-4 w-1/2"></div>
          </div>
        </div>
      </div>
    );
  }

  if ((error && !providedAsset) || !asset) {
    return (
      <div className="text-center py-8">
        <h3 className="text-lg font-medium text-gray-900 mb-2">Asset Not Found</h3>
        <p className="text-gray-600">The requested asset could not be loaded.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        {asset.image_url ? (
          <div className="w-24 h-24 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
            <Image
              src={asset.image_url}
              alt={asset.name}
              width={96}
              height={96}
              className="w-full h-full object-cover"
            />
          </div>
        ) : (
          <div className="w-24 h-24 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
            {getTypeIcon(asset.type)}
          </div>
        )}
        
        <div className="flex-1">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">{asset.name}</h2>
          <div className="flex items-center gap-3 mb-3">
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getConditionColor(asset.condition)}`}>
              {asset.condition}
            </span>
            <span className="text-sm text-gray-600 capitalize">{asset.type}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <QrCode className="w-4 h-4" />
            <span>{asset.qr_code_id}</span>
          </div>
        </div>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Basic Information */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Basic Information</h3>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-sm font-medium text-gray-900">Last Seen</p>
                <p className="text-sm text-gray-600">{formatLastSeen(asset.last_seen_at)}</p>
              </div>
            </div>

            {asset.assigned_to && (
              <div className="flex items-center gap-3">
                <User className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Assigned To</p>
                  <p className="text-sm text-gray-600">{asset.assigned_to}</p>
                </div>
              </div>
            )}

            {asset.location && (
              <div className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Location</p>
                  <p className="text-sm text-gray-600">{asset.location.name}</p>
                  <p className="text-xs text-gray-500">{asset.location.address}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Technical Details */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Technical Details</h3>
          <div className="space-y-3">
            <div>
              <p className="text-sm font-medium text-gray-900">Coordinates</p>
              <p className="text-sm text-gray-600 font-mono">
                {asset.geolocation.lat.toFixed(6)}, {asset.geolocation.lng.toFixed(6)}
              </p>
            </div>

            <div>
              <p className="text-sm font-medium text-gray-900">Asset ID</p>
              <p className="text-sm text-gray-600 font-mono">{asset.id}</p>
            </div>

            <div>
              <p className="text-sm font-medium text-gray-900">Location ID</p>
              <p className="text-sm text-gray-600 font-mono">{asset.location_id}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tags */}
      {asset.tags.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-gray-900">Tags</h3>
          <div className="flex flex-wrap gap-2">
            {asset.tags.map((tag, index) => (
              <span
                key={index}
                className="bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-sm"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
