import { AssetWithLocation } from '../types';
import { Car, Laptop, Wrench, Activity, MapPin, Clock, User, Tag } from 'lucide-react';
import Image from 'next/image';

interface AssetPopupProps {
  asset: AssetWithLocation;
}

export default function AssetPopup({ asset }: AssetPopupProps) {
  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'vehicle': return <Car className="w-4 h-4" />;
      case 'laptop': return <Laptop className="w-4 h-4" />;
      case 'tool': return <Wrench className="w-4 h-4" />;
      case 'sensor': return <Activity className="w-4 h-4" />;
      default: return <MapPin className="w-4 h-4" />;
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
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    return `${Math.floor(diffInHours / 24)}d ago`;
  };

  return (
    <div className="w-72 p-4">
      <div className="flex items-start gap-3 mb-4">
        {asset.image_url ? (
          <div className="w-14 h-14 rounded-xl overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200 shadow-sm">
            <Image
              src={asset.image_url}
              alt={asset.name}
              width={56}
              height={56}
              className="w-full h-full object-cover"
            />
          </div>
        ) : (
          <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center shadow-sm">
            <div className="text-blue-600">
              {getTypeIcon(asset.type)}
            </div>
          </div>
        )}
        
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-sm text-gray-900 truncate mb-1">{asset.name}</h3>
          <p className="text-xs text-gray-600 capitalize mb-2">{asset.type}</p>
          <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${getConditionColor(asset.condition)}`}>
            {asset.condition}
          </span>
        </div>
      </div>

      <div className="space-y-2 text-xs">
        <div className="flex items-center gap-2 text-gray-600">
          <Clock className="w-3 h-3" />
          <span>Last seen {formatLastSeen(asset.last_seen_at)}</span>
        </div>

        {asset.assigned_to && (
          <div className="flex items-center gap-2 text-gray-600">
            <User className="w-3 h-3" />
            <span className="truncate">{asset.assigned_to}</span>
          </div>
        )}

        {asset.location && (
          <div className="flex items-center gap-2 text-gray-600">
            <MapPin className="w-3 h-3" />
            <span className="truncate">{asset.location.name}</span>
          </div>
        )}

        {asset.tags.length > 0 && (
          <div className="flex items-start gap-2 text-gray-600">
            <Tag className="w-3 h-3 mt-0.5" />
            <div className="flex flex-wrap gap-1">
              {asset.tags.slice(0, 3).map((tag, index) => (
                <span key={index} className="bg-gray-100 px-1.5 py-0.5 rounded text-xs">
                  {tag}
                </span>
              ))}
              {asset.tags.length > 3 && (
                <span className="text-xs text-gray-500">+{asset.tags.length - 3}</span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
