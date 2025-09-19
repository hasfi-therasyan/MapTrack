'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  MapPin, 
  AlertTriangle, 
  Clock, 
  CheckCircle,
  Activity,
  BarChart3,
  PieChart,
  Zap,
  Calendar,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Filter
} from 'lucide-react';

interface AnalyticsData {
  overview: {
    totalAssets: number;
    totalLocations: number;
    assignedAssets: number;
    unassignedAssets: number;
    recentAssets: number;
    utilizationRate: number;
    healthScore: number;
    maintenanceAlertsCount: number;
    recentActivityCount: number;
  };
  locationStats: Array<{
    id: string;
    name: string;
    address: string;
    assetCount: number;
    assignedAssets: number;
    unassignedAssets: number;
  }>;
  recentActivity: Array<{
    id: string;
    name: string;
    type: string;
    condition: string;
    lastSeenAt: string;
    location: string;
    assignedTo: string | null;
  }>;
  maintenanceAlerts: Array<{
    id: string;
    name: string;
    type: string;
    condition: string;
    priority: string;
    location: string;
    assignedTo: string | null;
  }>;
  trends: {
    assetUtilization: Array<{ date: string; value: number }>;
    maintenanceCosts: Array<{ date: string; value: number }>;
    assetHealth: Array<{ date: string; value: number }>;
  };
}

type SortField = 'name' | 'assetCount' | 'assignedAssets' | 'unassignedAssets' | 'lastSeenAt' | 'priority' | 'condition';
type SortDirection = 'asc' | 'desc';

