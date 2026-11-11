import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Search, X, ArrowUpDown, ChevronDown } from 'lucide-react';
import Card from '../ui/Card';

/**
 * ProductSearchSort
 * Front-end search bar and price sort filter.
 * Delegates all querying/sorting logic to the backend via parameters (search, sort).
 */
export default function ProductSearchSort({
  searchValue = '',
  onSearchChange,
  sortValue = 'default',
  onSortChange,
  className = '',
}) {
  const { t } = useTranslation();
  const [internalSearch, setInternalSearch] = useState(searchValue);
  const debounceTimerRef = useRef(null);

  // Sync internal state when external searchValue changes (e.g., URL param change or reset)
  useEffect(() => {
    setInternalSearch(searchValue || '');
  }, [searchValue]);

  // Clean up debounce timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  const handleInputChange = (e) => {
    const val = e.target.value;
    setInternalSearch(val);

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(() => {
      if (onSearchChange) {
        onSearchChange(val.trim());
      }
    }, 350);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      if (onSearchChange) {
        onSearchChange(internalSearch.trim());
      }
    }
  };

  const handleClear = () => {
    setInternalSearch('');
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    if (onSearchChange) {
      onSearchChange('');
    }
  };

  const handleSortSelect = (e) => {
    if (onSortChange) {
      onSortChange(e.target.value);
    }
  };

  return (
    <Card rounded="2xl" padding="sm" className={`mb-4 ${className}`}>
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        {/* Search Input Bar */}
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 rtl:left-auto rtl:right-0 pl-3.5 rtl:pl-0 rtl:pr-3.5 flex items-center pointer-events-none text-slate-400">
            <Search size={18} />
          </div>

          <input
            type="text"
            value={internalSearch}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder={t('marketplace.searchPlaceholder', 'Search products...')}
            aria-label={t('marketplace.searchPlaceholder', 'Search products...')}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 rtl:pl-3.5 rtl:pr-10 pr-10 py-2.5 text-sm text-slate-800 placeholder-slate-400 outline-none focus:bg-white focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition-all"
          />

          {internalSearch && (
            <button
              type="button"
              onClick={handleClear}
              aria-label={t('marketplace.clearSearch', 'Clear search')}
              className="absolute inset-y-0 right-0 rtl:right-auto rtl:left-0 pr-3 rtl:pr-0 rtl:pl-3 flex items-center text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Sort Filter Dropdown */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="relative w-full sm:w-auto">
            <div className="absolute inset-y-0 left-0 rtl:left-auto rtl:right-0 pl-3 rtl:pl-0 rtl:pr-3 flex items-center pointer-events-none text-slate-400">
              <ArrowUpDown size={16} />
            </div>

            <select
              value={sortValue || 'default'}
              onChange={handleSortSelect}
              aria-label={t('marketplace.sortBy', 'Sort By')}
              className="w-full sm:w-auto bg-slate-50 border border-slate-200 rounded-xl pl-9 rtl:pl-8 rtl:pr-9 pr-8 py-2.5 text-sm font-medium text-slate-700 outline-none focus:bg-white focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 cursor-pointer appearance-none transition-all"
            >
              <option value="default">
                {t('marketplace.sortBy', 'Sort By')}: {t('marketplace.defaultSort', 'Default')}
              </option>
              <option value="price_asc">
                {t('marketplace.priceLowHigh', 'Price: Low to High')}
              </option>
              <option value="price_desc">
                {t('marketplace.priceHighLow', 'Price: High to Low')}
              </option>
            </select>

            <div className="absolute inset-y-0 right-0 rtl:right-auto rtl:left-0 pr-2.5 rtl:pr-0 rtl:pl-2.5 flex items-center pointer-events-none text-slate-400">
              <ChevronDown size={14} />
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}

