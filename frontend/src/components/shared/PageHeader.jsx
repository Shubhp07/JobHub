import React from 'react';
import { Search, LayoutGrid, List } from 'lucide-react';
import { TextGenerateEffect } from '../ui/text-generate-effect';

const PageHeader = ({
  title,
  subtitle,
  buttonText,
  onButtonClick,
  showSearch = true,
  searchTerm,
  onSearchChange,
  showViewToggle = false,           
  viewMode,
  onViewModeChange,
  searchPlaceholder = "Search...",
}) => {
  return (
    <div className="bg-transparent pt-6 pb-6 px-8 border-b border-stone-200/80">
      <div className="w-full">
        {/* Top Row: Title and Button */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl font-normal tracking-tight text-stone-900 leading-tight m-0">
              {title}
            </h1>
            {subtitle && (
              <p className="font-sans text-sm text-stone-500 mt-1">
                {subtitle}
              </p>
            )}
          </div>
          {buttonText && onButtonClick && (
            <div className="mt-4 sm:mt-0">
              <button 
                onClick={onButtonClick}
                className="flex items-center gap-2 bg-stone-900 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-full text-sm font-semibold shadow-sm hover:shadow-md hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
              >
                <span className="text-base leading-none font-normal">+</span>
                {buttonText}
              </button>
            </div>
          )}
        </div>

        {/* Bottom Row: Search and View Toggle */}
        {(showSearch || showViewToggle) && (
          <div className="flex justify-end items-center gap-3 mt-4">
            {showSearch && (
              <div className="relative w-64">
                <Search className="absolute left-3.5 top-1/2 transform -translate-y-1/2 w-4 h-4 text-stone-400" />
                <input
                  type="text"
                  placeholder={searchPlaceholder}
                  value={searchTerm}
                  onChange={(e) => onSearchChange?.(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-xs border border-stone-200 rounded-full focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-white text-stone-900 placeholder-stone-400 shadow-sm transition-all"
                />
              </div>
            )}
            
            {showViewToggle && (
              <div className="flex items-center border border-stone-200 rounded-full bg-stone-100 p-0.5">
                <button
                  onClick={() => onViewModeChange?.("grid")}
                  className={`p-1.5 rounded-full transition-all ${
                    viewMode === "grid" 
                      ? "bg-white text-stone-900 shadow-sm" 
                      : "text-stone-400 hover:text-stone-700"
                  }`}
                  title="Grid view"
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onViewModeChange?.("list")}
                  className={`p-1.5 rounded-full transition-all ${
                    viewMode === "list" 
                      ? "bg-white text-stone-900 shadow-sm" 
                      : "text-stone-400 hover:text-stone-700"
                  }`}
                  title="List view"
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default PageHeader;
