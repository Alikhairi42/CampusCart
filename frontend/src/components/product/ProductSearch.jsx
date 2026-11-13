import React from 'react';
import { useTranslation } from 'react-i18next';
import { Search, X, Filter, ChevronDown } from 'lucide-react';
import Card from '../ui/Card';

/**
 * ProductSearch
 * Pure front-end component for product search bar and filter section.
 * Contains no logic; query parameters and filtering/sorting are handled by the backend.
 */
export default function ProductSearch({
  searchValue = '',
  onSearchChange,
  filterValue = '',
  onFilterChange,
  filterOptions = [],
  sortValue,
  onSortChange,
  sortOptions,
  placeholder,
  className = '',
}) {
  const { t } = useTranslation();

  const currentSearch = searchValue;
  const currentFilter = filterValue || sortValue || '';
  const handleFilter = onFilterChange || onSortChange;

  const defaultOptions = [
    { value: '', label: t('marketplace.sortBy', 'Sort By') + ': ' + t('marketplace.defaultSort', 'Default') },
    { value: 'price_asc', label: t('marketplace.priceLowHigh', 'Price: Low to High') },
    { value: 'price_desc', label: t('marketplace.priceHighLow', 'Price: High to Low') },
  ];

  const options = (filterOptions && filterOptions.length > 0)
    ? filterOptions
    : (sortOptions && sortOptions.length > 0)
      ? sortOptions
      : defaultOptions;

  return (
    <Card rounded="2xl" padding="sm" className={`mb-4 ${className}`}>
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        {/* Search Bar */}
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 rtl:left-auto rtl:right-0 pl-3.5 rtl:pl-0 rtl:pr-3.5 flex items-center pointer-events-none text-slate-400">
            <Search size={18} />
          </div>

          <input
            type="text"
            value={currentSearch}
            onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
            placeholder={placeholder || t('marketplace.searchPlaceholder', 'Search products...')}
            aria-label={placeholder || t('marketplace.searchPlaceholder', 'Search products...')}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 rtl:pl-3.5 rtl:pr-10 pr-10 py-2.5 text-sm text-slate-800 placeholder-slate-400 outline-none focus:bg-white focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition-all"
          />

          {currentSearch && (
            <button
              type="button"
              onClick={() => onSearchChange && onSearchChange('')}
              aria-label={t('marketplace.clearSearch', 'Clear search')}
              className="absolute inset-y-0 right-0 rtl:right-auto rtl:left-0 pr-3 rtl:pr-0 rtl:pl-3 flex items-center text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Filter Section */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="relative w-full sm:w-auto">
            <div className="absolute inset-y-0 left-0 rtl:left-auto rtl:right-0 pl-3 rtl:pl-0 rtl:pr-3 flex items-center pointer-events-none text-slate-400">
              <Filter size={16} />
            </div>

            <select
              value={currentFilter}
              onChange={(e) => handleFilter && handleFilter(e.target.value)}
              aria-label={t('marketplace.filters', 'Filters')}
              className="w-full sm:w-auto bg-slate-50 border border-slate-200 rounded-xl pl-9 rtl:pl-8 rtl:pr-9 pr-8 py-2.5 text-sm font-medium text-slate-700 outline-none focus:bg-white focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 cursor-pointer appearance-none transition-all"
            >
              {options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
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

