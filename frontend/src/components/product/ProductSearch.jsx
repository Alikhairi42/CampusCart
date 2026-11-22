import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Search } from 'lucide-react';
import Card from '../ui/Card';

export default function ProductSearch({
  searchValue = '',
  onSearchChange,
  filterValue = '',
  onFilterChange,
  options,
  placeholder,
}) {
  const { t } = useTranslation();
  const [term, setTerm] = useState(searchValue);

  useEffect(() => {
    setTerm(searchValue);
  }, [searchValue]);

  useEffect(() => {
    const handler = setTimeout(() => {
      if (term !== searchValue) {
        onSearchChange?.(term);
      }
    }, 300);
    return () => clearTimeout(handler);
  }, [term, searchValue, onSearchChange]);

  const defaultOptions = [
    { value: '', label: t('marketplace.defaultSort', 'Sort By: Default') },
    { value: 'price_asc', label: t('marketplace.priceLowHigh', 'Price: Low to High') },
    { value: 'price_desc', label: t('marketplace.priceHighLow', 'Price: High to Low') },
  ];

  const selectOptions = options?.length ? options : defaultOptions;

  return (
    <Card rounded="2xl" padding="sm" className="mb-4">
      <div className="flex flex-col sm:flex-row gap-3">
        
        {/* Search Input */}
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          
          <input
            type="text"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder={placeholder || t('marketplace.searchPlaceholder', 'Search products...')}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-9 py-2.5 text-sm outline-none focus:bg-white focus:border-indigo-600"
          />

        </div>

        {/* Filter / Sort Select */}
        <select
          value={filterValue}
          onChange={(e) => onFilterChange?.(e.target.value)}
          className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-700 outline-none focus:bg-white focus:border-indigo-600 cursor-pointer"
        >
          {selectOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

      </div>
    </Card>
  );
}