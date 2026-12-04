import React from 'react';
import { Search, LayoutGrid, List } from 'lucide-react';
import { TextGenerateEffect } from '../ui/text-generate-effect';

const PageHeader = ({
  title,
  subtitle,
  buttonText,
  buttonIcon,
  onButtonClick,
  showSearch = true,
  searchTerm,
  onSearchChange,
  showViewToggle = false,           
  viewMode,
  onViewModeChange,
  searchPlaceholder = "Search...",
  children,
}) => {
  return (
    <div className="bg-transparent pt-6 pb-6 px-8 border-b border-line">
      <div className="w-full max-w-7xl mx-auto">
        {/* Top Row: Title and Button */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl font-normal tracking-tight text-on-surface leading-tight m-0">
              {title}
            </h1>
            {subtitle && (
              <p className="font-sans text-sm text-on-surface-variant mt-1">
                {subtitle}
              </p>
            )}
          </div>
          {buttonText && onButtonClick && (
            <div className="mt-4 sm:mt-0">
              <button 
                onClick={onButtonClick}
                className="flex items-center gap-2 bg-stone-900 dark:bg-indigo-600 hover:bg-indigo-700 dark:hover:bg-indigo-500 text-white px-5 py-2.5 rounded-full text-sm font-semibold shadow-sm hover:shadow-md hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-surface"
              >
                {buttonIcon !== undefined ? (
                  buttonIcon
                ) : (
                  <span className="text-base leading-none font-normal">+</span>
                )}
                {buttonText}
              </button>
            </div>
          )}
        </div>

        {/* Bottom Row: Search, Filters, and View Toggle */}
        {(showSearch || showViewToggle || children) && (
          <div className={`flex flex-wrap items-center gap-2.5 mt-4 ${children ? "justify-between" : "justify-end"}`}>
            <div className={`flex flex-wrap items-center gap-2.5 ${children ? "flex-1" : ""}`}>
              {showSearch && (
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3.5 top-1/2 transform -translate-y-1/2 w-4 h-4 text-on-surface-variant" />
                  <input
                    type="text"
                    placeholder={searchPlaceholder}
                    value={searchTerm}
                    onChange={(e) => onSearchChange?.(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 text-xs border border-line rounded-full focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-surface-bright text-on-surface placeholder:text-on-surface-variant shadow-sm transition-all"
                  />
                </div>
              )}
              {children}
            </div>
            
            {showViewToggle && (
              <div className="flex items-center border border-line rounded-full bg-surface-variant p-0.5 shrink-0">
                <button
                  onClick={() => onViewModeChange?.("grid")}
                  className={`p-1.5 rounded-full transition-all ${
                    viewMode === "grid" 
                      ? "bg-surface-bright text-on-surface shadow-sm" 
                      : "text-on-surface-variant hover:text-on-surface"
                  }`}
                  title="Grid view"
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onViewModeChange?.("list")}
                  className={`p-1.5 rounded-full transition-all ${
                    viewMode === "list" 
                      ? "bg-surface-bright text-on-surface shadow-sm" 
                      : "text-on-surface-variant hover:text-on-surface"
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