export default function AnalyticsDashboard() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Date picker state
  const [dateRange, setDateRange] = useState({
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
    end: new Date()
  });
  
  // Sorting state
  const [locationSort, setLocationSort] = useState<{ field: SortField; direction: SortDirection }>({
    field: 'assetCount',
    direction: 'desc'
  });
  const [activitySort, setActivitySort] = useState<{ field: SortField; direction: SortDirection }>({
    field: 'lastSeenAt',
    direction: 'desc'
  });
  const [alertSort, setAlertSort] = useState<{ field: SortField; direction: SortDirection }>({
    field: 'priority',
    direction: 'desc'
  });

  // ALL HOOKS MUST BE CALLED BEFORE ANY CONDITIONAL RETURNS
  // Sorting functions
  const handleSort = useCallback((field: SortField, type: 'location' | 'activity' | 'alert') => {
    const sortState = type === 'location' ? locationSort : type === 'activity' ? activitySort : alertSort;
    const setSortState = type === 'location' ? setLocationSort : type === 'activity' ? setActivitySort : setAlertSort;
    
    const newDirection = sortState.field === field && sortState.direction === 'desc' ? 'asc' : 'desc';
    setSortState({ field, direction: newDirection });
  }, [locationSort, activitySort, alertSort]);

  // Sorted and filtered data - always call hooks, but with safe defaults
  const sortedLocationStats = useMemo(() => {
    if (!data?.locationStats) return [];
    return [...data.locationStats].sort((a, b) => {
      const aValue = a[locationSort.field as keyof typeof a];
      const bValue = b[locationSort.field as keyof typeof b];
      
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return locationSort.direction === 'asc' 
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }
      
      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return locationSort.direction === 'asc' ? aValue - bValue : bValue - aValue;
      }
      
      return 0;
    });
  }, [data?.locationStats, locationSort]);

  const sortedRecentActivity = useMemo(() => {
    if (!data?.recentActivity) return [];
    return [...data.recentActivity].sort((a, b) => {
      const aValue = a[activitySort.field as keyof typeof a];
      const bValue = b[activitySort.field as keyof typeof b];
      
      if (activitySort.field === 'lastSeenAt') {
        const aDate = new Date(aValue as string);
        const bDate = new Date(bValue as string);
        return activitySort.direction === 'asc' ? aDate.getTime() - bDate.getTime() : bDate.getTime() - aDate.getTime();
      }
      
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return activitySort.direction === 'asc' 
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }
      
      return 0;
    });
  }, [data?.recentActivity, activitySort]);

  const sortedMaintenanceAlerts = useMemo(() => {
    if (!data?.maintenanceAlerts) return [];
    return [...data.maintenanceAlerts].sort((a, b) => {
      const aValue = a[alertSort.field as keyof typeof a];
      const bValue = b[alertSort.field as keyof typeof b];
      
      if (alertSort.field === 'priority') {
        const priorityOrder = { 'High': 3, 'Medium': 2, 'Low': 1 };
        const aPriority = priorityOrder[aValue as keyof typeof priorityOrder] || 0;
        const bPriority = priorityOrder[bValue as keyof typeof priorityOrder] || 0;
        return alertSort.direction === 'asc' ? aPriority - bPriority : bPriority - aPriority;
      }
      
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return alertSort.direction === 'asc' 
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }
      
      return 0;
    });
  }, [data?.maintenanceAlerts, alertSort]);

  const fetchAnalytics = useCallback(async () => {
    try {
      setError(null); // Clear any previous errors
      
      // Build query string with date range
      const params = new URLSearchParams();
      params.append('startDate', dateRange.start.toISOString().split('T')[0]);
      params.append('endDate', dateRange.end.toISOString().split('T')[0]);
      
      const response = await fetch(`/api/analytics?${params.toString()}`, {
        headers: {
          'Cache-Control': 'no-cache',
        },
      });
      
      if (!response.ok) {
        throw new Error(`Failed to fetch analytics: ${response.status} ${response.statusText}`);
      }
      
      const analyticsData = await response.json();
      setData(analyticsData);
    } catch (err) {
      console.error('Analytics fetch error:', err);
      setError(err instanceof Error ? err.message : 'Unknown error occurred');
    } finally {
      setLoading(false);
    }
  }, [dateRange.start, dateRange.end]);

  useEffect(() => {
    // Fetch immediately when component mounts or date range changes
    fetchAnalytics();
    
    // Refresh every 60 seconds
    const interval = setInterval(fetchAnalytics, 60000);
    return () => {
      clearInterval(interval);
    };
  }, [fetchAnalytics]);

  // NOW WE CAN HAVE CONDITIONAL RETURNS AFTER ALL HOOKS
  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-6 text-center">
        <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <p className="text-red-600">Failed to load analytics: {error}</p>
      </div>
    );
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'text-red-600 bg-red-100';
      case 'Medium': return 'text-yellow-600 bg-yellow-100';
      case 'Low': return 'text-blue-600 bg-blue-100';
      default: return 'text-gray-600 bg-gray-100';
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

  // Simple Area Chart Component
  const AreaChart = ({ data, title, color = 'blue' }: { data: Array<{ date: string; value: number }>; title: string; color?: string }) => {
    if (!data || data.length === 0) {
      return (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>
          <div className="h-48 flex items-center justify-center text-gray-500">
            No data available
          </div>
        </div>
      );
    }

    const maxValue = Math.max(...data.map(d => d.value));
    const minValue = Math.min(...data.map(d => d.value));
    const range = maxValue - minValue;
    
    const colorClasses = {
      blue: 'from-blue-500/20 to-blue-600/20 text-blue-600',
      green: 'from-green-500/20 to-green-600/20 text-green-600',
      purple: 'from-purple-500/20 to-purple-600/20 text-purple-600'
    };

    return (
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>
        <div className="h-48 relative">
          <svg className="w-full h-full" viewBox="0 0 400 200">
            <defs>
              <linearGradient id={`gradient-${color}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={color === 'blue' ? '#3b82f6' : color === 'green' ? '#10b981' : '#8b5cf6'} stopOpacity="0.3"/>
                <stop offset="100%" stopColor={color === 'blue' ? '#2563eb' : color === 'green' ? '#059669' : '#7c3aed'} stopOpacity="0.1"/>
              </linearGradient>
            </defs>
            <path
              d={`M 0,${200 - ((data[0]?.value - minValue) / range) * 180} ${data.map((point, index) => 
                `L ${(index / (data.length - 1)) * 400},${200 - ((point.value - minValue) / range) * 180}`
              ).join(' ')} L 400,200 L 0,200 Z`}
              fill="url(#gradient-blue)"
              className="opacity-60"
            />
            <path
              d={`M 0,${200 - ((data[0]?.value - minValue) / range) * 180} ${data.map((point, index) => 
                `L ${(index / (data.length - 1)) * 400},${200 - ((point.value - minValue) / range) * 180}`
              ).join(' ')}`}
              fill="none"
              stroke={color === 'blue' ? '#3b82f6' : color === 'green' ? '#10b981' : '#8b5cf6'}
              strokeWidth="2"
            />
            {data.map((point, index) => (
              <circle
                key={index}
                cx={(index / (data.length - 1)) * 400}
                cy={200 - ((point.value - minValue) / range) * 180}
                r="3"
                fill={color === 'blue' ? '#3b82f6' : color === 'green' ? '#10b981' : '#8b5cf6'}
              />
            ))}
          </svg>
          <div className="absolute bottom-0 left-0 right-0 flex justify-between text-xs text-gray-500">
            <span>{data[0]?.date}</span>
            <span>{data[data.length - 1]?.date}</span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-blue-600" />
            Asset Analytics Dashboard
          </h2>
          <p className="text-gray-600">Real-time insights into your asset portfolio</p>
          <div className="text-sm text-blue-600 font-medium">
            Analyzing: {dateRange.start.toLocaleDateString()} - {dateRange.end.toLocaleDateString()}
          </div>
        </div>
        <div className="flex items-center gap-4">
          {/* Quick Date Range Presets */}
          <div className="flex items-center gap-1">
            {[
              { label: '7D', days: 7 },
              { label: '30D', days: 30 },
              { label: '90D', days: 90 },
              { label: '1Y', days: 365 }
            ].map((preset) => (
              <button
                key={preset.label}
                onClick={() => {
                  setLoading(true);
                  const end = new Date();
                  const start = new Date();
                  start.setDate(start.getDate() - preset.days);
                  setDateRange({ start, end });
                }}
                className="px-3 py-1 text-xs font-medium text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
              >
                {preset.label}
              </button>
            ))}
          </div>
          
          {/* Date Picker */}
          <div className="flex items-center gap-2 bg-white rounded-lg border border-gray-200 px-3 py-2">
            <Calendar className="w-4 h-4 text-gray-500" />
            <input
              type="date"
              value={dateRange.start.toISOString().split('T')[0]}
              onChange={(e) => {
                setLoading(true);
                setDateRange(prev => ({ ...prev, start: new Date(e.target.value) }));
              }}
              className="text-sm border-none outline-none bg-transparent"
            />
            <span className="text-gray-400">to</span>
            <input
              type="date"
              value={dateRange.end.toISOString().split('T')[0]}
              onChange={(e) => {
                setLoading(true);
                setDateRange(prev => ({ ...prev, end: new Date(e.target.value) }));
              }}
              className="text-sm border-none outline-none bg-transparent"
            />
            {loading && (
              <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            )}
          </div>
          <div className="flex items-center gap-2 text-sm text-green-600">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span>Live Data</span>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Assets</p>
              <p className="text-2xl font-bold text-gray-900">{data.overview?.totalAssets?.toLocaleString() || '0'}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Activity className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <div className="mt-2 flex items-center text-sm">
            <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
            <span className="text-green-600">+2.3% from last week</span>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Utilization Rate</p>
              <p className="text-2xl font-bold text-gray-900">{data.overview?.utilizationRate || 0}%</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <div className="mt-2 flex items-center text-sm">
            <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
            <span className="text-green-600">+5.1% from last week</span>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Health Score</p>
              <p className="text-2xl font-bold text-gray-900">{data.overview?.healthScore || 0}/100</p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
          <div className="mt-2 flex items-center text-sm">
            <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
            <span className="text-green-600">+1.2 from last week</span>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Maintenance Alerts</p>
              <p className="text-2xl font-bold text-gray-900">{data.overview?.maintenanceAlertsCount || 0}</p>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
          </div>
          <div className="mt-2 flex items-center text-sm">
            <TrendingDown className="w-4 h-4 text-red-500 mr-1" />
            <span className="text-red-600">-3 from last week</span>
          </div>
        </div>
      </div>

      {/* Area Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <AreaChart 
          data={data.trends?.assetUtilization || []} 
          title="Asset Utilization Trend" 
          color="blue" 
        />
        <AreaChart 
          data={data.trends?.maintenanceCosts || []} 
          title="Maintenance Costs" 
          color="green" 
        />
        <AreaChart 
          data={data.trends?.assetHealth || []} 
          title="Asset Health Score" 
          color="purple" 
        />
      </div>

      {/* Location Overview */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-blue-600" />
            Location Overview
          </h3>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-500" />
            <select 
              value={`${locationSort.field}-${locationSort.direction}`}
              onChange={(e) => {
                const [field, direction] = e.target.value.split('-');
                setLocationSort({ field: field as SortField, direction: direction as SortDirection });
              }}
              className="text-sm border border-gray-200 rounded-lg px-3 py-1"
            >
              <option value="assetCount-desc">Assets (High to Low)</option>
              <option value="assetCount-asc">Assets (Low to High)</option>
              <option value="assignedAssets-desc">Assigned (High to Low)</option>
              <option value="assignedAssets-asc">Assigned (Low to High)</option>
              <option value="name-asc">Name (A to Z)</option>
              <option value="name-desc">Name (Z to A)</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sortedLocationStats.slice(0, 6).map((location) => (
            <div key={location.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
              <h4 className="font-medium text-gray-900 mb-2">{location.name}</h4>
              <p className="text-sm text-gray-600 mb-3">{location.address}</p>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Total Assets:</span>
                  <span className="font-medium">{location.assetCount}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Assigned:</span>
                  <span className="font-medium text-green-600">{location.assignedAssets}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Unassigned:</span>
                  <span className="font-medium text-orange-600">{location.unassignedAssets}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Activity & Maintenance Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-600" />
              Recent Activity (24h)
            </h3>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <select 
                value={`${activitySort.field}-${activitySort.direction}`}
                onChange={(e) => {
                  const [field, direction] = e.target.value.split('-');
                  setActivitySort({ field: field as SortField, direction: direction as SortDirection });
                }}
                className="text-sm border border-gray-200 rounded-lg px-3 py-1"
              >
                <option value="lastSeenAt-desc">Latest First</option>
                <option value="lastSeenAt-asc">Oldest First</option>
                <option value="name-asc">Name (A to Z)</option>
                <option value="name-desc">Name (Z to A)</option>
                <option value="condition-asc">Condition</option>
              </select>
            </div>
          </div>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {sortedRecentActivity.slice(0, 5).map((activity) => (
              <div key={activity.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <Activity className="w-4 h-4 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{activity.name}</p>
                  <p className="text-xs text-gray-600">{activity.type} • {activity.location}</p>
                  <p className="text-xs text-gray-500">{new Date(activity.lastSeenAt).toLocaleString()}</p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getConditionColor(activity.condition)}`}>
                  {activity.condition}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Maintenance Alerts */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              Maintenance Alerts
            </h3>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <select 
                value={`${alertSort.field}-${alertSort.direction}`}
                onChange={(e) => {
                  const [field, direction] = e.target.value.split('-');
                  setAlertSort({ field: field as SortField, direction: direction as SortDirection });
                }}
                className="text-sm border border-gray-200 rounded-lg px-3 py-1"
              >
                <option value="priority-desc">Priority (High to Low)</option>
                <option value="priority-asc">Priority (Low to High)</option>
                <option value="name-asc">Name (A to Z)</option>
                <option value="name-desc">Name (Z to A)</option>
                <option value="condition-asc">Condition</option>
              </select>
            </div>
          </div>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {sortedMaintenanceAlerts.slice(0, 5).map((alert) => (
              <div key={alert.id} className="flex items-center gap-3 p-3 bg-red-50 rounded-lg border border-red-200 hover:bg-red-100 transition-colors">
                <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                  <AlertTriangle className="w-4 h-4 text-red-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{alert.name}</p>
                  <p className="text-xs text-gray-600">{alert.type} • {alert.location}</p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(alert.priority)}`}>
                  {alert.priority}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
