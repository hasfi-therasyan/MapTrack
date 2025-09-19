'use client';

import { useState, useMemo, useCallback, useRef } from 'react';
import { AssetWithLocation } from '../types';
import { Car, Laptop, Wrench, Activity, MapPin, Clock, User, Tag, ChevronDown, ChevronUp, Settings, Search, Filter, X, ChevronLeft, ChevronRight } from 'lucide-react';
import ModernFilterDropdown from './ModernFilterDropdown';
import Image from 'next/image';

interface AssetListProps {
  assets: AssetWithLocation[];
  selectedAssetId?: string;
  onAssetSelect: (asset: AssetWithLocation) => void;
  isLoading: boolean;
}

export default function AssetList({ 
  assets, 
  selectedAssetId, 
  onAssetSelect, 
  isLoading 
}: AssetListProps) {
  const [expandedAsset, setExpandedAsset] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<{
    type?: string;
    condition?: string;
    assigned?: string;
  }>({});
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 50; // 50 items per page to ensure scrolling
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [scrollPosition, setScrollPosition] = useState(0);
  const [scrollHeight, setScrollHeight] = useState(0);
  const [isScrolling, setIsScrolling] = useState(false);

  // Filter assets based on search and filters (memoized for performance)
  const filteredAssets = useMemo(() => {
    return assets.filter(asset => {
      const matchesSearch = searchQuery === '' || 
        asset.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        asset.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
        asset.location?.name.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesType = !filters.type || asset.type === filters.type;
      const matchesCondition = !filters.condition || asset.condition === filters.condition;
      const matchesAssigned = !filters.assigned || 
        (filters.assigned === 'assigned' && asset.assigned_to) ||
        (filters.assigned === 'unassigned' && !asset.assigned_to);

      return matchesSearch && matchesType && matchesCondition && matchesAssigned;
    });
  }, [assets, searchQuery, filters]);

  // Traditional pagination logic
  const totalPages = Math.ceil(filteredAssets.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedAssets = filteredAssets.slice(startIndex, endIndex);

  // Handle scroll position tracking with enhanced features
  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    const scrollPercentage = (scrollTop / (scrollHeight - clientHeight)) * 100;
    setScrollPosition(scrollPercentage);
    setScrollHeight(scrollHeight - clientHeight);
    setIsScrolling(true);
    
    // Clear scrolling state after a short delay
    setTimeout(() => setIsScrolling(false), 150);
  }, []);

  // Smooth scroll to specific position
  const scrollToPosition = useCallback((percentage: number) => {
    if (scrollContainerRef.current) {
      const maxScroll = scrollContainerRef.current.scrollHeight - scrollContainerRef.current.clientHeight;
      const targetScroll = (percentage / 100) * maxScroll;
      
      scrollContainerRef.current.scrollTo({
        top: targetScroll,
        behavior: 'smooth'
      });
    }
  }, []);

  // Scroll to specific item
  const scrollToItem = useCallback((index: number) => {
    if (scrollContainerRef.current) {
      const itemHeight = 80; // Approximate height of each item
      const targetScroll = index * itemHeight;
      
      scrollContainerRef.current.scrollTo({
        top: targetScroll,
        behavior: 'smooth'
      });
    }
  }, []);

  // Keyboard navigation
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (!scrollContainerRef.current) return;
    
    const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
    const scrollStep = 100; // Pixels to scroll per key press
    
    switch (e.key) {
      case 'ArrowUp':
        e.preventDefault();
        scrollContainerRef.current.scrollTo({
          top: Math.max(0, scrollTop - scrollStep),
          behavior: 'smooth'
        });
        break;
      case 'ArrowDown':
        e.preventDefault();
        scrollContainerRef.current.scrollTo({
          top: Math.min(scrollHeight - clientHeight, scrollTop + scrollStep),
          behavior: 'smooth'
        });
        break;
      case 'Home':
        e.preventDefault();
        scrollToPosition(0);
        break;
      case 'End':
        e.preventDefault();
        scrollToPosition(100);
        break;
      case 'PageUp':
        e.preventDefault();
        scrollContainerRef.current.scrollTo({
          top: Math.max(0, scrollTop - clientHeight * 0.8),
          behavior: 'smooth'
        });
        break;
      case 'PageDown':
        e.preventDefault();
        scrollContainerRef.current.scrollTo({
          top: Math.min(scrollHeight - clientHeight, scrollTop + clientHeight * 0.8),
          behavior: 'smooth'
        });
        break;
    }
  }, [scrollToPosition]);

  // Handle page change with scroll to top
  const handlePageChange = useCallback((newPage: number) => {
    setCurrentPage(newPage);
    // Scroll to top of the asset list when changing pages
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
      setScrollPosition(0);
    }
  }, []);

  // Reset to first page when filters change
  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    handlePageChange(1);
  };

  const clearAllFilters = () => {
    setFilters({});
    setSearchQuery('');
    handlePageChange(1);
  };


  // Memoized asset item component for better performance
  const AssetItem = useCallback(({ asset, isSelected, isExpanded, onSelect, onToggleExpand }: {
    asset: AssetWithLocation;
    isSelected: boolean;
    isExpanded: boolean;
    onSelect: (asset: AssetWithLocation) => void;
    onToggleExpand: (id: string) => void;
  }) => (
    <div
      className={`p-3 rounded-lg border cursor-pointer transition-all duration-200 hover:shadow-md min-h-[80px] ${
        isSelected 
          ? 'border-blue-500 bg-blue-50 shadow-md' 
          : 'border-gray-200 bg-white hover:border-blue-300'
      }`}
      onClick={() => onSelect(asset)}
    >
      <div className="flex items-start gap-3">
        {asset.image_url ? (
          <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
            <Image
              src={asset.image_url}
              alt={asset.name}
              width={40}
              height={40}
              className="w-full h-full object-cover"
            />
          </div>
        ) : (
          <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
            <div className="text-blue-600">
              {getTypeIcon(asset.type)}
            </div>
          </div>
        )}
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-medium text-sm text-gray-900 truncate">
              {asset.name}
            </h4>
            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getConditionColor(asset.condition)}`}>
              {asset.condition}
            </span>
          </div>
          
          <div className="flex items-center gap-3 text-xs text-gray-600 mb-2">
            <div className="flex items-center gap-1">
              {getTypeIcon(asset.type)}
              <span className="capitalize">{asset.type}</span>
            </div>
            <div className="flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              <span>{asset.location?.name || 'Unknown'}</span>
            </div>
          </div>

          {/* Expandable Details */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleExpand(asset.id);
            }}
            className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 transition-colors"
          >
            {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            {isExpanded ? 'Less' : 'More'} Details
          </button>
          
          {isExpanded && (
            <div className="mt-2 space-y-1 text-xs text-gray-700">
              <div className="flex items-center gap-2">
                <Clock className="w-3 h-3 text-gray-500" />
                <span>Last Seen: {formatLastSeen(asset.last_seen_at)}</span>
              </div>
              {asset.assigned_to && (
                <div className="flex items-center gap-2">
                  <User className="w-3 h-3 text-gray-500" />
                  <span>Assigned To: {asset.assigned_to}</span>
                </div>
              )}
              {asset.tags && asset.tags.length > 0 && (
                <div className="flex items-center gap-2 flex-wrap">
                  <Tag className="w-3 h-3 text-gray-500" />
                  {asset.tags.map(tag => (
                    <span key={tag} className="bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full text-xs">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  ), []);

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'vehicle': return <Car className="w-4 h-4" />;
      case 'laptop': return <Laptop className="w-4 h-4" />;
      case 'tool': return <Wrench className="w-4 h-4" />;
      case 'sensor': return <Activity className="w-4 h-4" />;
      case 'equipment': return <Settings className="w-4 h-4" />;
      case 'furniture': return <Tag className="w-4 h-4" />;
      default: return <MapPin className="w-4 h-4" />;
    }
  };

  const getConditionColor = (condition: string) => {
    switch (condition) {
      case 'New': return 'bg-green-100 text-green-800';
      case 'Good': return 'bg-blue-100 text-blue-800';
      case 'Fair': return 'bg-yellow-100 text-yellow-800';
      case 'Poor': return 'bg-orange-100 text-orange-800';
      case 'Damaged': return 'bg-red-100 text-red-800';
      case 'Written Off': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatLastSeen = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    const diffInHours = Math.floor(diffInMinutes / 60);

    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInHours < 24) return `${diffInHours}h ago`;
    return `${Math.floor(diffInHours / 24)}d ago`;
  };

  if (isLoading) {
    return (
      <div className="p-4">
        <div className="animate-pulse space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 bg-gray-200 rounded-lg"></div>
          ))}
        </div>
      </div>
    );
  }

  if (filteredAssets.length === 0) {
    const hasActiveFilters = searchQuery || filters.type || filters.condition || filters.assigned;
    
    return (
      <div className="p-8 text-center">
        <MapPin className="w-8 h-8 text-gray-400 mx-auto mb-2" />
        <p className="text-sm text-gray-600 mb-4">
          {hasActiveFilters ? 'No assets found matching your criteria' : 'No assets available'}
        </p>
        {hasActiveFilters && (
          <button
            onClick={() => {
              setSearchQuery('');
              setFilters({});
            }}
            className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
          >
            Clear All Filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col min-h-0">
      {/* Search and Filters */}
      <div className="p-4 border-b border-gray-200 space-y-3">
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search assets..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Modern Filter Dropdowns - 2 Column Layout */}
        <div className="space-y-2">
          {/* Row 1: Asset Type and Condition */}
          <div className="grid grid-cols-2 gap-2">
            <ModernFilterDropdown
              label="Type"
              options={[
                { value: 'vehicle', label: 'Vehicle', count: filteredAssets.filter(a => a.type === 'vehicle').length, color: '#3b82f6' },
                { value: 'laptop', label: 'Laptop', count: filteredAssets.filter(a => a.type === 'laptop').length, color: '#10b981' },
                { value: 'tool', label: 'Tool', count: filteredAssets.filter(a => a.type === 'tool').length, color: '#f59e0b' },
                { value: 'sensor', label: 'Sensor', count: filteredAssets.filter(a => a.type === 'sensor').length, color: '#8b5cf6' },
                { value: 'equipment', label: 'Equipment', count: filteredAssets.filter(a => a.type === 'equipment').length, color: '#ef4444' },
                { value: 'furniture', label: 'Furniture', count: filteredAssets.filter(a => a.type === 'furniture').length, color: '#6b7280' }
              ]}
              selectedValues={filters.type ? [filters.type] : []}
              onSelectionChange={(values) => handleFilterChange('type', values[0] || '')}
              placeholder="All Types"
              multiSelect={false}
              compact={true}
            />

            <ModernFilterDropdown
              label="Condition"
              options={[
                { value: 'New', label: 'New', count: filteredAssets.filter(a => a.condition === 'New').length, color: '#10b981' },
                { value: 'Good', label: 'Good', count: filteredAssets.filter(a => a.condition === 'Good').length, color: '#3b82f6' },
                { value: 'Fair', label: 'Fair', count: filteredAssets.filter(a => a.condition === 'Fair').length, color: '#eab308' },
                { value: 'Poor', label: 'Poor', count: filteredAssets.filter(a => a.condition === 'Poor').length, color: '#f97316' },
                { value: 'Damaged', label: 'Damaged', count: filteredAssets.filter(a => a.condition === 'Damaged').length, color: '#ef4444' },
                { value: 'Written Off', label: 'Written Off', count: filteredAssets.filter(a => a.condition === 'Written Off').length, color: '#6b7280' }
              ]}
              selectedValues={filters.condition ? [filters.condition] : []}
              onSelectionChange={(values) => handleFilterChange('condition', values[0] || '')}
              placeholder="All Conditions"
              multiSelect={false}
              compact={true}
            />
          </div>

          {/* Row 2: Assignment and Clear Filter */}
          <div className="grid grid-cols-2 gap-2">
            <ModernFilterDropdown
              label="Assignment"
              options={[
                { value: 'assigned', label: 'Assigned', count: filteredAssets.filter(a => a.assigned_to).length, color: '#10b981' },
                { value: 'unassigned', label: 'Unassigned', count: filteredAssets.filter(a => !a.assigned_to).length, color: '#6b7280' }
              ]}
              selectedValues={filters.assigned ? [filters.assigned] : []}
              onSelectionChange={(values) => handleFilterChange('assigned', values[0] || '')}
              placeholder="All Assignments"
              multiSelect={false}
              compact={true}
            />

            {/* Clear Filters Button */}
            <div className="flex items-end">
              {(filters.type || filters.condition || filters.assigned) ? (
                <button
                  onClick={clearAllFilters}
                  className="w-full px-2 py-1.5 text-xs text-blue-600 hover:text-blue-800 border border-blue-300 rounded-lg hover:bg-blue-50 transition-colors flex items-center justify-center gap-1"
                >
                  <X className="w-3 h-3" />
                  Clear
                </button>
              ) : (
                <div className="w-full h-10 flex items-center justify-center text-xs text-gray-400">
                  No filters
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Asset List with Pagination */}
      <div className="flex-1 flex flex-col min-h-0">
        {/* Pagination Info Header */}
        <div className="bg-white border-b border-gray-200 shadow-sm">
          <div className="px-4 py-2">
            <div className="flex items-center justify-between">
              <div className="text-xs text-gray-600">
                <span className="font-medium">{filteredAssets.length}</span> assets found
                {searchQuery && (
                  <span className="ml-1 text-blue-600">for "{searchQuery}"</span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <div className="text-xs text-gray-500">
                  Page {currentPage} of {totalPages}
                </div>
                
                {/* Scroll Control Buttons */}
                {scrollHeight > 0 && (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => scrollToPosition(0)}
                      className="p-1 text-gray-500 hover:text-blue-600 transition-colors"
                      title="Scroll to top"
                    >
                      <ChevronUp className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => scrollToPosition(100)}
                      className="p-1 text-gray-500 hover:text-blue-600 transition-colors"
                      title="Scroll to bottom"
                    >
                      <ChevronDown className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Top Navigation with Page Jump */}
        {totalPages > 1 && (
          <div className="px-4 py-2 bg-gray-50 border-b border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <button
                onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-gray-600 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-3 h-3" />
                Previous
              </button>
              <span className="text-xs text-gray-500">
                {startIndex + 1}-{Math.min(endIndex, filteredAssets.length)} of {filteredAssets.length}
              </span>
              <button
                onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-gray-600 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Next
                <ChevronRight className="w-3 h-3" />
              </button>
            </div>
            
            {/* Page Jump Section */}
            <div className="flex items-center justify-center gap-2">
              <span className="text-xs text-gray-600">Go to page:</span>
              <input
                type="number"
                min="1"
                max={totalPages}
                value={currentPage}
                onChange={(e) => {
                  const page = parseInt(e.target.value);
                  if (page >= 1 && page <= totalPages) {
                    handlePageChange(page);
                  }
                }}
                className="w-16 px-2 py-1 text-xs text-center border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              />
              <span className="text-xs text-gray-500">of {totalPages}</span>
            </div>
          </div>
        )}

        {/* Asset Items Container */}
        <div 
          ref={scrollContainerRef} 
          className="flex-1 overflow-y-auto relative min-h-0 focus:outline-none border border-gray-200 rounded-lg"
          style={{ maxHeight: '300px' }}
          onScroll={handleScroll}
          onKeyDown={handleKeyDown}
          tabIndex={0}
        >



          {/* Asset Items Container */}
          <div className="p-4">
            {isLoading ? (
              <div className="space-y-2">
                {Array.from({ length: 10 }, (_, i) => (
                  <div key={i} className="p-3 rounded-lg border border-gray-200 bg-white animate-pulse">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-gray-200 rounded-lg"></div>
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : paginatedAssets.length === 0 ? (
              <div className="text-center py-8">
                <div className="text-gray-400 mb-2">
                  <Settings className="w-12 h-12 mx-auto" />
                </div>
                <p className="text-gray-500 text-sm">No assets found</p>
                {searchQuery && (
                  <p className="text-gray-400 text-xs mt-1">Try adjusting your search or filters</p>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                {paginatedAssets.map((asset) => (
                  <AssetItem
                    key={asset.id}
                    asset={asset}
                    isSelected={selectedAssetId === asset.id}
                    isExpanded={expandedAsset === asset.id}
                    onSelect={onAssetSelect}
                    onToggleExpand={(id) => setExpandedAsset(expandedAsset === id ? null : id)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Bottom Navigation with Page Jump */}
        {totalPages > 1 && (
          <div className="border-t border-gray-200 p-3 bg-gray-50">
            <div className="flex items-center justify-between mb-2">
              <button
                onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-gray-600 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-3 h-3" />
                Previous
              </button>
              <span className="text-xs text-gray-500">
                {startIndex + 1}-{Math.min(endIndex, filteredAssets.length)} of {filteredAssets.length}
              </span>
              <button
                onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-gray-600 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Next
                <ChevronRight className="w-3 h-3" />
              </button>
            </div>
            
            {/* Page Jump Section */}
            <div className="flex items-center justify-center gap-2">
              <span className="text-xs text-gray-600">Go to page:</span>
              <input
                type="number"
                min="1"
                max={totalPages}
                value={currentPage}
                onChange={(e) => {
                  const page = parseInt(e.target.value);
                  if (page >= 1 && page <= totalPages) {
                    handlePageChange(page);
                  }
                }}
                className="w-16 px-2 py-1 text-xs text-center border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              />
              <span className="text-xs text-gray-500">of {totalPages}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}