import { Users } from 'lucide-react';

interface ClusterPopupProps {
  cluster: {
    id: number;
    properties: {
      point_count: number;
      point_count_abbreviated: string;
    };
  };
}

export default function ClusterPopup({ cluster }: ClusterPopupProps) {
  return (
    <div className="p-3">
      <div className="flex items-center gap-2">
        <Users className="w-5 h-5 text-primary-600" />
        <div>
          <h3 className="font-semibold text-sm text-gray-900">
            {cluster.properties.point_count} Assets
          </h3>
          <p className="text-xs text-gray-600">
            Click to zoom in and view individual assets
          </p>
        </div>
      </div>
    </div>
  );
}








