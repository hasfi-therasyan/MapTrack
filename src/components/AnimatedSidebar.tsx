'use client';

import { useState, useEffect } from 'react';
import { 
  Map, 
  BarChart3, 
  Radio, 
  Calendar, 
  ChevronLeft, 
  ChevronRight,
  Settings,
  Bell,
  User,
  LogOut,
  Home
} from 'lucide-react';

interface SidebarItem {
  id: string;
  label: string;
  icon: React.ComponentType<any>;
  description: string;
  badge?: number;
  isActive?: boolean;
}

interface AnimatedSidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  className?: string;
}

export default function AnimatedSidebar({
  activeTab,
  onTabChange,
  isCollapsed = false,
  onToggleCollapse,
  className = ""
}: AnimatedSidebarProps) {
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);

  const sidebarItems: SidebarItem[] = [
    {
      id: 'map',
      label: 'Asset Map',
      icon: Map,
      description: 'Interactive map view',
      badge: 0
    },
    {
      id: 'analytics',
      label: 'Analytics',
      icon: BarChart3,
      description: 'Data insights',
      badge: 3
    },
    {
      id: 'tracker',
      label: 'Real-Time',
      icon: Radio,
      description: 'Live tracking',
      badge: 0
    },
    {
      id: 'maintenance',
      label: 'Maintenance',
      icon: Calendar,
      description: 'Scheduling',
      badge: 5
    }
  ];

  const handleItemClick = (itemId: string) => {
    if (itemId === activeTab) return;
    
    setIsAnimating(true);
    setTimeout(() => {
      onTabChange(itemId);
      setIsAnimating(false);
    }, 150);
  };

  return (
    <div className={`
      relative bg-white/95 backdrop-blur-sm border-r border-gray-200/50 transition-all duration-300 ease-in-out
      ${isCollapsed ? 'w-16' : 'w-80'}
      ${className}
      hidden lg:flex flex-col
    `}>
      {/* Sidebar Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          {!isCollapsed && (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl flex items-center justify-center">
                <Settings className="w-6 h-6 text-white" />
              </div>
              <div className="overflow-hidden">
                <h1 className="text-lg font-bold text-gray-900 truncate">
                  MapTrack
                </h1>
                <p className="text-xs text-gray-500 truncate">
                  Asset Management
                </p>
              </div>
            </div>
          )}
          
          {isCollapsed && (
            <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl flex items-center justify-center mx-auto">
              <Settings className="w-6 h-6 text-white" />
            </div>
          )}

          {onToggleCollapse && (
            <button
              onClick={onToggleCollapse}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              {isCollapsed ? (
                <ChevronRight className="w-4 h-4 text-gray-600" />
              ) : (
                <ChevronLeft className="w-4 h-4 text-gray-600" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* Navigation Items */}
      <nav className="p-4 space-y-2">
        {sidebarItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const isHovered = hoveredItem === item.id;

          return (
            <button
              key={item.id}
              onClick={() => handleItemClick(item.id)}
              onMouseEnter={() => setHoveredItem(item.id)}
              onMouseLeave={() => setHoveredItem(null)}
              className={`
                w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 ease-in-out
                relative overflow-hidden group
                ${isActive 
                  ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg' 
                  : 'text-gray-700 hover:bg-blue-50 hover:text-blue-700'
                }
                ${isAnimating ? 'scale-95' : 'scale-100'}
              `}
            >
              {/* Active indicator */}
              {isActive && (
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-white rounded-r-full" />
              )}

              {/* Icon */}
              <div className={`
                relative flex-shrink-0 transition-transform duration-200
                ${isHovered && !isActive ? 'scale-110' : 'scale-100'}
              `}>
                <Icon className="w-5 h-5" />
                {item.badge && item.badge > 0 && (
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                    {item.badge > 9 ? '9+' : item.badge}
                  </div>
                )}
              </div>

              {/* Label and Description */}
              {!isCollapsed && (
                <div className="flex-1 text-left overflow-hidden">
                  <div className="font-medium text-sm truncate">
                    {item.label}
                  </div>
                  <div className={`
                    text-xs truncate transition-colors duration-200
                    ${isActive ? 'text-blue-100' : 'text-gray-500'}
                  `}>
                    {item.description}
                  </div>
                </div>
              )}

              {/* Hover effect */}
              <div className={`
                absolute inset-0 bg-gradient-to-r from-blue-600/10 to-blue-700/10
                opacity-0 transition-opacity duration-200
                ${isHovered && !isActive ? 'opacity-100' : 'opacity-0'}
              `} />
            </button>
          );
        })}
      </nav>

      {/* User Section */}
      <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
        {!isCollapsed ? (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-r from-gray-400 to-gray-500 rounded-full flex items-center justify-center">
              <User className="w-4 h-4 text-white" />
            </div>
            <div className="flex-1 overflow-hidden">
              <div className="text-sm font-medium text-gray-900 truncate">
                Admin User
              </div>
              <div className="text-xs text-gray-500 truncate">
                admin@maptrack.com
              </div>
            </div>
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <LogOut className="w-4 h-4 text-gray-600" />
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center space-y-2">
            <div className="w-8 h-8 bg-gradient-to-r from-gray-400 to-gray-500 rounded-full flex items-center justify-center">
              <User className="w-4 h-4 text-white" />
            </div>
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <LogOut className="w-4 h-4 text-gray-600" />
            </button>
          </div>
        )}
      </div>

      {/* Collapsed Tooltips */}
      {isCollapsed && (
        <div className="absolute left-full top-0 ml-2 opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200">
          <div className="bg-gray-900 text-white text-sm px-2 py-1 rounded-lg whitespace-nowrap">
            {sidebarItems.find(item => item.id === activeTab)?.label}
          </div>
        </div>
      )}
    </div>
  );
}
