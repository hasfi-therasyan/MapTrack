'use client';

import { useState, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, X } from 'lucide-react';

interface DateRange {
  start: Date | null;
  end: Date | null;
}

interface ModernCalendarProps {
  selectedDate?: Date;
  selectedRange?: DateRange;
  onDateSelect?: (date: Date) => void;
  onRangeSelect?: (range: DateRange) => void;
  mode?: 'single' | 'range';
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

export default function ModernCalendar({
  selectedDate,
  selectedRange,
  onDateSelect,
  onRangeSelect,
  mode = 'single',
  placeholder = "Select date",
  className = "",
  disabled = false
}: ModernCalendarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [hoveredDate, setHoveredDate] = useState<Date | null>(null);
  const calendarRef = useRef<HTMLDivElement>(null);

  // Close calendar when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (calendarRef.current && !calendarRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getDisplayText = () => {
    if (mode === 'range' && selectedRange) {
      if (selectedRange.start && selectedRange.end) {
        return `${formatDate(selectedRange.start)} - ${formatDate(selectedRange.end)}`;
      } else if (selectedRange.start) {
        return `${formatDate(selectedRange.start)} - ...`;
      }
    } else if (selectedDate) {
      return formatDate(selectedDate);
    }
    return placeholder;
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }
    
    return days;
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentMonth(prev => {
      const newMonth = new Date(prev);
      if (direction === 'prev') {
        newMonth.setMonth(prev.getMonth() - 1);
      } else {
        newMonth.setMonth(prev.getMonth() + 1);
      }
      return newMonth;
    });
  };

  const handleDateClick = (date: Date) => {
    if (mode === 'single') {
      onDateSelect?.(date);
      setIsOpen(false);
    } else if (mode === 'range') {
      if (!selectedRange?.start || (selectedRange.start && selectedRange.end)) {
        // Start new range
        onRangeSelect?.({ start: date, end: null });
      } else if (selectedRange.start && !selectedRange.end) {
        // Complete the range
        const start = selectedRange.start;
        const end = date;
        onRangeSelect?.({
          start: start < end ? start : end,
          end: start < end ? end : start
        });
        setIsOpen(false);
      }
    }
  };

  const isDateSelected = (date: Date) => {
    if (mode === 'single') {
      return selectedDate && date.toDateString() === selectedDate.toDateString();
    } else if (mode === 'range' && selectedRange) {
      if (selectedRange.start && selectedRange.end) {
        return date >= selectedRange.start && date <= selectedRange.end;
      } else if (selectedRange.start) {
        return date.toDateString() === selectedRange.start.toDateString();
      }
    }
    return false;
  };

  const isDateInRange = (date: Date) => {
    if (mode === 'range' && selectedRange?.start && !selectedRange.end && hoveredDate) {
      const start = selectedRange.start;
      const end = hoveredDate;
      return date.getTime() >= Math.min(start.getTime(), end.getTime()) && 
             date.getTime() <= Math.max(start.getTime(), end.getTime());
    }
    return false;
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const clearSelection = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (mode === 'single') {
      onDateSelect?.(new Date());
    } else {
      onRangeSelect?.({ start: null, end: null });
    }
  };

  const days = getDaysInMonth(currentMonth);
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className={`relative ${className}`} ref={calendarRef}>
      <button
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={`
          w-full px-4 py-3 text-left bg-white border border-gray-200 rounded-xl
          hover:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
          transition-all duration-200 ease-in-out
          ${isOpen ? 'border-blue-500 ring-2 ring-blue-500' : ''}
          ${selectedDate || selectedRange?.start ? 'bg-blue-50 border-blue-200' : ''}
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        `}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CalendarIcon className="w-4 h-4 text-gray-400" />
            <span className={`${selectedDate || selectedRange?.start ? 'text-gray-900' : 'text-gray-500'}`}>
              {getDisplayText()}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {(selectedDate || selectedRange?.start) && (
              <button
                onClick={clearSelection}
                className="p-1 hover:bg-gray-200 rounded-full transition-colors"
              >
                <X className="w-3 h-3 text-gray-400" />
              </button>
            )}
            <ChevronRight 
              className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${
                isOpen ? 'rotate-90' : ''
              }`} 
            />
          </div>
        </div>
      </button>

      {/* Calendar Dropdown */}
      {isOpen && (
        <div className="absolute z-50 mt-2 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden animate-in slide-in-from-top-2 duration-200">
          {/* Calendar Header */}
          <div className="p-4 border-b border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <button
                onClick={() => navigateMonth('prev')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ChevronLeft className="w-4 h-4 text-gray-600" />
              </button>
              <h3 className="text-lg font-semibold text-gray-900">
                {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
              </h3>
              <button
                onClick={() => navigateMonth('next')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ChevronRight className="w-4 h-4 text-gray-600" />
              </button>
            </div>

            {/* Day Headers */}
            <div className="grid grid-cols-7 gap-1 mb-2">
              {dayNames.map(day => (
                <div key={day} className="text-center text-xs font-medium text-gray-500 py-2">
                  {day}
                </div>
              ))}
            </div>
          </div>

          {/* Calendar Grid */}
          <div className="p-4 pt-0">
            <div className="grid grid-cols-7 gap-1">
              {days.map((date, index) => {
                if (!date) {
                  return <div key={index} className="h-10" />;
                }

                const isSelected = isDateSelected(date);
                const isInRange = isDateInRange(date);
                const isTodayDate = isToday(date);

                return (
                  <button
                    key={date.toISOString()}
                    onClick={() => handleDateClick(date)}
                    onMouseEnter={() => setHoveredDate(date)}
                    onMouseLeave={() => setHoveredDate(null)}
                    className={`
                      h-10 w-10 rounded-lg text-sm font-medium transition-all duration-150
                      flex items-center justify-center relative
                      ${isSelected 
                        ? 'bg-blue-600 text-white shadow-lg' 
                        : isInRange 
                          ? 'bg-blue-100 text-blue-700' 
                          : isTodayDate 
                            ? 'bg-gray-100 text-gray-900 font-semibold' 
                            : 'text-gray-700 hover:bg-gray-100'
                      }
                      ${isSelected && isTodayDate ? 'ring-2 ring-blue-300' : ''}
                    `}
                  >
                    {date.getDate()}
                    {isTodayDate && !isSelected && (
                      <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-blue-600 rounded-full" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="p-3 border-t border-gray-100 bg-gray-50">
            <div className="flex gap-2">
              <button
                onClick={() => {
                  const today = new Date();
                  if (mode === 'single') {
                    onDateSelect?.(today);
                  } else {
                    onRangeSelect?.({ start: today, end: null });
                  }
                  setIsOpen(false);
                }}
                className="flex-1 px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Today
              </button>
              {mode === 'range' && (
                <button
                  onClick={() => {
                    const today = new Date();
                    const weekAgo = new Date(today);
                    weekAgo.setDate(today.getDate() - 7);
                    onRangeSelect?.({ start: weekAgo, end: today });
                    setIsOpen(false);
                  }}
                  className="flex-1 px-3 py-2 text-sm bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                >
                  Last 7 Days
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}



