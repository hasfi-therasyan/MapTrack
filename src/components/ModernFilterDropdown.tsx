'use client';

import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Search, X, Check, Filter } from 'lucide-react';

interface FilterOption {
  value: string;
  label: string;
  count?: number;
  color?: string;
}

interface ModernFilterDropdownProps {
  label: string;
  options: FilterOption[];
  selectedValues: string[];
  onSelectionChange: (values: string[]) => void;
  placeholder?: string;
  searchable?: boolean;
  multiSelect?: boolean;
  className?: string;
  compact?: boolean;
}

export default function ModernFilterDropdown({
  label,
  options,
  selectedValues,
  onSelectionChange,
  placeholder = "Select options...",
  searchable = true,
  multiSelect = true,
  className = "",
  compact = false
}: ModernFilterDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearchTerm('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredOptions = options.filter(option =>
    option.label.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOptionClick = (value: string) => {
    if (multiSelect) {
      const newSelection = selectedValues.includes(value)
        ? selectedValues.filter(v => v !== value)
        : [...selectedValues, value];
      onSelectionChange(newSelection);
    } else {
      onSelectionChange([value]);
      setIsOpen(false);
    }
  };

  const clearSelection = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelectionChange([]);
  };

  const getDisplayText = () => {
    if (selectedValues.length === 0) return placeholder;
    if (selectedValues.length === 1) {
      const option = options.find(opt => opt.value === selectedValues[0]);
      return option?.label || selectedValues[0];
    }
    return `${selectedValues.length} selected`;
  };

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <label className={`block font-medium text-gray-700 ${compact ? 'text-xs mb-1' : 'text-sm mb-2'}`}>
        {label}
      </label>
      
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`
          w-full text-left bg-white border border-gray-200 rounded-lg
          hover:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
          transition-all duration-200 ease-in-out
          ${isOpen ? 'border-blue-500 ring-2 ring-blue-500' : ''}
          ${selectedValues.length > 0 ? 'bg-blue-50 border-blue-200' : ''}
          ${compact ? 'px-2 py-1.5' : 'px-4 py-3 rounded-xl'}
        `}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <Filter className={`text-gray-400 ${compact ? 'w-3 h-3' : 'w-4 h-4'}`} />
            <span className={`${selectedValues.length > 0 ? 'text-gray-900' : 'text-gray-500'} ${compact ? 'text-xs' : 'text-sm'}`}>
              {getDisplayText()}
            </span>
          </div>
          <div className="flex items-center gap-1">
            {selectedValues.length > 0 && (
              <button
                onClick={clearSelection}
                className="p-0.5 hover:bg-gray-200 rounded-full transition-colors"
              >
                <X className={`text-gray-400 ${compact ? 'w-2.5 h-2.5' : 'w-3 h-3'}`} />
              </button>
            )}
            <ChevronDown 
              className={`text-gray-400 transition-transform duration-200 ${
                isOpen ? 'rotate-180' : ''
              } ${compact ? 'w-3 h-3' : 'w-4 h-4'}`} 
            />
          </div>
        </div>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className={`absolute z-50 w-full bg-white border border-gray-200 shadow-lg overflow-hidden animate-in slide-in-from-top-2 duration-200 ${compact ? 'mt-1 rounded-lg' : 'mt-2 rounded-xl'}`}>
          {searchable && (
            <div className={`border-b border-gray-100 ${compact ? 'p-2' : 'p-3'}`}>
              <div className="relative">
                <Search className={`absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 ${compact ? 'w-3 h-3' : 'w-4 h-4'}`} />
                <input
                  type="text"
                  placeholder="Search options..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className={`w-full border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${compact ? 'pl-7 pr-2 py-1 text-xs' : 'pl-10 pr-4 py-2 text-sm'}`}
                />
              </div>
            </div>
          )}

          <div className={`overflow-y-auto ${compact ? 'max-h-40' : 'max-h-60'}`}>
            {filteredOptions.length === 0 ? (
              <div className={`text-center text-gray-500 ${compact ? 'p-2 text-xs' : 'p-4 text-sm'}`}>
                No options found
              </div>
            ) : (
              filteredOptions.map((option) => {
                const isSelected = selectedValues.includes(option.value);
                return (
                  <button
                    key={option.value}
                    onClick={() => handleOptionClick(option.value)}
                    className={`
                      w-full text-left hover:bg-blue-50 transition-colors duration-150
                      flex items-center justify-between group
                      ${isSelected ? 'bg-blue-50' : ''}
                      ${compact ? 'px-2 py-1.5' : 'px-4 py-3'}
                    `}
                  >
                    <div className={`flex items-center ${compact ? 'gap-2' : 'gap-3'}`}>
                      {option.color && (
                        <div 
                          className={`rounded-full ${compact ? 'w-2 h-2' : 'w-3 h-3'}`} 
                          style={{ backgroundColor: option.color }}
                        />
                      )}
                      <span className={`font-medium text-gray-900 ${compact ? 'text-xs' : 'text-sm'}`}>
                        {option.label}
                      </span>
                      {option.count !== undefined && (
                        <span className={`text-gray-500 bg-gray-100 rounded-full ${compact ? 'text-xs px-1.5 py-0.5' : 'text-xs px-2 py-1'}`}>
                          {option.count}
                        </span>
                      )}
                    </div>
                    {isSelected && (
                      <Check className={`text-blue-600 ${compact ? 'w-3 h-3' : 'w-4 h-4'}`} />
                    )}
                  </button>
                );
              })
            )}
          </div>

          {multiSelect && selectedValues.length > 0 && (
            <div className={`border-t border-gray-100 bg-gray-50 ${compact ? 'p-2' : 'p-3'}`}>
              <button
                onClick={() => setIsOpen(false)}
                className={`w-full bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium ${compact ? 'px-2 py-1.5 text-xs' : 'px-4 py-2 text-sm'}`}
              >
                Apply Filters ({selectedValues.length})
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
