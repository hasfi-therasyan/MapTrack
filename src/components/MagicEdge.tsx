'use client';

import { useState, useEffect } from 'react';
import { ChevronRight, List, Menu } from 'lucide-react';

interface MagicEdgeProps {
  onToggle: () => void;
  isVisible: boolean;
}

export default function MagicEdge({ onToggle, isVisible }: MagicEdgeProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [pulseCount, setPulseCount] = useState(0);

  // Auto-pulse effect when sidebar is hidden
  useEffect(() => {
    if (!isVisible) {
      const interval = setInterval(() => {
        setPulseCount(prev => prev + 1);
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [isVisible]);

  const handleClick = () => {
    setIsAnimating(true);
    setIsHovered(false); // Reset hover state when clicking
    setTimeout(() => {
      onToggle();
      setIsAnimating(false);
    }, 200);
  };

  if (isVisible) return null;

  return (
    <div className="absolute left-0 top-1/3 -translate-y-1/3 z-40">
      {/* Professional Edge Container */}
      <div
        className={`
          relative w-6 h-24 bg-gradient-to-b from-blue-600 to-blue-700 
          rounded-r-xl shadow-lg cursor-pointer transition-all duration-300 ease-out
          ${isHovered ? 'w-8 shadow-xl' : 'w-6'}
          ${isAnimating ? 'scale-105' : 'scale-100'}
        `}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={handleClick}
      >
        {/* Subtle Background Glow */}
        <div className={`
          absolute inset-0 bg-blue-500 rounded-r-xl opacity-40
          transition-all duration-300
          ${isHovered ? 'opacity-60' : 'opacity-40'}
        `} />

        {/* Main Content */}
        <div className="relative z-10 h-full flex flex-col items-center justify-center">
          {/* Icon with Professional Animation */}
          <div className={`
            transition-all duration-300 ease-out
            ${isHovered ? 'scale-110' : 'scale-100'}
            ${isAnimating ? 'rotate-180' : 'rotate-0'}
          `}>
            <Menu className="w-4 h-4 text-white drop-shadow-sm" />
          </div>

          {/* Professional Tooltip - Only show when hovering and sidebar is hidden */}
          {isHovered && !isVisible && (
            <div className="
              absolute left-full ml-3 top-1/2 -translate-y-1/2 
              bg-white/95 backdrop-blur-sm text-gray-900 text-xs font-medium
              px-3 py-2 rounded-lg shadow-lg border border-gray-200/50 
              transition-all duration-300 opacity-100 translate-x-0
            ">
              <span>Show Asset Panel</span>
              <div className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1 w-2 h-2 bg-white/95 border-l border-b border-gray-200/50 rotate-45" />
            </div>
          )}

          {/* Subtle Pulse Ring */}
          <div className={`
            absolute inset-0 rounded-r-xl border border-white/20
            transition-all duration-2000
            ${pulseCount % 2 === 0 ? 'scale-105 opacity-0' : 'scale-100 opacity-100'}
          `} />
        </div>

        {/* Professional Hover Glow */}
        <div className={`
          absolute -inset-1 bg-blue-500/20 rounded-r-xl blur-sm
          transition-all duration-300
          ${isHovered ? 'opacity-100' : 'opacity-0'}
        `} />
      </div>

    </div>
  );
}
