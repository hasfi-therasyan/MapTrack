'use client';

import { useState } from 'react';
import { Plus, MapPin, Filter, Settings, X } from 'lucide-react';

interface FloatingActionButtonProps {
  onAddAsset?: () => void;
  onShowFilters?: () => void;
  onShowSettings?: () => void;
  onCenterMap?: () => void;
  className?: string;
}

export default function FloatingActionButton({
  onAddAsset,
  onShowFilters,
  onShowSettings,
  onCenterMap,
  className = ""
}: FloatingActionButtonProps) {
  const [isOpen, setIsOpen] = useState(false);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const handleAction = (action: () => void | undefined) => {
    if (action) {
      action();
    }
    setIsOpen(false);
  };

  return (
    <div className={`fixed bottom-6 right-6 z-50 ${className}`}>
      {/* Floating Menu Items */}
      <div className={`absolute bottom-16 right-0 space-y-3 transition-all duration-300 ${
        isOpen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
      }`}>
        {onAddAsset && (
          <button
            onClick={() => handleAction(onAddAsset)}
            className="flex items-center gap-3 bg-white/95 backdrop-blur-sm border border-gray-200/50 rounded-xl px-4 py-3 shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105"
          >
            <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center">
              <Plus className="w-5 h-5 text-white" />
            </div>
            <span className="text-sm font-medium text-gray-700 whitespace-nowrap">Add Asset</span>
          </button>
        )}

        {onCenterMap && (
          <button
            onClick={() => handleAction(onCenterMap)}
            className="flex items-center gap-3 bg-white/95 backdrop-blur-sm border border-gray-200/50 rounded-xl px-4 py-3 shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105"
          >
            <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
              <MapPin className="w-5 h-5 text-white" />
            </div>
            <span className="text-sm font-medium text-gray-700 whitespace-nowrap">Center Map</span>
          </button>
        )}

        {onShowFilters && (
          <button
            onClick={() => handleAction(onShowFilters)}
            className="flex items-center gap-3 bg-white/95 backdrop-blur-sm border border-gray-200/50 rounded-xl px-4 py-3 shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105"
          >
            <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center">
              <Filter className="w-5 h-5 text-white" />
            </div>
            <span className="text-sm font-medium text-gray-700 whitespace-nowrap">Advanced Filters</span>
          </button>
        )}

        {onShowSettings && (
          <button
            onClick={() => handleAction(onShowSettings)}
            className="flex items-center gap-3 bg-white/95 backdrop-blur-sm border border-gray-200/50 rounded-xl px-4 py-3 shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105"
          >
            <div className="w-10 h-10 bg-gray-500 rounded-lg flex items-center justify-center">
              <Settings className="w-5 h-5 text-white" />
            </div>
            <span className="text-sm font-medium text-gray-700 whitespace-nowrap">Map Settings</span>
          </button>
        )}
      </div>

      {/* Main Floating Button */}
      <button
        onClick={toggleMenu}
        className={`
          w-14 h-14 bg-gradient-to-r from-blue-600 to-blue-700 rounded-full shadow-lg hover:shadow-xl
          flex items-center justify-center transition-all duration-300 hover:scale-110
          ${isOpen ? 'rotate-45' : 'rotate-0'}
        `}
      >
        {isOpen ? (
          <X className="w-6 h-6 text-white" />
        ) : (
          <Plus className="w-6 h-6 text-white" />
        )}
      </button>

      {/* Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/20 backdrop-blur-sm -z-10"
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
}







